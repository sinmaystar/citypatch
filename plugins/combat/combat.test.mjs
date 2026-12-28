import test from 'node:test'
import assert from 'node:assert/strict'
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

function play(options){
  const fixture=range({point:V(0,3.5,0),mountGear:false,...options})
  const {ctx,clock,paint,camera}=fixture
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
