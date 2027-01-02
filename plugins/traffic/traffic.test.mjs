import assert from 'node:assert/strict'
import {test} from 'node:test'
import {PerspectiveCamera,Vector2} from 'three'
import {V} from '../../src/engine/math.js'
import {damageWorld} from '../../src/engine/damage.js'
import {create} from './index.js'
import {crossingCall} from './crossing.js'
import {roadClearance} from './clearance.js'
import {openMouth} from './mouths.js'
import {drivingControls} from './path.js'
import {roadFixture as makeRoad} from './test-rig.mjs'

const roadFixture=saved=>makeRoad(create,saved)

test('road actors share physics without leaking mutable poses',()=>{
  const {traffic,player,context}=roadFixture()
  const [npc]=traffic.bodies(player.x,player.z,400)
  assert.ok(npc)
  const original={...npc.position}
  const rear={...npc.position,z:npc.position.z+npc.length*.5+1.67}
  const blocked=traffic.contact({
    type:'vehicle',id:12,kind:'car',waterborne:false,position:rear,yaw:npc.yaw,speed:20,width:2,length:4.4,height:1.6
  })
  assert.ok(blocked.hit>3)
  assert.ok(blocked.speed<20)
  assert.ok(Math.hypot(blocked.position.x-rear.x,blocked.position.z-rear.z)>.5)
  assert.deepEqual(npc.position,original)
  assert.equal(context.focus.owns,false)
  const foot=traffic.contact({type:'pedestrian',position:original})
  assert.ok(Math.hypot(foot.position.x-original.x,foot.position.z-original.z)>.5)
  assert.equal(traffic.bodies(player.x,player.z,400).find(v=>v.id===npc.id).speed,0)
  traffic.reset()
  assert.deepEqual(traffic.bodies(player.x,player.z,400),[])
})

test('a newly blocked lane stops approaching vehicles and leaves the next lane open',()=>{
  const {traffic,context,step}=roadFixture()
  const road=context.layers['street-network']
  const cars=()=>traffic.bodies(0,0,400)
  const start=cars().filter(v=>v.position.z>0).sort((a,b)=>a.position.z-b.position.z)[0]
  assert(start)
  const observe=()=>cars().find(v=>v.id===start.id)
  const side=Math.sign(start.position.x),edge=start.position.z-17
  road.laneBlocked=(way,p,width,length)=>side*p.x>0&&p.z-length*.5<edge&&p.z+length*.5>edge-5
  road.laneHazards=(left,top,right,bottom)=>(side>0?right>0:left<0)&&top<edge&&bottom>edge-5
  const free=cars().find(v=>side*v.position.x<0&&v.position.z>edge)
  assert(free)
  for(let i=0;i<720;i++)step()
  assert(cars().find(v=>v.id===free.id).position.z<edge-5)
  const stopped=observe()
  assert(stopped.position.z-start.length*.5>=edge)
  assert(stopped.position.z<edge+6)
  assert.equal(stopped.speed,0)
  // A city with only the per-pose query must keep this car stopped too.
  road.laneHazards=undefined
  for(let i=0;i<60;i++)step()
  assert.equal(observe().speed,0)
  road.laneBlocked=undefined
  for(let i=0;i<240;i++)step()
  assert(observe().position.z<edge-5)
})

test('hail, ride and alight via the public focus lifecycle',()=>{
  const rig=roadFixture(),{traffic,player,context,step,events}=rig
  const taxi=traffic.state.vehicles.find(v=>v.kind==='taxi'&&v.speed>1)
  assert.ok(taxi)
  Object.assign(player,{x:taxi.position.x-2,z:taxi.position.z-12,y:2})
  assert.match(traffic.near()?.text,/招手拦出租车/)
  traffic.near().fn()
  for(let i=0;i<1200&&!context.focus.owns;i++){
    step()
    const offer=traffic.near()
    if(offer?.text.startsWith('搭乘'))offer.fn()
  }
  assert.equal(traffic.state.passenger?.kind,'taxi')
  assert.equal(player.visible,false)
  const camera=new PerspectiveCamera()
  assert.equal(traffic.eye(camera),true)
  assert.ok(camera.position.y>player.y)
  for(let i=0;i<360;i++)step()
  assert.ok(events.some(event=>event.name==='travel.distance'&&event.metres>0))
  traffic.near().fn()
  for(let i=0;i<1200&&context.focus.owns;i++)step()
  assert.equal(context.focus.owns,false)
  assert.equal(player.visible,true)
  assert.equal(traffic.eye(camera),false)
  assert.ok(player.x<=-4.22,'The foot position must clear the 3.7 m carriageway edge')
  const parked=traffic.state.vehicles.find(v=>v.id===taxi.id)
  assert.ok(Math.abs(parked.position.x-player.x)<parked.width*.5+1.75,'The taxi must stop within door reach of the sidewalk')
  const saved=context.save.read()
  assert.equal(saved.taxi,1)
  assert.ok(saved.metres>1)
  assert.deepEqual(roadFixture(saved).traffic.record(),saved)
  assert.deepEqual(roadFixture().traffic.record(),{bus:0,taxi:0,metres:0})
  assert.equal(events.filter(event=>event.name==='travel.ride').length,1)
})

test('a hailed taxi blocked by another vehicle guides a walk to its stationary door',()=>{
  const {traffic,player,bodies,context,step}=roadFixture()
  const taxi=traffic.state.vehicles.find(v=>v.kind==='taxi'&&v.speed>1)
  const here=()=>traffic.state.vehicles.find(v=>v.id===taxi.id)
  Object.assign(player,{x:taxi.position.x-2,z:taxi.position.z-21,y:2})
  bodies.push({id:999,position:{x:taxi.position.x,z:taxi.position.z-16,y:2},
    width:1.92,height:1.65,length:4.5,yaw:0,speed:0})
  assert.match(traffic.near()?.text,/招手拦出租车/)
  traffic.near().fn()
  for(let i=0;i<120;i++)step()
  assert.match(traffic.near()?.text,/等待出租车/)
  for(let i=0;i<300;i++)step()
  const stopped=here()
  assert.equal(stopped.speed,0)
  assert(stopped.position.z-player.z>8)
  assert.match(traffic.near()?.text,/靠近车门/)
  // At this distance the only action is cancellation. The cab should
  // stay where it offered the door even once the car ahead has moved.
  assert.equal(context.focus.owns,false)
  bodies.length=0
  for(let i=0;i<180;i++)step()
  assert.deepEqual(here().position,stopped.position)
  assert.match(traffic.near()?.text,/靠近车门/)
  player.z=stopped.position.z
  assert.match(traffic.near()?.text,/搭乘出租车/)
  traffic.near().fn()
  assert.equal(traffic.state.passenger?.id,taxi.id)
})

test('pedestrian request updates the indicator and ends at its timed phase',()=>{
  const rig=roadFixture(),{context,player,messages,sounds}=rig
  Object.assign(player,{x:1,y:2,z:0,yaw:-Math.PI/2})
  const lamp=new Vector2(),controls={all:[{x:0,y:2,z:0,phase:2,primary:{x:0,y:2,z:0}}]}
  const crossing=crossingCall(context,site=>site?lamp.set(site.x,site.z):lamp.set(1e6,1e6))
  crossing.near(controls,false).fn()
  assert.match(messages.at(-1),/14 秒/)
  assert.deepEqual(lamp.toArray(),[0,0])
  crossing.near(controls,false).fn()
  const before=sounds.length
  context.time=14
  crossing.update()
  assert.match(messages.at(-1),/绿灯亮起/)
  assert.equal(sounds.length,before)
  assert.deepEqual(lamp.toArray(),[1e6,1e6])
})

test('a downstream queue holds traffic behind the crosswalk on vehicle green',()=>{
  const branchZ=-8.3
  const main={type:17,h:8,flags:4,pts:[0,35,0,branchZ,0,-35]}
  const branch={type:17,h:8,flags:4,left:0,right:30,top:branchZ,bottom:branchZ,pts:[0,branchZ,30,branchZ]}
  const approach={f:main,first:0,last:2,step:2,end:{}}
  const exit={f:main,first:2,last:4,step:2}
  const road={waysInCell:()=>[main,branch]}
  const path=[
    {x:0,z:35,s:0,e:approach,out:approach,k:0},
    {x:0,z:branchZ,s:35-branchZ,e:approach,out:exit,k:0},
    {x:0,z:-35,s:70,e:exit,out:exit,k:0}
  ]
  const light={x:0,y:2,z:0,ux:1,uz:0,width:4,phase:0,stopLine:3.234,depth:19,mark:2,oneWay:true,chain:[main]}
  const controls={bins:new Map([[0,[light]]])}
  const axes={fx:0,fz:-1,rx:1,rz:0,length:4.4,width:1.8,accel:0}
  const driver={...axes,road,f:main,path,p:{x:0,y:2,z:15},arc:20,cursor:0,age:1,speed:5}
  const queued={...axes,p:{x:0,y:2,z:-13},speed:0,control:0}

  assert.equal(drivingControls(driver,controls,10),Infinity)
  const advance=openMouth(driver,[driver,queued])
  assert(Number.isFinite(advance)&&advance>0,'The downstream queue must cause a stop')
  const bumperZ=driver.p.z-advance-driver.length*.5
  assert(bumperZ>=light.stopLine,'The queue must stop before the pedestrian crossing')
  assert.equal(openMouth(driver,[driver]),Infinity,'The open route must allow traffic through')

  const inside={...driver,p:{x:0,y:2,z:4},arc:31,speed:0,mouth:null}
  const later=openMouth(inside,[inside,queued])
  assert(Number.isFinite(later)&&later>0,'A vehicle already in the crossing must still stop for the queue')

  light.mark=4
  const unmarked=openMouth(driver,[driver,queued])
  assert(Number.isFinite(unmarked)&&unmarked>advance,'A signal without a crossing still holds at the side street')
})

test('green traffic waits when a turning bus is trapped by a red-light queue',()=>{
  const f={type:18},edge={f}
  const road={roadY:()=>2}
  const actor=(id,x,z,fx,fz,length,width,kind)=>({
    id,kind,f,road,p:{x,y:2,z},fx,fz,rx:-fz,rz:fx,length,width,cursor:0,arc:8,
    path:[{x:x-8*fx,z:z-8*fz,s:0,out:edge},{x:x+50*fx,z:z+50*fz,s:58,out:edge}],
    speed:0,accel:0,hold:0,wait:2,control:Infinity,driverLimit:Infinity
  })
  // The first physical contact is past the junction exit. The space
  // required to brake safely behind the bus still reaches into the box.
  const car=actor(1,0,0,0,-1,4.4,1.8,'saloon')
  car.crossingGate={at:8.06,exit:27.8}
  const light={phase:0}
  const turningBus=actor(2,1,-23.3,1,0,12,2.52,'bus')
  turningBus.crossingGate={at:5,exit:22,q:light}
  const stoppedAtRed=actor(3,9.5,-23.3,1,0,4.4,1.8,'saloon')
  stoppedAtRed.redLight=light
  stoppedAtRed.control=.06
  roadClearance([car,turningBus,stoppedAtRed],16)
  assert.ok(car.junction<.06,'The car must wait before the line while the exit is blocked')

  roadClearance([car,turningBus],16.1)
  assert.ok(car.junction>=car.crossingGate.exit-car.arc,'When the bus can leave the box, traffic can proceed')
})

test('a taxi at the end of its road lets the passenger out onto dry ground when there is no kerb',()=>{
  const {traffic,player,context,step}=roadFixture()
  context.terrain.flooded=(x)=>Math.abs(x)>3.7
  context.physics.move=point=>Math.abs(point.z-traffic.state.passenger.position.z)<.1
  const taxi=traffic.state.vehicles.find(v=>v.kind==='taxi'&&v.speed>1)
  Object.assign(player,{x:taxi.position.x-2,z:taxi.position.z-12,y:2})
  traffic.near().fn()
  for(let i=0;i<1200&&!context.focus.owns;i++){
    step()
    const offer=traffic.near()
    if(offer?.text.startsWith('搭乘'))offer.fn()
  }
  assert.equal(traffic.state.passenger?.kind,'taxi')
  for(let i=0;i<360;i++)step()
  traffic.near().fn()
  for(let i=0;i<120;i++)step()
  assert.equal(context.focus.owns,true,'A missing curb on an open road must not trigger a roadway exit')
  for(let i=0;i<9000&&context.focus.owns;i++)step()
  assert.equal(context.focus.owns,false,'A stopped dead-end taxi must release the passenger on foot')
  assert.equal(player.visible,true)
  assert.ok(Math.abs(player.x)<=3.7)
  assert.equal(traffic.eye(new PerspectiveCamera()),false)
  assert.equal(context.save.read().taxi,1)
})


test('a damaged taxi slows and a disabled taxi still blocks contact and allows exit',t=>{
  const damage=damageWorld((_p,_d,length)=>length)
  const {traffic,context,player,step}=makeRoad(create,undefined,damage)
  const pristine=roadFixture()
  t.after(()=>{traffic.dispose();pristine.traffic.dispose()})
  const taxi=traffic.state.vehicles.find(v=>v.kind==='taxi'&&v.speed>1)
  assert(taxi)
  const cab=()=>traffic.state.vehicles.find(v=>v.id===taxi.id)
  damage.blast({kind:'shell',position:V().copy(taxi.position).add(V(0,.62,0)),radius:2,damage:60})
  for(let i=0;i<90;i++){step();pristine.step()}
  assert.equal(cab().damage,'damaged')
  assert(cab().speed+1<pristine.traffic.state.vehicles.find(v=>v.id===taxi.id).speed)

  const q=cab()
  const hit=traffic.contact({type:'vehicle',kind:'car',waterborne:false,yaw:q.yaw,
    position:{...q.position,z:q.position.z-q.length*.5-.97},width:2,length:3.8,height:1.6,speed:-9})
  assert(hit)
  assert.equal(cab().speed,0)
  assert.equal(cab().damage,'smoking')
  Object.assign(player,{x:q.position.x-2,y:q.position.y,z:q.position.z})
  assert(context.focus.start(taxi.id))
  damage.blast({kind:'shell',position:V().copy(cab().position).add(V(0,.62,0)),radius:2,damage:220})
  for(let i=0;i<100;i++)step()
  assert.equal(traffic.state.passenger.damage,'wreck')
  assert.equal(traffic.state.passenger.speed,0)
  assert(context.focus.end())
  assert.equal(player.visible,true)
  assert(traffic.contact({type:'pedestrian',position:cab().position}))
  assert.equal(context.focus.start(taxi.id),false)
})
