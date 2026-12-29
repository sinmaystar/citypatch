import assert from 'node:assert/strict'
import {test} from 'node:test'
import {V} from '../../src/engine/math.js'
import {baseConfig,memory,runFlight} from './support.mjs'

test('title launch, every aircraft, airborne exit, long return and camera restoration',()=>{
 const session=runFlight(),{step,move,runtime,player,hero,scene,camera}=session
 const opens=runtime.current
 assert.equal(opens,undefined)
 step('KeyE')
 const [{id,run}]=runtime.current.launch()
 assert.equal(id,'sortie')
 runtime.leave()
 run()
 assert.equal(session.flight.active,'Lead')
 assert.equal(session.flight.transfer,null)
 step('KeyR')
 assert.equal(session.flight.active,'Interceptor')
 step()
 step('KeyR')
 assert.equal(session.flight.active,'VTOL')
 step()
 step('KeyR')
 assert.equal(session.flight.active,'Lead')
 step('KeyX')
 step('KeyC')
 assert.equal(session.flight.nose,true)
 move(13,'KeyW','ShiftLeft','Space')
 assert.equal(session.flight.mode,'fly')
 assert.ok(session.flight.speed>110)
 assert.ok(V().copy(session.flight.position).distanceTo(V(44,4.5,184))>780)
 move(1,'KeyD','ShiftLeft')
 assert.ok(session.flight.bank>.4)
 step('KeyE')
 assert.equal(session.flight.mode,'home')
 step()
 step('KeyE')
 assert.equal(session.flight.mode,'fly')
 step('KeyF')
 assert.equal(runtime.current,undefined)
 assert.equal(player.airborne,true)
 assert.ok(player.velocity.y>0)
 assert.equal(camera.layers.isEnabled(2),false)
 assert.equal(hero.parent,scene)
 move(29)
 assert.equal(session.flight.planes[0].mode,'park')
 assert.deepEqual(session.flight.planes[0].position,{x:44,y:4.5,z:184})
})

test('sightseeing, explicit patrol and title sortie use the selected mountain ceiling',()=>{
 const config={...baseConfig,ceiling:4300,patrolOnBoarding:false}
 const session=runFlight({config,hz:30})
 const {step,move,runtime}=session
 step('KeyE')
 assert.equal(session.flight.armed,false)
 step('KeyX')
 assert.equal(session.flight.armed,true)
 step()
 step('KeyX')
 assert.equal(session.flight.armed,false)
 const [{run}]=runtime.current.launch()
 runtime.leave()
 run()
 assert.equal(session.flight.armed,true)
 step()
 step('KeyX')
 move(47,'Space','ShiftLeft')
 const {position}=session.flight
 assert.ok(position.y>config.ceiling-12&&position.y<=config.ceiling+10)
})

test('touch controls fly and return from an alternate pad using the same entry API',()=>{
 const config={
  base:{name:'Alternate pad',x:2650,y:2,z:1300,yaw:Math.PI/2,halfLength:15,halfWidth:12,centerOffset:0},
  home:[{x:2650,y:2,z:1300,name:'Transport',model:'vtol'}],
  patrol:false
 }
 const spawn={x:2649,y:2,z:1294.8,yaw:Math.PI,pitch:0}
 const session=runFlight({config,spawn,touch:true}),{runtime,frame,move,step,player}=session
 assert.match(runtime.near().text,/Transport/)
 step('KeyE')
 assert.equal(runtime.current.buttons.Space,'起飞')
 assert.equal(runtime.current.buttons.KeyX,undefined)
 assert.equal(runtime.current.buttons.KeyR,undefined)
 const held={keys:new Set(['Space']),taps:new Set(),mz:.85,mx:0}
 for(let i=0;i<230;i++)frame(held)
 assert.equal(session.flight.mode,'fly')
 const start=session.flight.yaw
 for(let i=0;i<45;i++)frame({keys:new Set(),taps:new Set(),mz:.75,mx:.9})
 assert.ok(Math.abs(session.flight.yaw-start)>.2)
 assert.equal(runtime.current.buttons.KeyG,undefined)
 assert.equal(runtime.current.buttons.KeyL,'就地降落')
 assert.equal(runtime.current.buttons.KeyE,'返航')
 step('KeyE')
 assert.equal(runtime.current.buttons.KeyE,'接管')
 move(16)
 assert.equal(runtime.current.buttons.KeyE,'离机')
 assert.equal(session.flight.mode,'park')
 step('KeyE')
 assert.equal(runtime.current,undefined)
 assert.ok(player.x>2640&&player.x<2660&&player.y===2)
})

test('dispatch, field landing, off-center dismount and reboarding',()=>{
 const spawn={x:2650,y:2,z:1300,yaw:-Math.PI/2,pitch:0}
 const session=runFlight({spawn}),{runtime,step,move,player}=session
 const [{code}]=runtime.actions()
 assert.equal(code,'KeyY')
 step('KeyY')
 assert.equal(session.waypoint.id,'flight-pickup')
 assert.match(session.waypoint.name,/VTOL接驳/)
 move(3.4)
 const field=session.flight.planes[2]
 assert.equal(field.mode,'park')
 assert.equal(field.field,true)
 session.face(field.position)
 for(let i=0;i<240&&!runtime.near();i++)step('KeyW')
 step('KeyE')
 assert.equal(session.flight.active,'VTOL')
 assert.equal(session.waypoint,null)
 assert.equal(session.flight.armed,false)
 move(4,'KeyW')
 assert.equal(session.flight.mode,'fly')
 step('KeyL')
 assert.equal(session.flight.mode,'landing')
 move(18)
 assert.equal(session.flight.mode,'park')
 const landed=V().copy(session.flight.position)
 step('KeyE')
 assert.equal(runtime.current,undefined)
 assert.ok(V().copy(player).distanceTo(landed)>5.6)
 assert.match(runtime.near().text,/VTOL/)
})

test('same plugin restores its records within a city and isolates them across cities',()=>{
 const storage=memory()
 storage.setItem('citypatch:city:one:v2:plugin:flight',JSON.stringify({kills:4,sorties:1,bestSeconds:42,paidKills:4}))
 const first=runFlight({city:'one',storage})
 assert.equal(first.runtime.records.flight.sorties,1)
 first.runtime.dispose()
 const same=runFlight({city:'one',storage})
 assert.equal(same.runtime.records.flight.bestSeconds,42)
 const other=runFlight({city:'two',storage})
 assert.equal(other.runtime.records.flight.sorties,0)
 assert.equal(other.runtime.records.flight.bestSeconds,null)
})

test('bomb traverses the world and emits scoped ground damage only after impact',()=>{
 const config={...baseConfig,patrol:false}
 const target={id:'test-relay',health:240,maxHealth:240,radius:.9,kind:'relay',position:{x:-142,y:0,z:184},aim:{x:-142,y:0,z:184}}
 const session=runFlight({config,playerTarget:target})
 const blasts=[]
 session.step('KeyE')
 session.move(4,'KeyW')
 const p=session.flight.position
 const estimate={x:p.x-67,y:0,z:p.z+1.62}
 target.position=target.aim=estimate
 session.step('KeyG')
 assert.equal(session.hits.length,0)
 session.move(6)
 blasts.push(...session.effects.filter(event=>event[0]==='burst'))
 assert.ok(blasts.length>0)
 assert.equal(session.hits.length,1)
 assert.equal(session.hits[0].id,'test-relay')
 assert.equal(session.hits[0].style,'shock')
 assert.ok(session.hits[0].damage>100)
})

test('boarding, switching and leaving keep hands and boots anchored without exposing the avatar to the airframe',()=>{
 const session=runFlight({articulated:true})
 const {hero,scene,runtime}=session
 session.step()
 session.step('KeyE')
 assert.ok(session.flight.transfer<.2)
 session.move(1)
 assert.equal(session.flight.transfer,null)
 const mask=hero.getObjectByName('Flight • regulator')
 const hands=hero.userData.paddles.slice(0,2),feet=hero.userData.paddles.slice(2)
 for(const name of ['Lead','Interceptor','VTOL']){
   assert.equal(session.flight.active,name)
   const seat=session.seat
   assert.notEqual(hero.parent,seat)
   assert.equal(seat.getObjectById(hero.id),undefined)
   assert.equal(mask.parent.visible,true)
   const targets=seat.userData.controls
   for(const [i,hand] of hands.entries()){
     const palm=hand.localToWorld(V(0,-.319,0))
     seat.worldToLocal(palm)
     const foot=seat.worldToLocal(feet[i].getWorldPosition(V()))
     assert(palm.distanceTo(targets.hands[i])<.0001)
     assert(foot.distanceTo(targets.feet[i])<.0001)
   }
   session.step('KeyR')
   session.step()
 }
 session.step('KeyE')
 session.move(1)
 assert.equal(hero.parent,scene)
 assert.equal(runtime.current,undefined)
 assert.equal(mask.parent.visible,false)
 assert(hero.position.distanceTo(V().copy(session.player))<.0001)
 runtime.dispose()
 assert.equal(hero.getObjectByName('Flight • regulator'),undefined)
})
