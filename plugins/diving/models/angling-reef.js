import {t as msg} from '../messages.js'
import * as T from 'three'
import {waterScene} from '../../../src/models/angling/angling-reef.js'
import {waterStep} from '../../../src/models/angling/fish-water.js'
import {diveGround} from './fish-bed.js'
import {diveFish} from './fish-shoal.js'
const {abs,max}=Math

// Coordinates supplied by the caller are in world metres.
// A floating origin keeps light caustics and fish eye highlights stable.
export function createDiveReef({water,regions,sites=[],piles=[],pier,name=msg('openWater')}){
 const view=waterScene(true),{scene,camera,uniforms}=view
 const seaFloor=(x,z)=>water.bed?.(x,z)??-water.depth(x,z)
 const habitatAt=(x,z)=>regions?.at(x,z)??{name,habitat:'shore'}
 const terrain=diveGround(scene,uniforms,seaFloor,habitatAt,sites,piles,water.level)
 const swim=diveFish(scene,uniforms,seaFloor)
 let ox=0,oz=0,lx=Infinity,lz=Infinity
 const vector=(x,y,z)=>new T.Vector3(x-ox,y,z-oz)
 return Object.assign(view,{
   local:vector,seaFloor,specimens:swim.specimens,
   update({x,z,yaw,pitch},depth,{time,day,width,height}){
     const gap=abs(x-lx)+abs(z-lz)
     if(gap>2.12){
       const habitat=habitatAt(x,z)
       view.site=habitat.name;view.habitat=habitat.habitat
       lx=x;lz=z
     }
     ox=Math.floor(x/144)*144;oz=Math.floor(z/144)*144
     camera.aspect=width/height
     camera.position.set(x-ox,-max(.034,depth),z-oz)
     camera.rotation.set(pitch,-yaw,0,'YXZ')
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
     uniforms.bottomY.value=seaFloor(x,z)
     uniforms.diveDay.value=day
     waterStep(uniforms,time,camera,0,view.habitat,height,ox,oz,gap<48,pier)
     terrain.update(x,z,ox,oz)
     swim(time,view.habitat,x,-depth,z,yaw,ox,oz)
   },
   dispose(){
     const materials=new Set(),geometry=new Set()
     scene.traverse(node=>{
       if(node.material)materials.add(node.material)
       if(node.geometry&&node.parent?.userData.fishId==null)geometry.add(node.geometry)
     })
     for(const item of materials)item.dispose()
     for(const item of geometry)item.dispose()
     terrain.dispose()
     scene.clear()
   }
 })
}
