import * as T from 'three'
import {swimmingFish} from '../src/models/angling/angling-fish.js'
import {waterUniforms,waterStep,ceiling} from '../src/models/angling/fish-water.js'
import {reef} from '../plugins/fishing/models/hook-reef.js'
import {createDiveReef} from '../plugins/diving/models/angling-reef.js'
import {layer as diveReef} from '../cities/singapore/layers/dive-reef.js'
import {layer as waterRegions} from '../cities/singapore/layers/water-regions.js'
import {seaFloor} from '../cities/singapore/map/bathymetry.js'
import diveSettings from '../cities/singapore/plugins/diving.json' with {type:'json'}
import {loadCity} from './support/island-preview.js'
import {ready,plate} from '../src/models/materials/stone.js'
window.boot=async ()=>{
 for(const key of ['rock','sand','basalt'])plate(key)
 await ready()
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(innerWidth,innerHeight)
 document.body.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.013,36)
 const uniforms=waterUniforms()
 ceiling(scene,uniforms)
 let active,face,water,drift,sg
 window.snap=async(name)=>{
   const first=performance.now()
   const [,id]=/(\d)/.exec(name)||[,1]
   if(/^dive|^reef|^fresh|^shore|^pelagic|^estuary/.test(name)){
     let state
     if(name.startsWith('dive')){
       if(!sg){sg=await loadCity()}
       const [x,z,yaw,pitch,depth]=[[6704,-3338,2.94,-.163,3.23],[-3050,-1303,1.81,-.17,2.13],[-7454,8794,1.78,-.08,5.4],[-18233,9740,1.62,-.14,3.5],[6702,-3341,0,.22,.8]][+id]
       const water={level:(x,z)=>sg.water(x,z),depth:(x,z)=>Math.max(0,-seaFloor(sg,x,z)),
         bed:(x,z)=>seaFloor(sg,x,z)}
       const deep=drift??=createDiveReef({water,regions:waterRegions(sg),sites:diveSettings.sites,...diveReef(sg)})
       deep.update({x,z,yaw,pitch},Math.min(-deep.seaFloor(x,z)-.686,depth),
         {time:8.96,day:1,width:renderer.domElement.width,height:renderer.domElement.height})
       console.log('Dive',deep.site,deep.habitat,deep.seaFloor(x,z))
       state=deep
     }else{
       const view=water??=reef()
       const habitat=name.match(/^([a-z]+)/)[1]
       active?.removeFromParent()
       active=swimmingFish(+id,view.uniforms)
       view.scene.add(active)
       view.camera.position.set(.14,.043,1.38)
       view.camera.lookAt(0,-.02,0)
       active.position.set(.384,-.018,.026)
       active.scale.setScalar(.873)
       active.rotation.y=-.18
       active.userData.swim(4.6,.423,.14)
       view.uniforms.fishShadow.value.set(-.053,0,-.033,.873)
       view.update(12.43,innerWidth/innerHeight,4,innerHeight,habitat,{pilings:habitat==='shore'})
       state=view
     }
     const a=performance.now()
     renderer.info.reset();renderer.render(state.scene,state.camera)
     const uri=renderer.domElement.toDataURL('image/png')
     return {uri,generate:Math.round(a-first),render:Math.round(performance.now()-a),draws:renderer.info.render.calls,tri:renderer.info.render.triangles,gl:renderer.getContext().getError()}
   }
   active?.removeFromParent()
   active=swimmingFish(+id,uniforms)
   scene.add(active)
   face=name.startsWith('face')
   camera.position.set(face?.297:.13,face?.042:.081,face?.528:1.16)
   camera.lookAt(face?-.052:0,.013,0)
   camera.updateMatrixWorld()
   active.position.x=face?.094:.46
   active.rotation.y=face?-.27:.05
   active.userData.swim(5.7,.39,.27)
   waterStep(uniforms,9,camera,1.11,[0,2].includes(+id)?'fresh':'reef',innerHeight)
   renderer.info.reset();renderer.render(scene,camera)
   const uri=renderer.domElement.toDataURL('image/png')
   return {uri,render:Math.round(performance.now()-first),draws:renderer.info.render.calls,tri:renderer.info.render.triangles,gl:renderer.getContext().getError()}
 }
}

