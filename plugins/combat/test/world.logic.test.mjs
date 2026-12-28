import assert from 'node:assert/strict'
import test from 'node:test'
import {damageWorld} from '../../../src/engine/damage.js'
import {V} from '../../../src/engine/math.js'
import {combatEye} from '../camera.js'
import {fire} from '../simulation.js'
import {range} from './range-fixture.mjs'

const body=[{part:'body',x:0,y:1,z:0,width:.94,height:2,length:.7}]

function street(t){
  const fixture=range({point:V(0,3.5,0)})
  t.after(fixture.dispose)
  const {ctx,space}=fixture
  const world=ctx.physics.damage=damageWorld((...args)=>space.trace(...args))
  const actors=[],alarms=[]
  world.register({
    each(visit){for(const actor of actors)visit(actor,actor.foot,0,body)},
    receive(actor,event){actor.hits.push(event)},
    alarm(alert){alarms.push(alert)}
  })
  function place(x,z){
    const actor={foot:V(x,3.5,z),hits:[]}
    actors.push(actor)
    return actor
  }
  return {...fixture,place,alarms}
}

test('Carbine and rifle hit the nearest city target and a miss still raises an alarm',t=>{
  for(const [selected,kind,damage] of [[0,'bullet',22],[1,'rifle',143]]){
    const {sim,camera,tracers,place,alarms}=street(t)
    Object.assign(sim.weapon,{selected,aim:true,scope:selected===1})
    camera.position.set(0,5.148,.08)
    camera.lookAt(0,5.148,-10)
    const nearer=place(0,-12),farther=place(0,-18)
    fire(sim)
    assert.deepEqual(nearer.hits.map(hit=>[hit.kind,hit.damage]),[[kind,damage]])
    assert.equal(farther.hits.length,0)
    assert.ok(Math.abs(tracers.at(-1)[1].z+11.65)<.01)
    camera.lookAt(12,5.148,0)
    sim.weapon.cool=0
    fire(sim)
    assert.equal(nearer.hits.length,1)
    assert.deepEqual(alarms.map(alarm=>alarm.kind),[kind,kind])
  }
})

for(const [mode,front] of [['Carbine',true],['Carbine miss',false],['Quick scope',true]]){
  test(`${mode} ignores a target behind the player in the camera path`,t=>{
    const {sim,camera,tracers,place,frame}=street(t)
    const rear=place(.9,3.4),target=front&&place(.9,-10)
    frame(1/60)
    combatEye(sim,camera,0)
    if(mode==='Quick scope'){
      Object.assign(sim.weapon,{selected:1,aim:true})
      combatEye(sim,camera,1/60)
    }
    fire(sim)
    assert.equal(rear.hits.length,0)
    if(front)assert.equal(target.hits.length,1)
    const [from,to]=tracers.at(-1)
    assert.ok(to.z<from.z)
  })
}

test('A clear rifle sight cannot bypass cover on the path between the shoulder and muzzle',t=>{
  const {sim,camera,space,place,alarms}=street(t)
  Object.assign(sim.weapon,{selected:1,aim:true,scope:true})
  camera.position.set(0,5.148,.08)
  camera.lookAt(0,5.148,-10)
  const target=place(0,-12)
  space.block(0,-.34,1,.025,3.5,5.101)
  fire(sim)
  assert.equal(target.hits.length,0)
  assert.equal(alarms.length,1)
})

test('An offset carbine muzzle stops at cover that the sight and shoulder clear',t=>{
  const {sim,ctx,camera,space,place,tracers}=street(t)
  sim.weapon.aim=true
  camera.position.set(0,5.148,.08)
  camera.lookAt(0,5.148,-10)
  const target=place(0,-12)
  const anchor=ctx.avatar.anchor
  ctx.avatar.anchor=(name,options)=>name==='tool-tip'?V(.53,4.97,-.71):anchor(name,options)
  space.block(.44,-2.4,.12,.025,4.6,5.2)
  fire(sim)
  assert.equal(target.hits.length,0)
  assert.ok(Math.abs(tracers.at(-1)[1].z+2.375)<.01)
})

test('Blade and fist use the animated contact, apply once per swing and stop at cover',t=>{
  for(const [selected,damage] of [[2,57],[3,38]])for(const blocked of [false,true]){
    const {sim,frame,space,place}=street(t)
    sim.weapon.selected=selected
    const target=place(0,-1.08),rear=place(0,1.3)
    if(blocked)space.block(0,-.53,2,.025,3.5,6)
    frame(1/60,['KeyJ'])
    assert.equal(target.hits.length,0)
    for(let i=0;i<28;i++)frame(1/60)
    assert.deepEqual(target.hits.map(hit=>[hit.kind,hit.damage]),blocked?[]:[['melee',damage]])
    assert.equal(rear.hits.length,0)
  }
})
