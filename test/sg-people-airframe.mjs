// Test the actual tyre surfaces. An articulated wheel can pass through its
// opposite even if their axle centres never meet. Check all travel samples.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeFalcon} from '../plugins/flight/models/falcon.js'
import {makeInterceptor} from '../plugins/flight/models/interceptor.js'
import {makeActor} from '../src/models/actors/actors.js'

import {avatar} from '../src/client/avatar.js'
import {poseWalker} from '../src/models/actors/walker.js'
import {pilotPose} from '../plugins/flight/mounted-pose.js'
import {fieldWear} from '../src/models/mounts/field-clothes.js'

const pilot=makeActor(),scene=new T.Scene()
const g={scene,hero:pilot,p:new T.Vector3(),vel:new T.Vector3(),face:0,pitch:0,t:0}
scene.add(pilot)
const riding=avatar(g,{owns:true}),outfit=riding.outfit(fieldWear)
const p=new T.Vector3(),mat=new T.Matrix4()
const metrics=[]
for(const plane of [makeFalcon(),makeInterceptor(),makeFalcon(1)]){
 const {seat,pose,legs}=plane.userData
 const handles=seat.userData.controls
 scene.add(plane)
 riding.seat(seat,pilotPose(handles,g.p,undefined,outfit.token))
 poseWalker(g,0)
 const helmet=pilot.getObjectByName('pilot-helmet')
 const arms=pilot.userData.paddles.slice(0,2),boots=pilot.userData.paddles.slice(2)
 for(let hz of [20,30,60,120]){
    const stats={name:plane.name,hz,tyre:1,hand:0,foot:0,stretch:1,lowest:10,headroom:1,arc:0}
    const glass=plane.getObjectByName('falcon-canopy')||plane.getObjectByName('Manta / glasstruefalse')
    assert.ok(helmet&&glass,plane.name)
    const ray=new T.Raycaster(p,new T.Vector3(0,1,0))
    const history=arms.map(a=>new T.Quaternion())
    for(let j=0;j<4*hz;j++){
       const t=j/hz,k=Math.min(t,1),dt=1/hz
       const bank=Math.sin(6.1*t),pitch=.912*Math.cos(t*5.3)
       const gear=1-k
       const state={gear,t,dt,bank,pitch,speed:141*k,boost:k>.91,throttle:k}
       pose(state)
       g.t=t;poseWalker(g,dt)
       scene.updateMatrixWorld(true)
       if(t<=1){
          for(const [i,leg] of legs.entries()){
             if(i===0)continue
             const tire=leg.userData.wheel.children[0]
             const pos=tire.geometry.attributes.position
             mat.copy(tire.matrixWorld)
             for(let q=0;q<pos.count;q++){
                 p.fromBufferAttribute(pos,q).applyMatrix4(mat)
                 stats.tyre=Math.min(stats.tyre,i===1?-p.x:p.x)
                 if(!k)stats.lowest=Math.min(stats.lowest,p.y)
             }
          }
       }
       for(let i=0;i<2;i++){
          const back=mat.copy(seat.matrixWorld).invert()
          const arm=arms[i]
          p.set(0,-.319,0).applyMatrix4(arm.matrixWorld).applyMatrix4(back)
          stats.hand=Math.max(stats.hand,p.distanceTo(handles.hands[i]))
          p.set(0,0,0).applyMatrix4(boots[i].matrixWorld).applyMatrix4(back)
          stats.foot=Math.max(stats.foot,p.distanceTo(handles.feet[i]))
          stats.stretch=Math.max(stats.stretch,arm.scale.y)
          arm.getWorldQuaternion(arm.userData.poseQ??=new T.Quaternion())
          if(j)stats.arc=Math.max(stats.arc,arm.userData.poseQ.angleTo(history[i]))
          history[i].copy(arm.userData.poseQ)
       }
       const pos=helmet.geometry.attributes.position
       for(let i=0;i<pos.count;i+=279){
          if(pos.getY(i)<.09)continue
          p.fromBufferAttribute(pos,i).applyMatrix4(helmet.matrixWorld)
          // Back faces are intentional. The ray starts inside the canopy.
          const side=glass.material.side
          glass.material.side=T.DoubleSide
          ray.ray.origin.copy(p)
          const hit=ray.intersectObject(glass,false)[0]
          glass.material.side=side
          stats.headroom=Math.min(stats.headroom,hit?.distance??-1)
       }
    }
    for(const [k,v] of Object.entries(stats))if(typeof v==='number')stats[k]=+v.toFixed(5)
    metrics.push(stats)
 }
 riding.unseat()
 scene.remove(plane)
}
console.table(metrics)
for(const s of metrics){
 assert(s.tyre>.005,JSON.stringify(s))
 assert(s.hand<.0001&&s.foot<.0001,JSON.stringify(s))
 assert(s.stretch<1.025&&s.arc<.27,JSON.stringify(s))
 assert(s.lowest>-.008&&s.lowest<.003,JSON.stringify(s))
 assert(s.headroom>.017,JSON.stringify(s))
}
