import assert from 'node:assert/strict'
import test from 'node:test'
import {damageWorld} from '../../../src/engine/damage.js'
import {V} from '../../../src/engine/math.js'
import {fleetDamage} from '../../../src/gameplay/driving/damage.js'
import {carSpec} from '../../../src/models/vehicles/fleet/cars.js'
import {combatEye} from '../camera.js'
import {Rounds} from '../rounds.js'
import {fire,spawn} from '../simulation.js'
import {range} from './range-fixture.mjs'

const body=[{part:'body',x:0,y:1,z:0,width:.94,height:2,length:.7}]

function street(t){
  const fixture=range({point:V(0,3.5,0)})
  t.after(fixture.dispose)
  const {ctx,space}=fixture
  const surfaces=[]
  const world=ctx.physics.damage=damageWorld((...args)=>space.trace(...args),hit=>surfaces.push(hit))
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
  return {...fixture,place,alarms,surfaces}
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

test('Aiming past the side of the barrel keeps shots forward and still hits a blocked muzzle',t=>{
  for(const blocked of [true,false]){
    const {sim,camera,tracers,place,frame}=street(t)
    const close=place(blocked?0:.9,-.5),far=place(.9,-10)
    frame(1/60)
    combatEye(sim,camera,0)
    sim.weapon.aim=true
    combatEye(sim,camera,1/60)
    fire(sim)
    const [from,to]=tracers.at(-1)
    assert.ok(to.z<from.z)
    assert.equal(close.hits.length,blocked?1:0)
    assert.equal(far.hits.length,blocked?0:1)
  }
})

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

function incoming({sim,step},source,dt=1/60){
  sim.shots.push({p:source.clone(),source,v:V(0,0,75),ttl:1,dmg:8})
  for(let i=0;i<15&&sim.shots.length;i++)step(dt)
  assert.equal(sim.shots.length,0)
}

test('Enemy bullets stop at the body and each intact pane, then cross the broken windows',t=>{
  const f=street(t)
  const car={p:V(0,3.5,-5),yaw:Math.PI/2,spec:carSpec('alphard'),speed:0}
  const fleet=fleetDamage(f.ctx,visit=>visit(car))
  t.after(fleet.dispose)
  incoming(f,V(0,4.15,-10))
  assert.equal(f.pilot.hp,100)
  assert.equal(car.damage.loss,8)
  for(const [panes,hp] of [[2,100],[6,100],[6,92]]){
    incoming(f,V(0,4.79,-10))
    assert.equal(car.damage.glass,panes)
    assert.equal(f.pilot.hp,hp)
  }
})

test('Enemy bullets hit the nearest pedestrian, wall or player within a single frame',t=>{
  for(const [z,wall,hits,hp] of [[-2,-1.5,1,100],[-2,-3,0,100],[1,1.5,0,92]]){
    const f=street(t)
    const person=f.place(0,z)
    f.space.block(0,wall,2,.05,3.5,6)
    incoming(f,V(0,4.53,-4),.08)
    assert.equal(person.hits.length,hits)
    assert.equal(f.pilot.hp,hp)
  }
})

test('Armour-piercing upgrades add 30 percent per level to the same car panel',t=>{
  for(const [selected,level,loss] of [[0,0,22],[0,1,28.6],[0,3,41.8],[1,3,271.7]]){
    const {sim,ctx,camera,frame}=street(t)
    const car={p:V(.9,3.5,-6),yaw:Math.PI/2,spec:carSpec('ioniq5'),speed:0}
    const fleet=fleetDamage(ctx,visit=>visit(car))
    t.after(fleet.dispose)
    ctx.settings.bonus.penetration=level
    sim.weapon.selected=selected
    frame(1/60)
    combatEye(sim,camera,0)
    camera.lookAt(.9,4.1,-6)
    fire(sim)
    assert.equal(car.damage.loss,loss)
  }
})

test('Armour-piercing upgrades apply once to a guard and to melee hits on the street',t=>{
  const f=street(t)
  f.ctx.settings.bonus.penetration=3
  const guard=spawn(f.sim,'brute',V(0,3.5,-6))
  f.aimAt(guard,.55)
  fire(f.sim)
  assert.equal(guard.max-guard.hp,42)
  for(const [selected,damage] of [[2,108.3],[3,72.2]]){
    const {sim,ctx,frame,place}=street(t)
    ctx.settings.bonus.penetration=3
    sim.weapon.selected=selected
    const target=place(0,-1.08)
    frame(1/60,['KeyJ'])
    for(let i=0;i<28;i++)frame(1/60)
    assert.deepEqual(target.hits.map(hit=>hit.damage),[damage])
  }
})

test('Armour-piercing upgrades boost player blasts once without increasing self-damage or fuel explosions',t=>{
  for(const [kind,damage,hp] of [['frag',288.8,57],['shell',437,31],['fuel',158,61]]){
    const {sim,ctx,place,pilot,impactLog}=street(t)
    ctx.settings.bonus.penetration=3
    sim.effects.blast=()=>{}
    const rounds=new Rounds(sim)
    ctx.physics.damage.register({onBlast:blast=>rounds.applyBlast(blast)})
    const target=place(0,-3)
    spawn(sim,'gunner',target.foot)
    rounds.detonate(V(0,4.46,-3),kind)
    assert.equal(target.hits[0].damage,damage)
    assert.equal(impactLog[0].dmg,Math.ceil(damage))
    assert.equal(pilot.hp,hp)
    rounds.dispose()
  }
})


test('a falling floor hits the player and a guard beneath it outside the street shock radius',t=>{
  const {sim,ctx,pilot,impactLog}=street(t)
  const rounds=new Rounds(sim)
  t.after(()=>rounds.dispose())
  ctx.physics.damage.register({onBlast:blast=>rounds.applyBlast(blast)})
  spawn(sim,'gunner',V(0,3.5,-5))
  spawn(sim,'gunner',V(12,3.5,-5))
  ctx.physics.damage.blast({kind:'collapse',position:V(0,4.5,-24),radius:8,damage:66,
    sourceAt:foot=>foot.x<4?V(foot.x,foot.y+1.24,foot.z-.2):undefined})
  assert(pilot.hp<80)
  assert.equal(impactLog.length,1)
  assert(impactLog[0].dmg>60)
})

test('fixed dents only appear on metal that does not manage its own damage',t=>{
  for(const handled of [true,false]){
    const {sim,camera,space,ctx}=street(t)
    let dents=0
    ctx.physics.damage=damageWorld((...args)=>space.trace(...args),()=>handled)
    sim.effects.dent=()=>dents++
    sim.weapon.aim=true
    camera.position.set(0,5.148,.08)
    camera.lookAt(0,5.148,-10)
    space.block(0,-9,3,.1,3.5,8,'metal')
    fire(sim)
    assert.equal(dents,handled?0:1)
  }
})

test('the visible wall gets the resolved round only when it stops the shot',t=>{
  for(const [selected,kind] of [[0,'bullet'],[1,'rifle']]){
    const {sim,camera,space,surfaces,place}=street(t)
    Object.assign(sim.weapon,{selected,aim:true,scope:selected===1})
    camera.position.set(0,5.148,.08)
    camera.lookAt(0,5.148,-10)
    const target=place(0,-14)
    const wall=space.block(0,-9,3,.1,3.5,8)
    fire(sim)
    assert.equal(target.hits.length,0)
    assert.deepEqual(surfaces.map(hit=>hit.kind),[kind])
    assert.ok(Math.abs(surfaces[0].position.z+8.9)<.001)
    wall.disabled=true
    sim.weapon.cool=0
    fire(sim)
    assert.equal(target.hits.length,1)
    assert.equal(surfaces.length,1)
  }
})

test('enemy stray bullets report scenery strikes and omit static dents when handled by the surface',t=>{
  for(const handled of [true,false]){
    const f=street(t)
    const strikes=[]
    let dents=0
    f.ctx.physics.damage=damageWorld((...args)=>f.space.trace(...args),event=>{
      strikes.push(event)
      return handled
    })
    f.sim.effects.dent=()=>dents++
    f.space.block(0,-6,3,.1,3.5,8,'metal')
    incoming(f,V(0,4.5,-10))
    assert.equal(strikes.length,1)
    assert.equal(strikes[0].kind,'bullet')
    assert(strikes[0].damage>=12)
    assert(Math.abs(strikes[0].position.z+6.1)<.01)
    assert.equal(dents,handled?0:1)
  }
})

test('blade and fist melee swings emit one light scenery strike per swing and blade slices through shattered glass',t=>{
  for(const [selected,expectedDamage] of [[2,20],[3,16]]){
    const {sim,ctx,frame,space}=street(t)
    const strikes=[]
    const pane=space.block(0,-.62,2,.04,3.5,6,'stone')
    ctx.physics.damage=damageWorld((...args)=>space.trace(...args),event=>{
      strikes.push(event)
      pane.disabled=true
      return true
    })
    sim.weapon.selected=selected
    frame(1/60,['KeyJ'])
    for(let i=0;i<28;i++)frame(1/60)
    assert.equal(strikes.length,1)
    assert.equal(strikes[0].kind,'melee')
    assert.equal(strikes[0].damage,expectedDamage)
    assert.equal(sim.weapon.meleeSwing,null)
  }
  // Solid wall that stays intact after strike still rebounds a blade swing.
  const {sim,ctx,frame,space}=street(t)
  const strikes=[]
  space.block(0,-.62,2,.04,3.5,6,'stone')
  ctx.physics.damage=damageWorld((...args)=>space.trace(...args),event=>{
    strikes.push(event)
    return true
  })
  sim.weapon.selected=2
  frame(1/60,['KeyJ'])
  for(let i=0;i<15;i++)frame(1/60)
  assert.equal(strikes.length,1)
  assert(sim.weapon.meleeSwing?.rebound>0,'unbroken wall still rebounds blade')
})
