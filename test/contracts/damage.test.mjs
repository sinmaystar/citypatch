import test from 'node:test'
import assert from 'node:assert/strict'
import {V} from '../../src/engine/math.js'
import {damageWorld} from '../../src/engine/damage.js'

const clear=(o,d,n)=>n
const parts=[{part:'body',x:0,y:.7,z:0,width:1,height:1.4,length:2},
  {part:'head',x:0,y:1.6,z:0,width:.4,height:.4,length:.4}]
function actors(world,...positions){
  const hits=[],alerts=[]
  const remove=world.register({
    each(visit){for(const p of positions)visit(p,p,p.yaw??0,parts,'pedestrian')},
    receive(actor,event){hits.push({actor,...event})},
    alarm(event){alerts.push(event)}
  })
  return {hits,alerts,remove}
}
test('first part wins across owners, with range clipping, rotation and single-use contacts',()=>{
  const world=damageWorld(clear)
  const far=actors(world,V(0,0,-24))
  const near=actors(world,Object.assign(V(0,0,-5),{yaw:Math.PI/2}))
  const origin=V(0,1,0),ray=V(0,0,-1)
  assert.equal(world.trace(origin,ray,4.5),undefined)
  const hit=world.trace(origin,ray,30)
  assert.equal(hit.distance,4.5)
  assert.equal(hit.normal.z,1)
  assert.equal(hit.part,'body')
  hit.hit({kind:'bullet',damage:22})
  hit.hit({kind:'bullet',damage:22})
  assert.equal(near.hits.length,1)
  assert.equal(near.hits[0].damage,22)
  assert.equal(far.hits.length,0)
  near.remove()
  const head=world.trace(V(0,1.6,0),ray,30)
  assert.equal(head.part,'head')
  head.hit({kind:'bullet',damage:22,distance:97})
  assert.ok(far.hits[0].damage>0&&far.hits[0].damage<22)
})
test('a blast hits each exposed actor once, falls off and stops at cover even at close range',()=>{
  const wall=(p,d,n)=>d.x>0?Math.min(n,(.3-p.x)/d.x):n
  const world=damageWorld(wall)
  const near=V(-1,0,0),far=V(-4,0,0)
  const {hits,alerts}=actors(world,V(1,0,0),far,near,V(0,9,0))
  world.blast({kind:'shell',position:V(0,1,0),radius:6,damage:180})
  assert.deepEqual(hits.map(h=>h.actor),[far,near])
  assert.ok(hits[1].damage>hits[0].damage)
  assert.ok(hits.every(h=>h.blast&&h.direction.x<0))
  assert.equal(alerts.length,1)
})
test('swept vehicle impacts respect direction, other floors and sustained contact',()=>{
  const world=damageWorld(clear)
  const {hits}=actors(world,V(0,0,3),V(0,6,3),V(3,0,3),V(0,0,-3))
  const car={position:V(),width:2,height:1.6,length:4,speed:25,yaw:0}
  world.ram(car,.08)
  world.ram(car,.08)
  assert.equal(hits.length,1)
  assert.equal(hits[0].kind,'collision')
  assert.ok(hits[0].damage>=100)
  assert.ok(hits[0].direction.z<0)
  world.ram({...car,speed:-25},.08)
  assert.equal(hits.length,2)
  assert.ok(hits[1].direction.z>0)
})
test('nested blasts are processed in order with a frame budget, queue cap and travel clear',()=>{
  const world=damageWorld(clear),events=[]
  const ignite=x=>world.blast({kind:'vehicle',position:V(x,0,0),damage:200,radius:8,chain:x})
  world.register({onBlast({position,chain}){
    assert.equal(chain,position.x)
    events.push(position.x)
    if(position.x<20)ignite(position.x+1)
  }})
  ignite(0)
  assert.deepEqual(events,[0,1,2,3,4,5,6,7])
  world.step(.02)
  assert.equal(events.length,16)
  world.clear()
  world.step(.02)
  assert.equal(events.length,16)
  // Pathological queue floods cap cleanly without dropping the per-tick budget.
  const capped=damageWorld(clear)
  let drained=0
  capped.register({onBlast(){
    drained++
    for(let i=0;i<10;i++)capped.blast({kind:'vehicle',position:V(drained,0,i),damage:120,radius:6})
  }})
  capped.blast({kind:'vehicle',position:V(0,0,0),damage:120,radius:6})
  assert.equal(drained,8)
  capped.clear()
  for(let i=0;i<100;i++)capped.blast({kind:'vehicle',position:V(i,0,0),damage:120,radius:6})
  let total=0
  const fresh=damageWorld(clear)
  fresh.register({onBlast(){total++}})
  // First 8 execute synchronously; remaining queue caps at 64.
  for(let i=0;i<120;i++)fresh.blast({kind:'vehicle',position:V(i,0,0),damage:120,radius:6})
  assert.equal(total,8)
  for(let tick=0;tick<20;tick++)fresh.step(.02)
  assert.equal(total,72)
})

test('only a committed scenery strike applies range falloff, using a snapshot of the hit',()=>{
  const impacts=[]
  const world=damageWorld(clear,event=>impacts.push(event))
  const position=V(1,2,-115),direction=V(0,0,-1)
  world.trace(V(1,2,0),direction,115)
  world.alert({kind:'bullet',position,radius:20})
  assert.equal(impacts.length,0)
  world.strike({kind:'bullet',damage:22,position,direction,distance:115})
  world.strike({kind:'bullet',damage:0,position,direction,distance:3})
  position.z=0;direction.y=8
  assert.equal(impacts.length,1)
  assert.equal(impacts[0].damage,22*.48)
  assert.equal(impacts[0].blast,false)
  assert.equal(impacts[0].position.z,-115)
  assert.deepEqual(impacts[0].direction,V(0,0,-1))
})

test('a blast opens cover only for subsequent blasts, including chained impacts',()=>{
  let wall=true
  const world=damageWorld((p,d,n)=>wall?Math.min(.5,n):n,blast=>{
    if(blast.kind!=='shell')return
    wall=false
    world.blast({...blast,kind:'collapse'})
  })
  const {hits}=actors(world,V(2,0,0))
  world.blast({kind:'shell',damage:120,position:V(0,.8,0),radius:9})
  assert.deepEqual(hits.map(hit=>hit.kind),['collapse'])
})

test('vehicle ram forwards mass and travel direction to scenery and raises an alert on knockdown',()=>{
  const events=[]
  const world=damageWorld(clear,event=>{
    events.push(event)
    return event.kind==='ram'&&event.mass>=1600&&Math.abs(event.speed)>=10
  })
  const {alerts}=actors(world,V(10,0,0))
  const slow=world.ram({position:V(0,0,0),yaw:0,width:1.9,length:4.6,height:1.5,speed:2.5,mass:1600},1/60)
  assert.equal(slow,false)
  assert.equal(events.length,0)
  const graze=world.ram({position:V(0,0,0),yaw:0,width:1.9,length:4.6,height:1.5,speed:5,mass:1600},1/60)
  assert.equal(graze,false)
  assert.equal(events.length,1)
  assert.equal(alerts.length,0)
  const smash=world.ram({position:V(0,0,0),yaw:0,width:3.2,length:5.1,height:2.5,speed:12,mass:42000},1/60)
  assert.equal(smash,true)
  assert.equal(events.at(-1).mass,42000)
  assert.deepEqual(events.at(-1).direction,V(0,0,-1))
  assert.equal(alerts.length,1)
})
