import {Group,DoubleSide,MeshBasicMaterial,Vector2} from 'three'
import {site} from '../art/sg-resort/jewel.js'
import {parts,palette,route,signs} from '../art/sg-resort/skytrain.js'
import {ferryGuest} from '../people/people.js'
import {sections} from '../places/resort/model.js'
import {airportFinish} from '../places/resort/jewel.js'
import {airSigns} from '../places/resort/jewel-signs.js'
import {landingScreens} from '../places/resort/boarding.js'
import {addTerminalReceiver} from '../places/resort/photometry.js'
import {coat} from '../places/resort/vortex.js'

export const routePlacement={...route,origin:[site.X,site.Z],yaw:site.yaw,platforms:[
 {id:3,x:-140.2,z:313.4,y:10.1,sign:-1},
 {id:2,x:134.3,z:310.2,y:10.1,sign:1}
]}

function poolReflections(material,fragment,onDispose){
 const centers={value:new Vector2(500,500)}
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey
 material.onBeforeCompile=(program,renderer)=>{
   compile.call(material,program,renderer)
   program.uniforms.reflectionCenters=centers
   program.fragmentShader='uniform vec2 reflectionCenters;\n'+
     program.fragmentShader.replace('/* reflected objects */',fragment)
 }
 material.customProgramCacheKey=()=>key.call(material)+' / reflected scenery'
 material.needsUpdate=true
 onDispose(()=>{
   material.onBeforeCompile=compile
   material.customProgramCacheKey=key
   material.needsUpdate=true
 })
 return centers
}

export function layer(scene,lifecycle){
 // Bounce from the carriage strips follows the elevated guideway around Jewel.
 addTerminalReceiver(scene,`
   float railSide=abs(q.x),railDepth=q.y;
   bool corridor=p.y>17.214&&p.y<19.59&&
      (abs(railDepth+16.)<7.1&&railSide<146.||
         railSide>126.&&railSide<175.6&&railDepth> -19.&&railDepth<337.24&&(railDepth<16.||railSide>158.41));
   if(corridor)return vec2(.94,17.208);
 `,lifecycle.onDispose)
 return {
   route:routePlacement,
   guest:ferryGuest,cast:pose=>scene.submitGuest(pose),
   makeArt(track,shaders){
     const root=new Group()
     root.name='Changi / Skytrain'
     root.position.set(site.X,0,site.Z)
     root.rotation.y=-site.yaw
     sections(root,scene,parts,palette)
     const body=[...root.children]
     const {mats,terminalSurfaces}=airportFinish(scene)
     const common={localView:true,deformedWorld:true,warp:shaders.doorMotion,
       vertexInputs:'attribute vec2 travel; uniform vec2 portals;'}
     const materials={
       Carbody:coat(scene,'crystal mover',shaders.saloon,{...common,fragmentInputs:'uniform sampler2D coachMap;',
         uniforms:{portals:shaders.portals,coachMap:{value:shaders.directory}}}),
       Cabins:coat(scene,'rolling stock windows',shaders.sideWindow,{...common,transparent:true,
         uniforms:{portals:shaders.portals}}),
       CarLights:new MeshBasicMaterial({side:DoubleSide,vertexColors:true,color:0xfffdee})
     }
     materials.CarProps=materials.Carbody
     const fixtures=landingScreens(root,scene,mats,track,terminalSurfaces,lifecycle.onDispose)
     const wayfinding=airSigns(root,signs)
     if(wayfinding)wayfinding.name='Skytrain • terminal signs'
     const reflection=poolReflections(mats['reflecting pool'],shaders.reflection,lifecycle.onDispose)
     return {root,body,materials,fixtures,reflection,wayfinding}
   }
 }
}
