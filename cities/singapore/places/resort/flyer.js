// Rotating structure and independently levelled exterior cabins.
import * as T from 'three'
import {geometry,palette,trees,volumes,signs} from '../../art/sg-resort/flyer.js'
import {FLYER as F,OMEGA,PITCH,cabinPosition} from './orbit.js'
import {sections} from './model.js'
import {greenery,labels} from './index.js'
import {placeSurvey} from './garden.js'

const rigs=new WeakMap()
const family=key=>geometry.filter(item=>key===item[0].split(' / ')[0])
export const capsuleShell=family('Capsule')
const canopies=new T.MeshPhongMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 color:0x466a72,opacity:.39,shininess:177,specular:0xa0b4b9})
canopies.forceSinglePass=true
canopies.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 sight=normalize(vViewPosition);
   float grazing=pow(1.-abs(dot(sight,normal)),2.8);
   vec3 ray=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
   vec3 sky=mix(vec3(.019,.056,.073),vec3(.268,.483,.574),smoothstep(-.23,.52,ray.y));
   outgoingLight=mix(outgoingLight,sky,.43+.23*grazing);
   diffuseColor.a=.378+.389*grazing+.181*smoothstep(159.,352.,length(vViewPosition));
   #include <opaque_fragment>
 `)
}
export function setCabinBounds(mesh){
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,F.hub,0),78.72)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
}
function updateCabins(meshes,motion,count){
 for(const mesh of meshes){
   mesh.count=count
   for(let i=0;i<count;i++)mesh.setMatrixAt(i,motion[i])
   mesh.instanceMatrix.needsUpdate=true
 }
}
export function mountFlyerDetails(sg,details){
 const rig=rigs.get(sg)
 rig.site.add(details.root)
 rig.details=details
 return ()=>{
   details.root.removeFromParent()
   rig.details=null
 }
}
export function flyer(site,sg){
 if(!rigs.has(sg)){
   placeSurvey(site,sg,f=>(f.flags&1)&&Math.hypot(f.x-F.x,f.z-F.z)<76,111,volumes)
 }
 const rig={site,details:null}
 rigs.set(sg,rig)
 const rotor=new T.Group()
 rotor.position.y=F.hub
 rotor.name='Singapore Flyer • rotating ladder truss'
 site.add(rotor)
 const still=geometry.filter(item=>!['Rotor','Pod','Capsule'].includes(item[0].split(' / ')[0]))
 const motion=Array.from({length:F.count},()=>new T.Matrix4())
 const pieces=sections(site,sg,still,palette)
 pieces.push(...sections(rotor,sg,family('Rotor'),palette))
 const cabinSet=new T.Group();site.add(cabinSet)
 const array=new Map([['Capsule',motion],['Pod',motion]])
 pieces.push(...sections(cabinSet,sg,[...capsuleShell,...family('Pod')],palette,undefined,array))
 for(const m of cabinSet.children){
   setCabinBounds(m)
   if(m.name.startsWith('Pod /')){
     m.material=canopies;m.renderOrder=3;m.receiveShadow=false
   }
 }
 const signsGroup=typeof document==='undefined'?null:labels(site,signs)
 const court=greenery(site,trees,true)
 const at=new T.Vector3()
 function spin(d,t){
   const details=rig.details
   const pose=details?.pose(d,t)
   const angle=pose?.angle??t*OMEGA
   rotor.rotation.z=angle
   let count=0
   for(let i=0;i<F.count;i++){
     if(i===pose?.replaced)continue
     cabinPosition(at,angle+i*PITCH)
     motion[count++].makeTranslation(at.x,at.y,at.z)
   }
   updateCabins(cabinSet.children,motion,count)
   if(details)updateCabins(details.instances,motion,count)
   for(const {mesh,span} of pieces)mesh.visible=d<span+(mesh.visible?20:0)
   court.visible=d<579
   if(signsGroup)signsGroup.visible=d<345
 }
 spin(0,0)
 return spin
}
