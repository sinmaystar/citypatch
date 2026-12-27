// Combat-level regression with real muzzle rays, opponents and static colliders.
import test from 'node:test'
import assert from 'node:assert/strict'
import {V,dist} from '../../../src/engine/math.js'
import {spawn,fire,impact} from '../simulation.js'
import {range} from './range-fixture.mjs'

function field(hz=60){
  const fixture=range({height:3,point:V(0,3,0)})
  const {camera,pilot,sim,ctx}=fixture
  camera.fov=17
  camera.position.copy(pilot.p).add(V(0,1.65,.15))
  camera.lookAt(V(0,4.65,-41));camera.updateMatrixWorld()
  Object.assign(sim.weapon,{selected:1,scope:true,aim:true})
  fixture.paint(0)
  const team={id:2}
  return {fixture,add:(x,z=-41,kind='gunner')=>spawn(sim,kind,V(x,3,z),team),
    wait:seconds=>{
      for(let i=0;i<Math.round(hz*seconds);i++)fixture.step(1/hz,false)
    }}
}
test('41 m ambush leaves a free first shot. Squad breaks formation, aims, then returns fire',()=>{
  for(const hz of [20,60,90]){
    const {fixture,add,wait}=field(hz)
    const target=add(0),guard=add(5),brute=add(-7,-41,'brute'),far=add(49,-72)
    wait(2)
    assert(fixture.sim.enemies.every(e=>!e.alert))
    fire(fixture.sim)
    assert.equal(fixture.sim.progress.kills,1)
    assert.equal(fixture.pilot.hp,100)
    assert(target.hp<=0&&target.model.visible)
    assert(guard.alert&&brute.alert)
    assert.equal(far.alert,0)
    wait(.5)
    assert(dist(guard.p,guard.origin)>1)
    assert(dist(brute.p,brute.origin)>1)
    assert.equal(fixture.sim.shots.length,0)
    assert.equal(fixture.pilot.hp,100)
    assert(target.model.visible)
    wait(.4)
    assert(!target.model.visible)
    assert.equal(fixture.sounds.filter(e=>e.id==='fall').length,1)
    assert.equal(fixture.sounds.filter(e=>e.id==='armor').length,1)
    wait(3.4)
    const response=fixture.sounds.find(e=>e.id==='enemy')
    assert(response?.point?.isVector3)
    assert(response.t>3)
    assert(fixture.pilot.hp<100,'return round must live long enough to reach its target')
    const fresh=add(8,-102)
    assert.equal(fresh.model,target.model)
    assert.equal(fresh.model.userData.screenCover.opacity,1)
    assert(!fresh.model.userData.falling&&fresh.model.visible)
  }
})

test('Passing round draws a search, not tracking. Remote spectators stay passive',()=>{
  const {fixture,add,wait}=field()
  const close=add(1.75,-67),remote=add(11,-67)
  fire(fixture.sim)
  assert(close.alert>0&&!close.sees)
  assert.equal(remote.alert,0)
  assert.equal(fixture.sim.progress.kills,0)
  const search=close.seen.clone()
  assert(dist(search,fixture.pilot.p)>45)
  fixture.pilot.p.x+=18
  wait(5)
  assert(close.seen.equals(search))
  assert(dist(close.p,search)<1)
  assert.equal(fixture.pilot.hp,100)
  wait(8)
  assert.equal(close.alert,0)
  assert(dist(close.p,close.origin)<1)
})

test('A near impact draws attention behind cover, but a clipped trajectory never penetrates it',()=>{
  const {fixture,add,wait}=field()
  const guard=add(0,-42),far=add(0,-63)
  fixture.space.block(0,-33,40,.2,2,8)
  fire(fixture.sim)
  assert.equal(guard.hp,guard.max)
  assert(guard.alert&&!guard.sees)
  assert.equal(far.alert,0)
  const estimate=guard.seen.clone()
  assert(dist(estimate,fixture.pilot.p)>22)
  fixture.pilot.p.x+=9
  wait(1.3)
  assert(!guard.sees&&guard.seen.equals(estimate))
  assert.equal(fixture.sounds.filter(e=>e.id==='enemy').length,0)
  assert.equal(fixture.pilot.hp,100)
})

test('A wall erected after a sniper shot interrupts visual contact, including a committed countershot',()=>{
  const {fixture,add,wait}=field()
  const guard=add(2)
  fire(fixture.sim)
  for(let i=0;i<160&&!guard.wind;i++)wait(1/60)
  assert(guard.wind>0)
  const seen=guard.seen.clone()
  fixture.space.block(0,-4,40,.14,2,8)
  fixture.pilot.p.x+=7
  wait(2.5)
  assert(guard.seen.equals(seen))
  assert(!guard.wind&&!guard.sees)
  assert.equal(fixture.sounds.filter(e=>e.id==='enemy').length,0)
  assert.equal(fixture.pilot.hp,100)
})

test('A silent takedown does not emit a rifle alarm, and an interrupted fall cannot taint a reused model',()=>{
  const {fixture,add,wait}=field()
  const target=add(0,-1.2,'brute'),distant=add(3,-42)
  impact(fixture.sim,target,150,6)
  wait(.15)
  assert(!distant.alert)
  assert(target.model.userData.falling)
  const fresh=add(16,-40,'brute')
  wait(1)
  assert.equal(fresh.model,target.model)
  assert(fresh.hp>0&&fresh.model.visible&&!fresh.model.userData.falling)
  assert.equal(fixture.sounds.filter(e=>e.id==='fall').length,0)
})

test('A wall behind the victim redirects the fall along the wall',()=>{
  const {fixture,add,wait}=field()
  const target=add(0)
  target.a=Math.PI
  target.model.rotation.y=-target.a
  const wall=fixture.space.block(0,-41.77,5,.12,2,8)
  fire(fixture.sim)
  assert(target.hp<=0&&Math.abs(target.fallBias)>1)
  const helmet=target.model.getObjectByName('gunner-mask')
  for(let i=0;i<41;i++){
    wait(1/60)
    assert(wall.distanceToPoint(helmet.getWorldPosition(V()))>.2)
  }
})

test('A scoped rifle clears a post beside the optic, but never shoots through cover below the lens',()=>{
  for(const low of [false,true]){
    const {fixture,add}=field()
    const target=add(0)
    if(low)fixture.space.block(0,-5,.7,.25,2,4.61)
    else fixture.space.block(.235,-5,.17,.25,2,6)
    fire(fixture.sim)
    assert.equal(target.hp<=0,!low)
  }
})
