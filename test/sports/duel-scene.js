/* global window,innerWidth,innerHeight,document */
import * as T from 'three'
import {range} from '../../plugins/combat/test/range-fixture.mjs'
import {spawn} from '../../plugins/combat/simulation.js'
import {select} from '../../plugins/combat/stance.js'

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
document.body.appendChild(renderer.domElement)
let field,rival

window.stageDuel=style=>{
 field?.dispose()
 field=range({point:new T.Vector3(0,3.5,0),motion:true})
 const {scene,sim,pilot}=field
 const floor=new T.Mesh(new T.PlaneGeometry(42,42),new T.MeshStandardMaterial({color:0x647678}))
 floor.rotation.x=-Math.PI/2;floor.position.y=pilot.p.y;floor.receiveShadow=true
 scene.background=new T.Color(0x91aab6)
 const key=new T.DirectionalLight(0xffedd8,2.9)
 key.position.set(2,10,-5);key.castShadow=true;key.shadow.normalBias=.004
 key.shadow.mapSize.set(1024,1024)
 scene.add(floor,key,new T.HemisphereLight(0xe6f4ff,0xbcb196,1.7))
 scene.traverse(mesh=>{if(mesh.isMesh)mesh.castShadow=true})
 select(sim,style==='punch'?3:2)
 const p=pilot.p.clone();p.z-=2.3
 rival=spawn(sim,'brute',p)
 Object.assign(rival,{a:Math.PI,cd:0,max:500,hp:500,phase:.6})
}

window.duelFrame=(style,k,capture)=>{
 const {sim,pilot,frame,scene,camera}=field
 const roll=style==='dodge',keys=[]
 if(k===23)keys.push(roll?'KeyQ':'KeyK',...(roll?['KeyD']:[]))
 if(k===(roll?59:38)){
   pilot.yaw=Math.atan2(rival.p.x-pilot.p.x,pilot.p.z-rival.p.z)
   keys.push('KeyJ')
 }
 frame(1/60,keys)
 if(capture){
   const center=pilot.p.clone().lerp(rival.p,.47)
   camera.position.copy(center).add(new T.Vector3(3.96,1.93,-.78))
   camera.lookAt(center.add(new T.Vector3(0,1.06,0)))
   camera.fov=48;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
   renderer.render(scene,camera)
 }
 const {deflect,freeze,clash,roll:rolling,counter,attack}=sim.weapon
 return {k,guard:deflect,hit:freeze,clash,roll:rolling,hp:pilot.hp,counter,attack,enemy:rival.hp,
   wind:rival.wind,range:rival.p.distanceTo(pilot.p),gl:capture?renderer.getContext().getError():0}
}
