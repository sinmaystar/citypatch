import * as T from 'three'
import {prepareModel,download} from '../../map/model-load.js'
import * as model from '../../art/sg-resort/flyer-ride.js'
import {FLYER as F,OMEGA,PITCH,cabinPosition} from './orbit.js'
import {mountFlyerDetails,capsuleShell,setCabinBounds} from './flyer.js'
import {sections} from './model.js'

const glass=new T.MeshPhongMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 color:0xa4d1d6,opacity:.063,shininess:111,specular:0xabaeae})
glass.forceSinglePass=true
glass.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 sight=normalize(vViewPosition);
   float grazing=pow(1.-abs(dot(sight,normal)),3.);
   vec3 facing=reflect(-sight,normal);
   float highlight=1.-smoothstep(.0,.03,abs(dot(facing,normalize(vec3(-.52,.18,.76)))-.12));
   outgoingLight=mix(outgoingLight,vec3(.27,.441,.504),.43);
   diffuseColor.a=.048+.181*grazing+.012*highlight;
   #include <opaque_fragment>
 `)
}
const family=key=>model.geometry.filter(item=>key===item[0].split(' / ')[0])

function build(scene,state){
 const root=new T.Group(),rider=new T.Group(),left=new T.Group(),right=new T.Group()
 const fittings=new T.Group()
 root.add(rider,fittings)
 rider.name='Singapore Flyer • occupied capsule'
 rider.visible=false
 rider.add(left,right)
 sections(rider,scene,[...family('Cabin'),...capsuleShell],model.palette)
 sections(left,scene,family('Left gate'),model.palette)
 sections(right,scene,family('Right gate'),model.palette)
 rider.traverse(mesh=>{
   if(!mesh.name.endsWith('viewing glass'))return
   mesh.material=glass;mesh.renderOrder=4;mesh.receiveShadow=false
 })
 const matrices=Array.from({length:F.count},()=>new T.Matrix4())
 const pieces=sections(fittings,scene,family('Pod fittings'),model.palette,undefined,new Map([['Pod fittings',matrices]]))
 for(const mesh of fittings.children)setCabinBounds(mesh)
 const pose={angle:0,replaced:-1}
 const detach=mountFlyerDetails(scene,{root,instances:fittings.children,pose(distance,time){
   pose.angle=state.rider?state.phase-PITCH*state.cabin:time*OMEGA+state.offset
   pose.replaced=state.rider?state.cabin:-1
   rider.visible=state.rider
   if(state.rider){
     cabinPosition(rider.position,state.phase)
     left.position.x=-state.door*.877;right.position.x=state.door*.877
   }
   for(const {mesh,span} of pieces)mesh.visible=distance<span+(mesh.visible?20:0)
   return pose
 }})
 return ()=>{
   detach()
   for(const mesh of fittings.children)mesh.dispose()
 }
}

export function loadFlyerDetails(scene,onDispose){
 const state={offset:0,phase:0,door:0,cabin:0,rider:false}
 let disposed=false,detach
 // The production bundle extracts a binary packet. Source models carry their own bytes.
 const ready=download(()=>prepareModel(model.geometry),scene.waitForRetry).then(()=>{
   if(!disposed)detach=build(scene,state)
 })
 onDispose(()=>{
   disposed=true
   detach?.()
 })
 return {ready,animate:next=>Object.assign(state,next)}
}
