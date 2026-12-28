import {measureCast} from './support/measure-cast.js'
// Full-rate transfer both ways. Measure position against the actual train
// instance, rather than testing a second approximation of its centreline.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {sg} from './sg-build-data.mjs'
import {landmarkStream} from '../cities/singapore/map/landmark-stream.js'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {create} from '../plugins/skytrain/index.js'
import {rollerSlot} from '../plugins/skytrain/cabin.js'
import {layer} from '../cities/singapore/layers/skytrain.js'
import settings from '../cities/singapore/plugins/skytrain.json' with {type:'json'}
import {shuttleSDK} from './support/shuttle-sdk.js'
import {transfer,apmInfo,onSite,carriage,progress} from './support/skytrain-diagnostic.js'

const {abs,max,hypot}=Math
const frame=new T.Matrix4(),turn=new T.Matrix4(),p=new T.Vector3(),target=new T.Vector3(),packedCase=new T.Vector3()
const stream=landmarkStream()
const scene=new T.Group(),tick=buildIcons(scene,sg,p,stream)
const cleanup=[]
const guests=measureCast(sg)
const sdk=shuttleSDK({layer:{skytrain:layer(sg,{onDispose:fn=>cleanup.push(fn)})},
  config:settings.config,clock:19.611,position:p,scene})
const {state:player,input,ctx}=sdk
const rail=sdk.use(create)
const airport=scene.getObjectByName('Jewel Changi Airport')
assert.equal(stream.prepare({x:-3074,z:-1295}),null)
assert.equal(airport.children.length,0)
assert(sg.inJewel&&sg.airsideClear)
// Walk into view before either packet is ready. Keep the walkable floor visible.
p.set(11986,4.18,-9412)
tick(p,1)
const shell=airport.children.find(m=>m.visible&&m.isMesh)
assert(shell,'Missing airport fallback while download is pending')
// A visitor can stand on the main floor, stairs and roof during a retry.
for(const [x,z,y] of [[0,27.76,4.18],[-22.08,0,7.14],[11.537,-.805,37.464]]){
 const eye=shell.localToWorld(new T.Vector3(x,y+.3,z))
 const ray=new T.Raycaster(eye,new T.Vector3(0,-1,0))
 const [hit]=ray.intersectObject(shell)
 assert(hit&&Math.abs(hit.point.y-y)<.01,'Missing temporary floor at '+[x,z,y])
}
let released=false
shell.geometry.addEventListener('dispose',()=>{released=true})
await stream.prepare({x:11986,z:-9412})
assert.equal(shell.parent,null)
assert(released)
assert(airport.getObjectByName('Jewel / running escalator steps'))
for(const name of ['Terminal / wayfinding and soffits','Cladding / terminal hall glazing','Terminal / landside transfer halls']){
 assert(airport.getObjectByName(name).geometry.userData.openings>0,name)
}
assert.equal(stream.prepare({x:11986,z:-9412}),null)
const coach=scene.getObjectByName('Carbody / aluminium and door assemblies')
assert.equal(coach.count,6)
const luggage=scene.getObjectByName('CarProps / spinner carry-on')
assert.equal(luggage.count,coach.count)
coach.updateWorldMatrix(true,false)
const {circuit,start,end,center,duration,spacing}=apmInfo
function walk(u,v,y){
   onSite(u,y,v,p)
   assert.equal(sg.push(p,y,.415,1.84,.452),false,'entrance '+u+','+v)
   assert.ok(abs(sg.ground(p.x,p.z,y+.412)-y)<.166)
}
let frames=0
function step(button='',n=1,dt=1/60){
  if(button)input.taps.add(button)
  while(n--){
    sdk.step(dt)
    if(ctx.focus.owns&&rail.state.stage==='service')assert.equal(player.visible,false)
    frames++
  }
}
function board(i){
   const q=transfer[i]
   walk(q.x,q.z,q.y);player.time+=2
   assert.ok(rail.near()?.text.includes('T'+transfer[1-i].id))
   rail.near().fn()
   assert.ok(ctx.focus.owns)
   step('',66)
   assert.equal(rail.state.stage,'service')
}
function checkCoach(){
   const ride=rail.state
   tick(p,player.time)
   coach.getMatrixAt(ride.sign>0?2:0,frame)
   turn.multiplyMatrices(coach.matrixWorld,frame).invert()
   const point=target.copy(player.camera.position).applyMatrix4(turn)
   assert.ok(abs(point.x)<4.669&&abs(point.z)<.889&&abs(point.y-2.419)<.41,
      'Seat outside actual car '+point.toArray().join(' '))
   // Compare the moving suitcase to the walkable saloon, including the
   // rearward leg when the six meshes turn around on the same guideway.
   luggage.getMatrixAt(ride.sign>0?2:0,frame)
   target.setFromMatrixPosition(frame).applyMatrix4(coach.matrixWorld).applyMatrix4(turn)
   const [caseX,caseZ]=rollerSlot(ride.sign)
   assert.ok(target.distanceTo(packedCase.set(caseX*ride.sign,.943,caseZ*ride.sign))<.001,
      'Carry-on drifted from its cabin clearance position')
   assert.ok(hypot(ride.seatX-caseX,ride.seatZ-caseZ)>.273,'Passenger entered the carry-on footprint')
}
// The MRT station must not also trigger the airport shuttle.
for(const [x,z,y] of [[79.26,343.54,4],[-83.28,343.54,3.946]]){
  walk(x,z,y)
  assert.ok(!rail.near())
}
for(let i=0;i<2;i++){
 const q=transfer[i],goal=transfer[1-i]
 const yaw=q.sign*1.571+.40362
 player.yaw=yaw;player.pitch=0
 board(i)
 let steps=0,lastYaw=player.yaw,last=p.clone(),maxTurn=0,maxJump=0,closest=1e4,peak=0,maxAt=null
 while(ctx.focus.owns&&steps++<8500){
   step()
   const r=rail.state
   if(!r||r.stage!=='service')continue
   if(steps%23===0)checkCoach()
   const delta=abs(player.yaw-lastYaw)*60
   maxJump=max(maxJump,last.distanceTo(p))
   if(maxTurn<delta){maxTurn=delta;maxAt=+r.distance.toFixed(2)}
   peak=max(peak,r.speed)
   last.copy(p);lastYaw=player.yaw
   const station=r.distance-center+r.sign*spacing
   if(abs(station)<closest){
      closest=abs(station)
      onSite(0,18.66,0,target)
      target.project(player.camera)
      if(closest<.061)assert.ok(abs(target.x)<.131&&abs(target.y)<.193&&target.z<1,'Vortex centre missed '+target.toArray())
   }
 }
 console.log('T'+q.id+' → T'+goal.id,steps,'frames, peak speed',peak.toFixed(2),
    'm/s, peak turn',maxTurn.toFixed(2),'rad/s at',maxAt,'m, displacement',maxJump.toFixed(3),'m')
 assert.ok(!ctx.focus.owns&&player.visible)
 assert.ok(maxJump<.224&&maxTurn<1.746&&closest<.05)
 assert.ok(p.distanceTo(onSite(goal.x,goal.y,goal.z))<.03)
 assert.equal(sg.push(p,p.y,.452,1.84,.451),false)
}
board(0)
step('KeyQ',42);step('KeyQ',70)
assert.equal(rail.state.rateIndex,2)
step('ArrowRight',46)
assert.ok(abs(rail.state.distance-center)<62)
step('Space',70);assert.ok(rail.state.seat);checkCoach()
step('KeyC');assert.ok(rail.state.hidden)
input.keys.add('KeyD')
step('',177);input.keys.clear();checkCoach()
assert.ok(!rail.state.guide&&!rail.state.seat)
step('KeyF',93);assert.ok(rail.state.guide)
step('ArrowLeft',41);checkCoach()
rail.near().fn();step('',34)
assert.ok(!ctx.focus.owns&&player.visible)
board(1);step('',180);assert.ok(ctx.focus.end('reset'))
assert.ok(!ctx.focus.owns&&player.visible)
// At 6x both the departure and arrival doors must still have the
// same movement duration as an ordinary stop. Exercise both directions.
for(const i of [0,1])for(const fps of [24,60,120]){
 board(i)
 const dt=1/fps
 step('KeyQ',1,dt);step('KeyQ',1,dt)
 let last=rail.state.clock,closed=0,opened=0,peakRate=0
 while(ctx.focus.owns&&rail.state.stage==='service'){
   step('',1,dt)
   const r=rail.state,now=r.clock-r.offset
   peakRate=max(peakRate,r.rate)
   if(now<0||now>=duration){
      assert.ok(abs(r.clock-last-dt)<.00002)
      if(now<0)closed++
      else opened++
   }
   assert.ok(r.elapsed<54)
   last=r.clock
 }
 assert.ok(closed>fps*1.71&&opened>fps*1.85&&peakRate>5.92)
 step('',fps,dt)
 assert.ok(!ctx.focus.owns&&player.visible)
}
let minWidth=Infinity
for(let time=0;time<circuit;time+=.035){
 const t=progress(time)
 assert.ok(t.distance>=start-.01&&t.distance<=end+.01)
 const a=carriage(t.distance),b=carriage(t.distance,-apmInfo.rail)
 minWidth=Math.min(minWidth,hypot(a.x-b.x,a.z-b.z))
}
assert.ok(minWidth>3.79)
console.log('MRT separation, exits, rates, skips, seating, free look, recenter, matrix alignment passed.',frames,'frames, closest track separation',minWidth.toFixed(3))

rail.dispose()
for(const dispose of cleanup.reverse())dispose()
assert.equal(scene.getObjectByName('Carbody / aluminium and door assemblies'),undefined)
assert.equal(scene.getObjectByName('CarProps / spinner carry-on'),undefined)
assert(guests()>0,'No passenger reached the crowd renderer')
