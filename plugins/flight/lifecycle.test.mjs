import assert from 'node:assert/strict'
import {test} from 'node:test'
import {V} from '../../src/engine/math.js'
import {baseConfig,memory,runFlight} from './support.mjs'

function peaceful(session){
 const {flight,runtime}=session
 assert.equal(flight.armed,false)
 assert.deepEqual(flight.targets,[])
 assert.equal(flight.tracked,null)
 assert.equal(flight.warning,false)
 assert.equal(flight.lock,0)
 assert.equal(flight.flare,0)
 assert.equal(flight.gunTemp,0)
 for(const key of ['Mouse0','Mouse2','KeyQ','KeyG'])assert.equal(runtime.current.buttons[key],undefined,key)
}

for(const patrol of [true,false])test('free flight ignores weapons with patrol '+(patrol?'available':'disabled'),()=>{
 const session=runFlight({config:{...baseConfig,patrol},touch:true})
 const {step,move,runtime,player}=session
 step('KeyE')
 peaceful(session)
 move(4,'KeyW')
 assert.equal(session.flight.mode,'fly')
 if(!patrol)step('KeyX')
 move(4,'KeyJ','KeyK','KeyQ','KeyG')
 move(4,'Mouse0','Mouse2','KeyB')
 peaceful(session)
 assert.equal(!!runtime.current.buttons.KeyX,patrol)
 assert.equal(session.targetQueries,0)
 assert.equal(session.flight.missiles,4)
 assert.equal(player.hp,player.maxHp)
 assert.deepEqual(session.effects,[])
 assert.deepEqual(session.hits,[])
 assert.equal(session.coins,0)
})

test('airborne patrol exposes weapons and cancels incoming attacks and released ordnance on ceasefire',()=>{
 const session=runFlight({touch:true}),{runtime,step,move,player}=session
 step('KeyE')
 move(4,'KeyW')
 step('KeyX')
 for(const key of ['Mouse0','Mouse2','KeyQ','KeyG'])assert.ok(runtime.current.buttons[key],key)
 for(let i=0;i<600&&!session.flight.warning;i++)step()
 assert.ok(session.flight.warning)
 assert.ok(session.targetQueries>0)
 step('KeyB','Mouse0')
 assert.ok(session.flight.gunTemp>0)
 assert.ok(session.sounds.some(([cue])=>cue==='rack'))
 step('KeyX')
 peaceful(session)
 const queries=session.targetQueries
 move(5,'Mouse0','Mouse2')
 assert.equal(session.targetQueries,queries)
 assert.equal(player.hp,player.maxHp)
 assert.deepEqual(session.effects,[])
 step('KeyX')
 assert.equal(session.flight.wave,1)
 assert.equal(session.flight.targets.length,1)
 move(2)
 assert.deepEqual(session.effects,[],'Rearming must not resume the previous bomb or cannon round')
 step('KeyE')
 assert.equal(session.flight.mode,'home')
 peaceful(session)
 move(18)
 assert.equal(session.flight.mode,'park')
 peaceful(session)
})

test('switching parked jets retains opt-in until the pilot leaves',()=>{
 const session=runFlight(),{step,move,runtime}=session
 step('KeyE')
 move(1)
 step('KeyX')
 step('KeyR')
 assert.equal(session.flight.active,'Interceptor')
 assert.equal(session.flight.armed,true)
 step('KeyE')
 assert.equal(runtime.current,undefined)
 step()
 step('KeyE')
 assert.equal(session.flight.active,'Interceptor')
 peaceful(session)
})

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
 assert.equal(session.flight.armed,false)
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
 step('KeyX')
 assert.equal(session.flight.armed,true)
 step('KeyF')
 assert.equal(session.flight.armed,false)
 assert.equal(runtime.current,undefined)
 assert.equal(player.airborne,true)
 assert.ok(player.velocity.y>0)
 assert.equal(camera.layers.isEnabled(2),false)
 assert.equal(hero.parent,scene)
 move(29)
 assert.equal(session.flight.planes[0].mode,'park')
 assert.deepEqual(session.flight.planes[0].position,{x:44,y:4.5,z:184})
})

test('title launch starts in free flight and respects the mountain ceiling',()=>{
 const config={...baseConfig,ceiling:4300}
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
 peaceful(session)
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
 step('KeyX')
 assert.equal(session.flight.armed,true)
 step('KeyL')
 assert.equal(session.flight.armed,false)
 assert.equal(session.flight.mode,'landing')
 move(18)
 assert.equal(session.flight.mode,'park')
 const landed=V().copy(session.flight.position)
 assert.equal(session.space.vehicles.length,1)
 const side=V(Math.cos(session.flight.yaw),0,Math.sin(session.flight.yaw))
 const obstacle=landed.clone().addScaledVector(side,5.64)
 session.space.block(obstacle.x,obstacle.z,.6,.6,landed.y,landed.y+3)
 step('KeyE')
 assert.ok(V().copy(player).sub(landed).dot(side)<0,'Exit on the open side')
 assert.equal(runtime.current,undefined)
 assert.ok(V().copy(player).distanceTo(landed)>5.6)
 assert.match(runtime.near().text,/VTOL/)
 step()
 step('KeyE')
 assert.equal(session.flight.active,'VTOL')
 assert.equal(session.flight.armed,false)
 move(4,'KeyW')
 assert.equal(session.space.vehicles.length,0)
})

function smallCity(){
 const flat=()=>2
 const bounds={west:-800,east:800,north:-500,south:500}
 return {land:flat,ground:flat,surface:flat,bounds,water:()=>0,cover:()=>1,inside:()=>null}
}

test('free flight can cross a small city and turn back at its actual boundary',()=>{
 const map=smallCity(),{bounds}=map
 const session=runFlight({map})
 session.step('KeyE')
 let west=0
 for(let i=0;i<750;i++){
  const {position}=session.step('KeyW','ShiftLeft')
  west=Math.min(west,position.x)
  assert.ok(position.x>=bounds.west&&position.x<=bounds.east)
  assert.ok(position.z>=bounds.north&&position.z<=bounds.south)
 }
 assert.ok(west< -700&&session.flight.position.x>west+200)
})

test('taking off again near the city edge stays in bounds through the turn',()=>{
 const map=smallCity(),{west}=map.bounds
 const session=runFlight({map}),{step,move}=session
 step('KeyE')
 move(5,'KeyW')
 for(let i=0;i<3600&&session.flight.position.x>west+30;i++)step('KeyS')
 assert.ok(session.flight.position.x<=west+30)
 step('KeyL')
 assert.equal(session.flight.mode,'landing')
 move(10)
 assert.equal(session.flight.mode,'park')
 const parked=session.flight.position.x
 assert.ok(parked>=west&&parked<west+40)
 let leftmost=parked
 for(let i=0;i<360;i++)leftmost=Math.min(leftmost,step('KeyW').position.x)
 assert.ok(leftmost>=west,`Crossed the west edge at ${leftmost}`)
 assert.equal(session.flight.mode,'fly')
 assert.ok(session.flight.position.x>parked)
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
 const target={},hits=[]
 const session=runFlight()
 session.step('KeyE')
 session.move(4,'KeyW')
 session.step('KeyX')
 const p=session.flight.position
 const foot=V(p.x-67,0,p.z+1.62)
 const parts=[{part:'body',x:0,y:.7,z:0,width:1.8,height:1.4,length:1.8}]
 session.damage.register({each:visit=>visit(target,foot,0,parts),receive:(_actor,hit)=>hits.push(hit)})
 session.step('KeyG')
 assert.equal(hits.length,0)
 session.move(6)
 assert.equal(session.effects.filter(([kind])=>kind==='blast').length,1)
 assert.ok(session.effects.some(event=>event[0]==='burst'))
 assert.equal(hits.length,1)
 assert.equal(hits[0].kind,'bomb')
 assert.equal(hits[0].blast,true)
 assert.ok(hits[0].damage>100)
})

test('holding drop follows a single impact and releasing it restores the chase view',()=>{
 for(const hz of [30,60]){
  const session=runFlight({hz,touch:hz===30})
  const {step,move,camera,effects}=session
  step('KeyE')
  move(4,'KeyW')
  step('KeyX')
  const forward=()=>camera.getWorldDirection(V())
  move(.1,'KeyG')
  assert(forward().y>-.3,'a tap leaves the horizon in view')
  move(1.42,'KeyG')
  const blasts=effects.filter(e=>e[0]==='blast')
  assert.equal(blasts.length,1)
  const impact=V().copy(blasts[0][1].position).sub(camera.position)
  assert(impact.length()<46&&forward().dot(impact.normalize())>.96,'the blast is in frame')
  assert(forward().y<-.45)
  move(2,'KeyG')
  assert(forward().y<-.45,'holding keeps the site in view after the initial smoke clears')
  assert.equal(effects.filter(e=>e[0]==='blast').length,1,'holding never repeats the drop')
  move(.55)
  assert(forward().y>-.3&&camera.position.distanceTo(session.flight.position)<23)
  move(.73,'KeyB')
  assert(forward().y<-.36)
  step('KeyB','KeyX')
  assert(!session.flight.armed)
  assert(forward().y>-.3,'ceasefire cancels tracking')
  move(3,'KeyB')
  assert.equal(effects.filter(e=>e[0]==='blast').length,1)
 }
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
