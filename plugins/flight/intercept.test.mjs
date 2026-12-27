import {trainingSpace} from '../../test/support/range.mjs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {V} from '../../src/engine/math.js'
import {Incoming} from './intercept.js'

for(const hz of [20,30,60,90]){
 const f={s:1,yaw:0,model:new T.Group()}
 f.model.position.set(22,35,-40)
 const v={model:new T.Group(),yaw:0}
 v.p=v.model.position.set(22,35,-96);v.speed=18
 let time,space
 const ctx={
  stage:{add:mesh=>scene.add(mesh),plume(){},burst(){}},
  camera:{view:new T.PerspectiveCamera()},
  sound(){},
  physics:{trace:(...args)=>space.trace(...args)},
  get time(){return time}
 }
 const scene=new T.Scene(),missile=new Incoming(ctx)
 function run(mode){
  time=0;space=trainingSpace();v.p.set(22,35,-96)
  if(mode==='cover')space.block(22,-63,8,.019,20,58)
  missile.launch(f,1.83)
  let result
  const decoy=V(37,37,-91)
  for(let i=0;i<hz*2.3&&!result;i++){
   time+=1/hz;v.p.z-=18/hz
   if(i===Math.floor(hz*.73)&&mode==='deflect')missile.divert(v,[{p:decoy},{p:decoy}])
   if(mode==='deflect')decoy.x+=6/hz
   result=missile.step(v,1/hz)
  }
  assert(!missile.active&&!missile.bolt.model.visible)
  const p=missile.bolt.p
  if(mode==='cover'){
   assert.equal(result,'occluded')
   assert(Math.abs(p.z+62.981)<.0001)
  }else if(mode==='deflect'){
   assert.equal(result,'diverted')
   assert(p.distanceTo(decoy)<.001&&p.distanceTo(v.p)>17)
  }else{
   assert.equal(result,'arrived')
   assert(p.distanceTo(v.p.clone().add(V(0,1.53,0)))<.005)
  }
  for(let i=0;i<hz;i++){time+=1/hz;missile.step(v,1/hz)}
  assert(!missile.bolt.trail.mesh.visible)
  missile.reset()
 }
 for(const mode of ['cover','open','deflect'])run(mode)
 console.log(hz,'Hz · intervening cover, moving target, flare diversion, wake cleanup passed')
}
