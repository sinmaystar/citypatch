// Kinematic regression. Drive each vehicle through steering lock, a stop,
// hard brake and direction reversal. Measure in the live seat frame so body
// lean cannot mask a slipping wrist, lifted ankle or discontinuous glove.
import assert from 'node:assert/strict'
import * as T from 'three'
import {avatar} from '../src/client/avatar.js'
import {poseWalker} from '../src/models/actors/walker.js'
import {makeActor} from '../src/models/actors/actors.js'
import {makeVehicle} from '../src/models/vehicles/actors-vehicles.js'
import {makeCycle} from '../src/models/vehicles/garage-cycles.js'
import {pluginsOnDisk} from '../tools/test-fixtures.mjs'
import {wave} from '../cities/singapore/render/waves.js'

const hero=makeActor()
const v=()=>new T.Vector3()
const handA=hero.userData.paddles.slice(0,2),boots=hero.userData.paddles.slice(2)
const p=v(),q=v(),a=v(),back=new T.Matrix4()
const oldHand=[v(),v()],oldFoot=[v(),v()]
const mesh=new URL('../plugins/boating/models/speedboat.js',import.meta.url)
const boats=pluginsOnDisk().includes('boating')?(await import(mesh)).boatModels():null
const seats=['bike','moto',...(boats?['boat']:[]),'car']
const stats=[]
const g={scene:new T.Scene(),hero,p:v(),vel:v(),face:0,pitch:0}
g.scene.add(hero)
const avatarControl=avatar(g,{owns:true})
for(const hz of [20,30,60,120])for(const seat of seats){
   const cycle=seat==='bike'||seat==='moto'
   const m=cycle?makeCycle(seat==='moto'):seat==='boat'?boats.make():makeVehicle()
   const anchor=m.userData.seat
   const rider=anchor.userData.rider,grips=rider.contacts
   g.scene.add(m)
   avatarControl.seat(anchor,rider)
   const s={seat,hz,hand:0,ankle:0,forearm:0,wristRate:0,ankleRate:0,travel:0,rebound:0}
   let old
   for(let i=0;i<hz*7;i++){
     const t=i/hz,dt=1/hz
     const turn=T.MathUtils.clamp(1.29*Math.sin(t*2.78),-1,1)
     const speed=Math.max(-8,Math.min(seat==='bike'?14:30,t*22,(4-t)*37))
     const brake=t>3.5&&t<4.2
     const water={y:wave(880,995-15*t,t),bank:Math.sin(6*t)*.05,pitch:Math.cos(4*t)*.041}
     m.userData.pose({t,driver:true,speed,turn,boost:t<2.36,brake,water,dt})
     g.t=t;poseWalker(g,dt)
     g.scene.updateMatrixWorld(true)
     back.copy(anchor.matrixWorld).invert()
     for(let j=0;j<2;j++){
        p.set(0,-.319,0).applyMatrix4(handA[j].matrixWorld).applyMatrix4(back)
        q.set(0,0,0).applyMatrix4(boots[j].matrixWorld).applyMatrix4(back)
        s.hand=Math.max(s.hand,p.distanceTo(grips.hands[j]))
        s.ankle=Math.max(s.ankle,q.distanceTo(grips.feet[j]))
        s.forearm=Math.max(s.forearm,handA[j].scale.y)
        if(i>0){
          s.wristRate=Math.max(s.wristRate,p.distanceTo(oldHand[j])*hz)
          s.ankleRate=Math.max(s.ankleRate,q.distanceTo(oldFoot[j])*hz)
        }
        oldHand[j].copy(p);oldFoot[j].copy(q)
     }
     a.setFromMatrixPosition(anchor.matrixWorld)
     if(old!=null)s.rebound=Math.max(s.rebound,Math.abs(old-a.y)*hz)
     old=a.y
     s.travel=Math.max(s.travel,Math.abs(a.y-anchor.position.y))
   }
   avatarControl.unseat()
   g.scene.remove(m)
   stats.push(s)
}
for(const row of stats)for(const k in row)if(typeof row[k]==='number')row[k]=+row[k].toFixed(5)
console.table(stats)
for(const s of stats){
 assert.ok(s.hand<.0001,'hand '+JSON.stringify(s))
 assert.ok(s.ankle<.0001,'ankle '+JSON.stringify(s))
 assert.ok(s.forearm<1.065,'stretch '+JSON.stringify(s))
 assert.ok(s.rebound<1.8,'seat '+JSON.stringify(s))
 assert.ok(s.wristRate<1.6,'bar '+JSON.stringify(s))
}
boats?.dispose()
