import test from 'node:test'
import assert from 'node:assert/strict'
import {damageWorld} from '../../src/engine/damage.js'
import {V} from '../../src/engine/math.js'
import {create} from './index.js'
import {range} from './test/range-fixture.mjs'

import {surfaceNames} from '../../tools/plugins/registry.mjs'

test('the training ground includes its volcanic rock surface without another consumer',()=>{
  assert(surfaceNames({plugins:[{id:'combat'}]},[]).includes('basalt'))
})

const input=(keys=[],taps=keys)=>({keys:new Set(keys),taps:new Set(taps),mx:0,mz:0,dx:0,dy:0})
const field={
  name:'Contract station',origin:[0,3.5,0],activation:50,deck:[100,100,7],console:[0,-3.5],
  targets:[{id:'a',relay:'A',x:0,z:-6},{id:'b',relay:'B',x:17,z:-11},{id:'drum',x:20,z:-10}],
  guards:[],reinforcements:false
}

function play({worldDamage=false,ground=false,...options}={}){
  const fixture=range({point:V(0,3.5,0),mountGear:false,...options})
  const {ctx,clock,paint,camera}=fixture
  if(ground)ctx.physics.trace=(...args)=>fixture.space.trace(...args)
  if(worldDamage)ctx.physics.damage=damageWorld(ctx.physics.trace)
  ctx.focus.owns=ctx.focus.active=false
  const instance=create(ctx)
  ctx.focus.start=payload=>{
    if(ctx.focus.active)return false
    ctx.focus.owns=ctx.focus.active=true
    if(instance.enter(payload)===false){ctx.focus.owns=ctx.focus.active=false;return false}
    return true
  }
  ctx.focus.end=()=>{
    instance.exit();ctx.focus.owns=ctx.focus.active=false
    return true
  }
  const tick=(keys=[],taps=keys,dt=1/60)=>{
    clock(dt)
    if(ctx.focus.owns){instance.update(dt,input(keys,taps));if(ctx.focus.owns)instance.eye(camera,dt)}
    else instance.idle(dt)
    paint(dt)
    instance.afterCamera(dt)
  }
  return {...fixture,instance,tick}
}

test('Practice without a station leaves the street, water and other activities free',()=>{
  const {ctx,instance,pilot,tick}=play({height:414,point:V(0,414,0)})
  tick()
  assert.equal(instance.state.station,null)
  assert.deepEqual(instance.destinations,[])
  assert.deepEqual(instance.atlas.markers,[])
  assert.deepEqual(ctx.events.query('combat.targets',{}),[])
  assert.equal(instance.near(),undefined)
  pilot.swimming=true
  assert.deepEqual(instance.actions(),[])
  pilot.swimming=false
  ctx.focus.active=true
  assert.deepEqual(instance.actions(),[])
  ctx.focus.active=false
  assert(instance.actions().find(a=>a.code==='KeyB').run())
  tick(['KeyB'])
  assert.equal(ctx.focus.owns,false)
  assert.equal(instance.near(),undefined)
  instance.dispose()
})

test('a sightseeing flight can cross the station without starting a drill',()=>{
  const {ctx,instance,tick,notes}=play({config:{station:field}})
  const leave=ctx.events.on('aircraft.telemetry',()=>({mode:'fly',armed:false}))
  tick()
  assert.equal(instance.state.station.active,false)
  assert.deepEqual(notes,[])
  leave()
  tick()
  assert.equal(instance.state.station.active,true)
  instance.dispose()
})

test('free flight breaks off an active drill attack without losing relay progress',()=>{
  const station={...field,guards:[{kind:'gunner',x:0,z:12,yaw:0}]}
  const {ctx,instance,tick,pilot,tracers,sounds}=play({config:{station}})
  pilot.seated=true
  let armed=true
  const leave=ctx.events.on('aircraft.telemetry',()=>({mode:'fly',armed}))
  const advance=()=>tick([],[],1/20)
  tick()
  ctx.events.emit('combat.hit',{id:'objective:b',damage:130})
  for(let i=0;i<60&&!instance.state.shots;i++)advance()
  assert.equal(instance.state.shots,1)
  armed=false
  tracers.length=0
  tick()
  assert.equal(instance.state.shots,0)
  for(let i=0;i<80;i++)advance()
  assert.equal(pilot.hp,100)
  assert.equal(tracers.length,0)
  assert.equal(sounds.filter(s=>s.id==='enemy').length,1)
  assert.equal(instance.state.station.count,1)
  leave()
  pilot.seated=false
  for(let i=0;i<5;i++)advance()
  assert.equal(pilot.hp,100)
  assert.equal(instance.state.shots,0)
  for(let i=0;i<60&&pilot.hp===100;i++)advance()
  assert.ok(pilot.hp<100)
  assert.equal(instance.state.station.count,1)
  instance.dispose()
})

test('station fuel blasts spare free flight throughout landing and return',()=>{
  for(const mode of ['park','landing','home','launch','fly',null]){
    const {ctx,instance,tick,pilot}=play({config:{station:field},point:V(19,3.5,-10)})
    tick()
    if(mode){
      pilot.seated=true
      ctx.events.on('aircraft.telemetry',()=>({mode,armed:false}))
    }
    ctx.events.emit('combat.hit',{id:'objective:drum',damage:21})
    for(let i=0;i<15;i++)tick()
    assert.equal(instance.state.history[0].kind,'fuel')
    assert.equal(pilot.hp===100,!!mode,mode)
    instance.dispose()
  }
})

test('Keyboard loadouts, aimed rifle fire and timed reload use independent gear controls',()=>{
  const {ctx,instance,tick,sounds}=play()
  instance.actions().find(a=>a.code==='Digit2').run()
  assert.equal(instance.state.weapon,1)
  tick(['KeyK'],[])
  assert.equal(instance.state.scope,true)
  tick(['KeyK','KeyJ'],['KeyJ'])
  assert.deepEqual(instance.state.ammo,[32,5])
  assert.match(instance.status(),/游隼狙击枪 · 5 \/ 6/)
  tick(['KeyR'])
  for(let i=0;i<105;i++)tick()
  assert.deepEqual(sounds.filter(q=>['reload','unseat','seat','rack'].includes(q.id)).map(q=>q.id),
    ['reload','unseat','seat','rack'])
  assert.deepEqual(instance.state.ammo,[32,6])
  instance.near().fn()
  assert.equal(ctx.focus.owns,false)
  assert.equal(instance.directPointer,false)
  assert.equal(instance.lens().glass.x,0)
  instance.dispose()
})

test('Switching to a firearm while attack stays held requires a fresh press, while normal full-auto still holds',()=>{
  const {instance,tick}=play()
  instance.actions().find(a=>a.code==='Digit3').run()
  assert.equal(instance.state.weapon,2)
  // Holding attack in melee, then switching to SMG via Digit1 must not auto-fire until released.
  tick(['Mouse0'],['Mouse0'])
  tick(['Mouse0','Digit1'],['Digit1'])
  assert.equal(instance.state.weapon,0)
  for(let i=0;i<15;i++)tick(['Mouse0'],[])
  assert.equal(instance.state.ammo[0],32)
  // Switching via scroll wheel while Mouse0 stays held also blocks carry-over fire.
  assert.equal(instance.scroll(1),true)
  assert.equal(instance.state.weapon,1)
  for(let i=0;i<10;i++)tick(['Mouse0'],[])
  assert.equal(instance.state.ammo[1],6)
  assert.equal(instance.scroll(-1),true)
  assert.equal(instance.state.weapon,0)
  // Releasing and pressing fresh fires full-auto continuously, then stops as soon as Mouse0 is released.
  tick([],[])
  tick(['Mouse0'],['Mouse0'])
  for(let i=0;i<15;i++)tick(['Mouse0'],[])
  const afterBurst=instance.state.ammo[0]
  assert(afterBurst<30,'normal held fire still bursts full-auto')
  for(let i=0;i<15;i++)tick([],[])
  assert.equal(instance.state.ammo[0],afterBurst,'releasing Mouse0 stops firing immediately')
  instance.dispose()
})

test('A touch player can take a shot, switch hands and stow without a held finger',()=>{
  const {ctx,instance,tick}=play()
  ctx.touch=true
  instance.actions().find(a=>a.code==='KeyB').run()
  const tap=code=>{
    assert(Object.keys(instance.buttons).length<=9)
    assert(instance.buttons[code],code)
    tick([code])
    tick()
  }
  tap('Kit')
  tap('Digit2')
  tap('Sight')
  assert.equal(instance.state.scope,true)
  tick(['ShiftLeft'])
  assert.equal(instance.lens().glass.z,1)
  tap('KeyJ')
  assert.deepEqual(instance.state.ammo,[32,5])
  tap('Sight')
  assert.equal(instance.state.scope,false)
  tap('Sight')
  tap('Kit')
  assert.equal(instance.state.scope,false)
  tap('Digit3')
  assert(!instance.buttons.Sight)
  tap('KeyF')
  tap('Kit')
  instance.near().fn()
  ctx.focus.start({index:1})
  tick()
  assert.equal(instance.state.scope,false)
  assert(instance.buttons.Sight)
  instance.dispose()
})

test('Nearby relays shut down, objective colliders retire, reward persists and a second profile is independent',()=>{
  const {ctx,instance,tick,pilot,economy,notes}=play({config:{station:field}})
  tick()
  assert.equal(instance.state.station.active,true)
  const offer=instance.near()
  assert.equal(offer.text,'取出装备')
  assert.equal(offer.priority,undefined,'Area-wide offer inherits the configured city priority')
  const target=()=>ctx.events.query('combat.targets',{origin:{x:0,y:3.5,z:0},range:60})
  assert.deepEqual(target().map(t=>t.id),['objective:a','objective:b','objective:drum'])
  pilot.p.z=-3.1
  assert.equal(instance.near().text,'关闭中继站 A')
  instance.near().fn()
  assert.deepEqual(target().map(t=>t.id),['objective:b','objective:drum'])
  ctx.events.emit('combat.hit',{id:'objective:b',damage:150,position:{x:17,y:5,z:-11}})
  assert.equal(instance.state.station.count,2)
  pilot.p.z=-3.5
  assert.equal(instance.near().text,'回收演训记录')
  instance.near().fn()
  assert.match(notes.at(-1),/行动完成/)
  assert(economy.coins>400)
  assert(economy.data.bestTime>=0)
  assert.equal(economy.data.runs,1)
  const reopened=play({config:{station:field},save:economy.data})
  const otherCity=play({config:{station:field}})
  assert.equal(reopened.instance.record().runs,1)
  assert.equal(otherCity.instance.record().runs,0)
  for(const plugin of [instance,reopened.instance,otherCity.instance])plugin.dispose()
})

test('A scoped projectile service reports cooldown and shell splash removes an aircraft target',()=>{
  const {ctx,instance,tick}=play({config:{station:field}})
  tick()
  const origin={x:0,y:5.2,z:0},direction={x:0,y:0,z:-1}
  const range=ctx.events.query('combat.range',{origin,direction,range:640})
  assert(range>3&&range<7)
  const answer=ctx.events.query('combat.shell',{origin,direction})
  assert.equal(answer.launched,true)
  assert.equal(ctx.events.query('combat.shell',{origin,direction}).launched,false)
  for(let i=0;i<120;i++)tick()
  assert.equal(instance.state.station.count,1)
  assert.equal(instance.state.history[0].kind,'shell')
  assert.equal(ctx.events.query('combat.shell',{}).ready,true)
  instance.dispose()
})

test('Throwing a live grenade uses the player pose and retains its distinct detonation record',()=>{
  const {instance,tick}=play()
  instance.actions().find(a=>a.code==='KeyB').run()
  tick(['KeyG'])
  assert.equal(instance.state.rounds,1)
  for(let i=0;i<140;i++)tick()
  assert.equal(instance.state.history[0].kind,'frag')
  assert(instance.state.history[0].position.z<0)
  instance.dispose()
})

test('Ground equipment confirms the nearest optional target and respects barrel cover',()=>{
  const {ctx,instance,tick}=play()
  const reported=[]
  ctx.events.on('targets.trace',()=>({id:'fixture:far',distance:20}))
  ctx.events.on('targets.trace',()=>({id:'fixture:near',distance:9}))
  ctx.events.on('targets.hit',event=>{reported.push(event);return true})
  instance.actions().find(action=>action.code==='Digit2').run()
  tick(['KeyK'],[])
  tick(['KeyK','KeyJ'],['KeyJ'])
  assert.deepEqual(reported.map(event=>[event.id,event.distance]),[['fixture:near',9]])
  assert.equal(instance.state.ammo[1],5)

  for(let i=0;i<75;i++)tick(['KeyK'],[])
  const trace=ctx.physics.trace
  ctx.physics.trace=(origin,direction,range)=>range<20?.01:trace(origin,direction,range)
  tick(['KeyK','KeyJ'],['KeyJ'])
  assert.equal(reported.length,1)
  assert.equal(instance.state.ammo[1],4)
  instance.dispose()
})

const damageBody=[{part:'body',x:0,y:1,z:0,width:1,height:2,length:1}]

function damageTargets(world,points){
  const actors=points.map(foot=>({foot,hits:[]}))
  world.register({
    each(visit){for(const actor of actors)visit(actor,actor.foot,0,damageBody)},
    receive(actor,event){actor.hits.push(event)}
  })
  return actors
}

test('A tank shell sights a city actor and detonates on the first body with one splash hit',()=>{
  const {ctx,instance,tick}=play({worldDamage:true})
  const [first,nearby]=damageTargets(ctx.physics.damage,[V(0,3.5,-12),V(3,3.5,-11)])
  const origin=V(0,4.65,0),direction=V(0,0,-1)
  const range=ctx.events.query('combat.range',{origin,direction,range:640})
  assert.ok(range>11&&range<12)
  assert.equal(ctx.events.query('combat.shell',{origin,direction}).launched,true)
  for(let i=0;i<10;i++)tick()
  assert.equal(instance.state.history[0].kind,'shell')
  assert.ok(Math.abs(instance.state.history[0].position.z+range)<.1)
  for(const actor of [first,nearby]){
    assert.deepEqual(actor.hits.map(hit=>[hit.kind,hit.blast]),[['shell',true]])
  }
  instance.dispose()
})

test('A grenade damages the exposed side of a wall and stops at cover',()=>{
  const {ctx,instance,space,tick}=play({worldDamage:true})
  const [exposed,hidden]=damageTargets(ctx.physics.damage,[V(2,3.5,-5),V(2,3.5,-7)])
  space.block(0,-6,8,.08,3,8)
  instance.actions().find(a=>a.code==='KeyB').run()
  tick(['KeyG'])
  for(let i=0;i<100;i++)tick()
  assert.deepEqual(exposed.hits.map(hit=>[hit.kind,hit.blast]),[['frag',true]])
  assert.equal(hidden.hits.length,0)
  assert.ok(instance.state.history[0].position.z> -6)
  instance.dispose()
})

test('a vehicle blast spares an unarmed flight and still hits after leaving the aircraft',()=>{
  const {ctx,instance,tick,pilot}=play({worldDamage:true})
  const leave=ctx.events.on('aircraft.telemetry',()=>({mode:'landing',armed:false}))
  const blast=()=>ctx.physics.damage.blast({kind:'vehicle',position:V(2,4.5,0),radius:8,damage:40})
  pilot.seated=true
  tick()
  blast()
  assert.equal(pilot.hp,100)
  leave()
  pilot.seated=false
  blast()
  assert.ok(pilot.hp<100)
  instance.dispose()
})

test('A vehicle explosion hurts the avatar and exposed mission guard with combat stowed',()=>{
  const station={...field,targets:[],guards:[{kind:'gunner',x:4,z:0,y:0},{kind:'gunner',x:4,z:4,y:0}]}
  const {ctx,instance,tick,pilot,space}=play({worldDamage:true,config:{station}})
  tick()
  space.block(4,2,4,.08,3,7)
  assert.equal(ctx.focus.owns,false)
  ctx.physics.damage.blast({kind:'vehicle',position:V(2,4.5,0),radius:8,damage:40})
  assert.ok(pilot.hp<100)
  const guards=ctx.events.query('combat.targets',{})
  assert.ok(guards[0].health<guards[0].maxHealth)
  assert.equal(guards[1].health,guards[1].maxHealth)
  instance.dispose()
})

test('Armour-piercing upgrades boost a guard weapon hit once and leave vehicle explosions unchanged',()=>{
  const station={...field,targets:[],guards:[{kind:'gunner',x:4,z:0,y:0}]}
  const {ctx,instance,tick}=play({worldDamage:true,config:{station}})
  ctx.settings.bonus.penetration=3
  tick()
  const guard=()=>ctx.events.query('combat.targets',{})[0]
  const {id,maxHealth,position}=guard()
  ctx.events.emit('combat.hit',{id,damage:10})
  assert.equal(guard().health,maxHealth-19)
  const blast={position:V(position.x,position.y+.96,position.z),radius:8,damage:10}
  ctx.physics.damage.blast({...blast,kind:'bomb'})
  assert.equal(guard().health,maxHealth-38)
  ctx.physics.damage.blast({...blast,kind:'vehicle'})
  assert.equal(guard().health,maxHealth-48)
  instance.dispose()
})

test('Bomb splash from a diagonal reaches an exposed relay at the face of its collider',()=>{
  const {ctx,instance,tick}=play({worldDamage:true,config:{station:field}})
  tick()
  ctx.physics.damage.blast({kind:'bomb',position:V(3.14,5.26,-3.52),radius:8,damage:55})
  const relay=ctx.events.query('combat.targets',{}).find(target=>target.id==='objective:a')
  assert.ok(relay.health<relay.maxHealth)
  instance.dispose()
})

for(const kind of ['frag','shell'])test(`A ground burst from a ${kind} reaches exposed targets but not through a wall`,t=>{
  for(const fps of [60,30,120]){
    const {ctx,pilot,instance,space,tick}=play({worldDamage:true,ground:true})
    t.after(()=>instance.dispose())
    const [near,hidden]=damageTargets(ctx.physics.damage,[V(3,3.5,-9),V(-3,3.5,-9)])
    space.block(-1,-9,.035,5,3.5,7)
    if(kind==='frag'){
      pilot.pitch=-.19
      instance.actions().find(a=>a.code==='KeyB').run()
      tick(['KeyG'],['KeyG'],1/fps)
    }else{
      ctx.events.query('combat.shell',{origin:V(0,6,0),direction:V(0,-.28,-1)})
    }
    for(let i=0;i<fps&&instance.state.rounds;i++)tick([],[],1/fps)
    assert.equal(instance.state.history[0]?.kind,kind)
    assert.deepEqual(near.hits.map(hit=>hit.kind),[kind],`exposed at ${fps} Hz`)
    assert.equal(hidden.hits.length,0)
    assert.ok(instance.state.history[0].position.y>=3.5)
  }
})
