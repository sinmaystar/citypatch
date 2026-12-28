import test from 'node:test'
import assert from 'node:assert/strict'
import {V} from '../../src/engine/math.js'
import {damageWorld} from '../../src/engine/damage.js'
import {fleetDamage,wear} from '../../src/gameplay/driving/damage.js'

const spec={width:2,height:1.5,length:4,radius:.32,track:1.65,frontZ:-1.21,rearZ:1.21}
const car=x=>({p:V(x,0,0),spec,yaw:0,speed:0})
function street(...cars){
  const world=damageWorld((o,d,r)=>r),sounds=[]
  const stage={plume(){},burst(){},particle(){}}
  const ctx={physics:{damage:world},stage,player:V(),time:0,sound:id=>sounds.push(id)}
  const fleet=fleetDamage(ctx,visit=>cars.forEach(visit))
  function drive(seconds){
    for(let i=0;i<seconds*30;i++){
      ctx.time+=1/30
      world.step(1/30)
      fleet.step(1/30)
    }
  }
  return {world,fleet,drive,sounds}
}
test('wheel, window and engine hits change independent parts on a rotated car',()=>{
  const v=car(0)
  v.yaw=Math.PI/2
  const {world,sounds}=street(v)
  const shoot=(p,d)=>world.trace(p,d,12).hit({kind:'bullet',damage:22})
  assert.equal(wear(v),1)
  shoot(V(1.21,.32,-4),V(0,0,1))
  assert.equal(v.damage.tyres,1)
  assert.ok(v.damage.pull<0&&v.damage.grip<1)
  shoot(V(0,1.06,4),V(0,0,-1))
  assert.equal(v.damage.glass,4)
  const power=v.damage.power
  shoot(V(5,.66,0),V(-1,0,0))
  assert.ok(v.damage.power<power)
  assert.deepEqual(sounds.slice(0,2),['puncture','shatter'])
  assert.ok(wear(v)>1)
})
test('a delayed fire reaches nearby parked and traffic cars only once and leaves solid wrecks',()=>{
  const a=car(0),b={...car(3),parked:true},c={...car(6),model:spec,spec:undefined}
  const {world,drive,sounds,fleet}=street(a,b,c)
  const shot=()=>world.trace(V(0,.63,-6),V(0,0,1),10)
  for(let i=0;i<12;i++)shot().hit({kind:'bullet',damage:22})
  assert.equal(a.damage.phase,'burning')
  assert.equal(a.damage.power,0)
  assert.equal(b.damage,undefined)
  drive(14)
  assert.deepEqual([a,b,c].map(v=>v.damage.phase),['wreck','wreck','wreck'])
  assert.equal(sounds.filter(x=>x==='boom').length,3)
  assert.equal(shot().hit({kind:'rifle',damage:143}),false)
  fleet.dispose()
  assert.equal(shot(),undefined)
})
test('parking taps do not damage a car and a severe crash can ignite one',()=>{
  const a=car(0),{fleet}=street(a)
  fleet.crash(a,1,V())
  assert.equal(a.damage,undefined)
  fleet.crash(a,35,V(0,.5,-2))
  assert.equal(a.damage.phase,'burning')
})
test('a shot through broken glass reaches the opposite pane and then the next car',()=>{
  const a=car(0),b=car(4)
  const {world}=street(a,b)
  const shot=()=>world.trace(V(-3,1.06,0),V(1,0,0),12)
  for(const part of ['leftPane','rightPane','leftPane']){
    const contact=shot()
    assert.equal(contact.part,part)
    assert.equal(contact.hit({kind:'bullet',damage:22}).effect,'shatter')
  }
  assert.equal(a.damage.glass,6)
  assert.equal(b.damage.glass,2)
  assert.equal(world.trace(V(-3,.55,0),V(1,0,0),12).part,'body')
})
test('a grenade beside the engine can ignite it while the same blast at the rear leaves smoke',()=>{
  const a=car(0),b=car(0)
  const front=street(a),rear=street(b)
  const grenade={kind:'frag',damage:152,radius:8.7}
  front.world.blast({...grenade,position:V(0,.56,-2.21)})
  rear.world.blast({...grenade,position:V(0,.56,2.21)})
  assert.equal(a.damage.phase,'burning')
  assert.equal(b.damage.phase,'smoking')
  assert.ok(b.damage.power>0)
  front.drive(.92)
  assert.equal(a.damage.phase,'wreck')
})
