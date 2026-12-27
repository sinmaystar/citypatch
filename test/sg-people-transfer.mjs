// Re-enter a vehicle during a crossing, then travel away before the
// dismount ends. Exercise both sides and the release on the same tile.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeActor} from '../src/models/actors/actors.js'
import {makeCycle} from '../src/models/vehicles/garage-cycles.js'
import {cycleRider} from '../plugins/cycling/rig.js'
import {mountedActor} from './support/mounts.mjs'

const root=new T.Group(),vec=()=>new T.Vector3()
const bike=makeCycle(false)
const hero=makeActor(),seat=bike.userData.seat
const rider={...cycleRider(seat,false),position:vec(),speed:0}
root.add(bike)
const {state:g,control,frame}=mountedActor(root,hero)
const waist=hero.children[0].children[0]
const m=vec(),r=vec()
let t=0,worst=0,when=[]
function pose(dt){
  t+=dt
  bike.userData.pose({speed:0,turn:0,t,dt})
  frame(dt,t)
  m.setFromMatrixPosition(waist.matrixWorld)
  const delta=m.distanceTo(r)
  r.copy(m)
  return delta
}
function ride(next,side){
  if(next){
    control.seat(seat,rider)
    control.pose({position:rider.position,face:0})
  }else{
    control.unseat()
    control.pose({position:new T.Vector3(side*1.27,0,.09)})
  }
}
for(const hz of [30,60,120]){
 const dt=1/hz
 for(const side of [-1,1])for(const instant of [.106,.244,.374,.481,.673,.77]){
   ride(false,side);g.face=-side*1.263
   pose(0)
   ride(true)
   for(let i=0;i<hz*1.97;i++){
      if(i===Math.round(hz*instant))ride(false,1)
      const d=pose(dt)*hz
      if(d>worst){worst=d;when=[hz,side,instant,i]}
      if(i>1.71*hz)assert.ok(Math.abs(m.x-g.p.x)<.1)
   }
   ride(true)
   for(let i=0;i<hz;i++)pose(dt)
   ride(false,side)
   for(let i=0;i<hz*.35;i++)pose(dt)
   g.p.set(.37,0,-.05);g.face=.731
   pose(0)
   assert.ok(hero.position.distanceTo(g.p)<1e-6)
   assert.ok(Math.abs(hero.rotation.y+g.face)<1e-6)
 }
}
console.log('Peak transfer speed',worst,when)
assert.ok(worst<11,'abrupt separation from vehicle')
