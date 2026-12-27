// Exercise weapon input, swept actor contact and AI clocks at several fixed step rates.
import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate,fire,hurt,spawn} from '../simulation.js'
import {newLoadout} from '../equipment.js'
import {range} from './range-fixture.mjs'
import {V,dist} from '../../../src/engine/math.js'
import {trainingSpace} from '../../../test/support/range.mjs'

let fixture,hz
const hits=[],sounds=[]
function setup(rate=60){
  fixture?.dispose()
  fixture=range({point:V(23,3.5,-16),motion:true})
  fixture.sim.reportDamage=(_point,damage,critical)=>hits.push([damage,critical])
  fixture.ctx.sound=id=>sounds.push(id)
  hz=rate;hits.length=sounds.length=0
}
function tick(n=1,...buttons){
  for(let i=0;i<n;i++)fixture.frame(1/hz,buttons)
}
function brute(d=1.8){
  const e=spawn(fixture.sim,'brute',fixture.pilot.p.clone().add(V(0,0,-d)))
  e.a=Math.PI;e.cd=20
  e.hp=e.max=500
  return e
}
function incoming(d=1.01,x=0){
  fixture.sim.shots.push({p:fixture.pilot.p.clone().add(V(x,1.03,-d)),v:V(0,0,23),ttl:1.5,dmg:11})
}
function dodge(){
  incoming(2.3)
  tick(1,'KeyD','KeyQ')
  tick(8)
  assert.equal(fixture.pilot.hp,100)
  assert.equal(fixture.sim.weapon.counter,1.5)
  tick(28)
  assert.equal(fixture.sim.weapon.roll,0)
  assert(fixture.sim.weapon.counter>1.4&&fixture.sim.weapon.counter<=1.5)
}
test('Blade and fist chains land once per stroke at 20/30/60/90 Hz; no drifting at close reach',()=>{
  for(const rate of [20,30,60,90])for(const weapon of [2,3]){
    setup(rate)
    fixture.sim.weapon.selected=weapon
    const e=brute(weapon===2?2.43:1.85)
    tick(Math.ceil(1.18*rate),'KeyJ')
    const damage=weapon===2?[57,57,92]:[38,38,61]
    assert.deepEqual(hits.slice(0,3).map(([n])=>n),damage,rate+' Hz, weapon '+weapon)
    assert(e.hp<400)
    setup(rate)
    fixture.sim.weapon.selected=weapon
    brute(1.15)
    const start=fixture.pilot.p.clone()
    tick(Math.ceil(.23*rate),'KeyJ')
    assert(dist(fixture.pilot.p,start)<.001)
    assert.equal(hits.length,1)
  }
})
test('Planted soles hold through the contact phase. Rolling cancels a queued lunge',()=>{
  setup(90)
  const e=brute(2.54)
  fixture.sim.weapon.selected=2
  tick(1,'KeyJ')
  const boots=[]
  for(let i=0;i<28;i++){
    tick()
    if(fixture.sim.weapon.attack<.38||fixture.sim.weapon.attack>.56)continue
    const feet=fixture.hero.userData.paddles.slice(2).map(foot=>foot.getWorldPosition(V()))
    assert.equal(feet.length,2)
    boots.push(feet)
  }
  assert(boots.length>=4)
  for(const feet of boots)for(let j=0;j<2;j++)assert(dist(feet[j],boots[0][j])<.008)
  assert(e.hp<500)
  setup();fixture.sim.weapon.selected=2
  brute(2.43)
  tick(2,'KeyJ')
  tick(1,'KeyQ','KeyA')
  tick(9)
  assert.equal(fixture.sim.weapon.meleeSwing,null)
  assert.equal(hits.length,0)
})
test('No reach through a wall; a punch can still miss a high drone',()=>{
  setup();fixture.sim.weapon.selected=2
  brute(1.91)
  fixture.space.block(23,-16.82,1.2,.035,3.5,6)
  tick(1,'KeyJ')
  tick(25)
  assert.equal(hits.length,0)
  assert.equal(fixture.pilot.p.z,-16)
  setup();fixture.sim.weapon.selected=3
  const drone=spawn(fixture.sim,'drone',fixture.pilot.p.clone().add(V(0,2.27,-1.24)))
  tick(1,'KeyJ')
  tick(18)
  assert.equal(drone.hp,drone.max)
})
test('A true vacated-position dodge gives one critical. A miss preserves it, damage and expiry cancel it',()=>{
  setup()
  dodge()
  assert.equal(sounds.filter(s=>s==='dodge').length,1)
  fixture.sim.weapon.selected=3
  tick(1,'KeyJ')
  tick(20)
  assert(fixture.sim.weapon.counter>1)
  const e=brute(1.45)
  tick(40,'KeyJ')
  // The whiff started the chain. The left hand and kick are hits two and three.
  assert.deepEqual(hits.slice(0,2),[[67,true],[61,false]])
  assert.equal(fixture.sim.weapon.counter,0)
  assert.equal(sounds.filter(s=>s==='counter').length,1)
  assert(e.hp<400)
  setup();dodge();hurt(fixture.sim,4)
  assert.equal(fixture.sim.weapon.counter,0)
  setup();dodge();tick(92)
  assert.equal(fixture.sim.weapon.counter,0)
})
test('Projectiles behind cover, actual misses, ordinary immunity and late rolls do not grant a counter',()=>{
  setup();incoming(3.42)
  fixture.space.block(23,-17.4,2,.04,3.5,6)
  tick(1,'KeyD','KeyQ');tick(14)
  assert.equal(fixture.sim.weapon.counter,0)
  setup();incoming(2.2,-1.24)
  tick(1,'KeyD','KeyQ');tick(14)
  assert.equal(fixture.sim.weapon.counter,0)
  setup();fixture.pilot.invul=.4;incoming()
  tick(1)
  assert.equal(fixture.sim.weapon.counter,0)
  setup();tick(1,'KeyD','KeyQ');tick(15);incoming()
  tick()
  assert.equal(fixture.pilot.hp,100)
  assert.equal(fixture.sim.weapon.counter,0)
})
test('A heavy commits its direction. A dodge in the last 7 frames enables a blade riposte',()=>{
  setup();fixture.sim.weapon.selected=2
  const e=brute(2.3);e.cd=0
  tick(23)
  assert(e.wind>0&&e.wind<.17)
  const angle=e.a
  tick(1,'KeyQ','KeyD');tick(9)
  assert.equal(e.a,angle)
  assert.equal(fixture.sim.weapon.counter,1.5)
  tick(26)
  fixture.pilot.yaw=Math.atan2(e.p.x-fixture.pilot.p.x,fixture.pilot.p.z-e.p.z)
  tick(15,'KeyJ')
  assert.equal(fixture.pilot.hp,100)
  assert.deepEqual(hits,[[100,true]])
  assert(fixture.sim.weapon.counterHit>0)
})
test('Dodge eligibility ends at 170 ms; a late roll still avoids damage',()=>{
  for(const [elapsed,bonus] of [[.169,1.5],[.171,0]]){
    setup()
    fixture.sim.weapon.roll=.53-elapsed
    fixture.sim.weapon.evadeOrigin=fixture.pilot.p.clone()
    incoming()
    simulate(fixture.sim,1/60)
    assert.equal(fixture.sim.weapon.counter,bonus)
    assert.equal(fixture.pilot.hp,100)
  }
})
test('A heavy alternates a quick, narrow punch and a wider, slower kick',()=>{
  setup()
  const e=brute(1.85)
  e.cd=0
  tick()
  const first=e.duration
  assert.equal(e.combo,0)
  assert(e.model.getObjectByName('danger-wedge-0.69')?.parent.visible)
  tick(92)
  assert.equal(fixture.pilot.hp,85)
  assert.equal(e.combo,2)
  assert(e.duration>first)
  assert(e.model.getObjectByName('danger-wedge-0.89')?.parent.visible)
  assert(!e.model.getObjectByName('danger-wedge-0.69')?.parent.visible)
})
test('A second shot during the same roll cannot renew the bonus. Transitions clear it',()=>{
  setup();incoming();incoming()
  tick(1,'KeyQ')
  assert.equal(sounds.filter(s=>s==='dodge').length,1)
  assert.equal(fixture.sim.weapon.counter,1.5)
  fixture.sim.weapon=newLoadout()
  assert.equal(fixture.sim.weapon.counter,0)
  assert.equal(fixture.sim.weapon.evadeOrigin,undefined)
  for(const state of [{seated:true},{swimming:true},{down:true}]){
    Object.assign(fixture.pilot,{seated:false,swimming:false,down:false},state)
    Object.assign(fixture.sim.weapon,{counter:1.5,counterHit:.27})
    simulate(fixture.sim,1/60)
    assert.equal(fixture.sim.weapon.counter,0)
    assert.equal(fixture.sim.weapon.counterHit,0)
  }
})
test('A sniper headshot does not multiply the bonus twice',()=>{
  setup();dodge()
  fixture.sim.weapon.selected=1;fixture.sim.weapon.aim=true
  const guard=spawn(fixture.sim,'brute',V(23,3.5,-24))
  const shoot=()=>{
    fixture.sim.weapon.cool=0
    fixture.camera.position.copy(fixture.pilot.p).add(V(0,1.65,.15))
    fixture.camera.lookAt(guard.p.clone().add(V(0,guard.h*.88,0)))
    fire(fixture.sim)
  }
  shoot()
  assert.deepEqual(hits,[[251,true]])
  assert.equal(fixture.sim.weapon.counter,0)
})
test('A pursuing guard goes around both a low barricade and an opaque wall using last known position',()=>{
  for(const top of [4.13,6.7]){
    setup()
    const e=brute(9)
    e.seen.copy(fixture.pilot.p);e.alert=5.7
    fixture.space.block(23,-20,2.1,.17,3.5,top)
    let furthest=0
    for(let i=0;i<210&&dist(e.p,fixture.pilot.p)>2.51;i++){
      tick()
      furthest=Math.max(furthest,Math.abs(e.p.x-23))
      assert(!(Math.abs(e.p.x-23)<2.1&&Math.abs(e.p.z+20)<.17),'passed through wall')
    }
    assert(furthest>2.58,'never reached a corner')
    assert(dist(e.p,fixture.pilot.p)<=2.51,'never rejoined the fight')
  }
})

test('A close dodge slows projectiles to one quarter while steering and the roll advance normally',()=>{
  setup();incoming(2.3);tick(1,'KeyD','KeyQ');tick(8)
  assert(fixture.sim.weapon.focusTime>.5)
  incoming(5,2.5)
  const s=fixture.sim.shots.at(-1),p=s.p.clone(),prev=fixture.pilot.yaw,roll=fixture.sim.weapon.roll
  tick(4,'ArrowRight')
  assert(Math.abs(s.p.distanceTo(p)-23*4/60*.25)<.001)
  assert(Math.abs((roll-fixture.sim.weapon.roll)-4/60)<.001)
  assert(Math.abs(fixture.pilot.yaw-prev)>.07)
  tick(58);assert.equal(fixture.sim.weapon.focusTime,0)
  setup();dodge();fixture.pilot.down=true;simulate(fixture.sim,1/60)
  assert.equal(fixture.sim.weapon.focusTime,0)
})
test('Reload audio is tied to the gesture and cancels on switching weapons',()=>{
 for(const weapon of [0,1]){
  setup();fixture.sim.weapon.selected=weapon;fixture.sim.weapon.ammo[weapon]=4
  tick(1,'KeyR');tick(110)
  const events=()=>sounds.filter(s=>['reload','unseat','seat','rack'].includes(s))
  assert.deepEqual(events(),['reload','unseat','seat','rack'])
  assert.equal(fixture.sim.weapon.ammo[weapon],weapon?6:32)
  sounds.length=0;fixture.sim.weapon.ammo[weapon]=3
  tick(1,'KeyR');tick(24);tick(1,weapon?'Digit1':'Digit2');tick(118)
  assert.deepEqual(events(),['reload','unseat'])
  assert.equal(fixture.sim.weapon.ammo[weapon],3)
 }
})
test('Surface lookup uses world contact and outward normal, including a cell boundary',()=>{
 const space=trainingSpace()
 space.block(9,1,1,1,0,2,'wood')
 space.block(13,1,1,1,0,2,'metal')
 assert.deepEqual(space.impact(V(10,1,1)),{kind:'wood',normal:V(1,0,0)})
 assert.deepEqual(space.impact(V(12,1,1)),{kind:'metal',normal:V(-1,0,0)})
 assert.equal(space.impact(V(18,1,1)).kind,'stone')
 assert.equal(space.impact(V(18,0,1)).kind,'water')
})

test('Timed guard opens one riposte against an actual frontal heavy without spending HP',()=>{
 for(const weapon of [2,3]){
  setup();fixture.sim.weapon.selected=weapon
  const e=brute(2.28);e.cd=0;tick(24);tick(1,'KeyK');tick(8)
  assert(fixture.sim.weapon.clash>0&&e.stagger>fixture.pilot.time)
  assert(fixture.sim.weapon.counter>1&&fixture.pilot.hp===100&&fixture.sim.weapon.focusTime===0)
  tick(17,'KeyJ')
  assert.equal(fixture.sim.weapon.counter,0)
  assert.deepEqual(hits,[[weapon===2?100:67,true]])
 }
})
test('A blade can divert one front shot, not a back shot. An early press, fists and holding do not protect',()=>{
 for(const rate of [20,30,60,90]){
  setup(rate);fixture.sim.weapon.selected=2
  incoming(1.52);tick(Math.ceil(rate*.12),'Mouse2')
  assert(fixture.sim.weapon.clash>0&&fixture.pilot.hp===100)
  setup(rate);fixture.sim.weapon.selected=3
  incoming(1.52);tick(Math.ceil(rate*.12),'Mouse2')
  assert.equal(fixture.pilot.hp,89)
  setup(rate);fixture.sim.weapon.selected=2;fixture.pilot.yaw=Math.PI
  incoming(1.52);tick(Math.ceil(rate*.12),'Mouse2')
  assert.equal(fixture.pilot.hp,89)
  setup(rate);fixture.sim.weapon.selected=2
  tick(rate,'KeyK');incoming(1.52);tick(Math.ceil(rate*.12),'KeyK')
  assert.equal(fixture.pilot.hp,89)
 }
})
test('A blade hitting an obstacle rebounds once without harming an occluded enemy',()=>{
 setup();fixture.sim.weapon.selected=2;const e=brute(2.25)
 fixture.space.block(fixture.pilot.p.x,fixture.pilot.p.z-.82,2,.055,fixture.pilot.p.y-.25,fixture.pilot.p.y+3.2,'metal')
 tick(1,'KeyJ');tick(13)
 assert(fixture.sim.weapon.meleeSwing?.rebound>0)
 tick(26)
 assert.equal(sounds.filter(s=>s==='armor').length,1)
 assert.equal(e.hp,500)
 assert.equal(fixture.sim.weapon.attack,0)
})
