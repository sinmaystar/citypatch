import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {crowdBatch} from '../cities/xian/life/batch.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {gear} from '../cities/xian/life/props.js'
import {marketTrips} from '../cities/xian/transit/market.js'
import {closest,key} from '../src/engine/survey/data.js'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}

const world=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=world,space=world.createSpace(map)
const market=data.ways.find(w=>w.name==='大麦市街')
const traffic=layer({data}),way=traffic.way(data.ways.indexOf(market))
assert.equal(way.name,market.name)
assert.ok(data.lines.get(key(-22,-4)).includes(market))
assert.ok(!traffic.cell(-22,-4).includes(way))
assert.ok(traffic.cell(-22,-1).some(r=>r.name==='西大街'))

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const place=(x,z)=>({x,z,y:space.height(x,z,data.land(x,z)+.45)})
const {riders}=data.life
const trips=marketTrips(data,riders,()=>true)
let clock=0
const before=new Map()
function run(seconds,p,hour,rain=0){
  let passed=0,motion=0
  for(let i=0;i<seconds*8;i++){
    clock+=.125
    trips.update(clock,.125,p,hour,rain,[],[])
    for(let j=0;j<riders.length;j++){
      const a=riders[j]
      for(let k=0;k<j;k++)assert.ok(distance(riders[k],a)>1.67,'riders overlapped')
      const prev=before.get(a)
      if(prev?.t===clock-.125){
        assert.ok(distance(a,prev)<.84,'jump in market traffic')
        if(prev.z>p.z&&a.z<=p.z&&a.x>closest(market,a.x,a.z).x)passed++
      }
      before.set(a,{x:a.x,z:a.z,t:clock})
      if(i%8===0){
        const pos={x:a.x,y:a.y,z:a.z}
        assert.ok(closest(market,a.x,a.z).d2<3.1**2)
        assert.ok(!space.move(pos,0,0,.57,1.6,.18))
        assert.ok(Math.abs(space.ground(a.x,a.z,a.y+.17)-a.y)<.033)
      }
      motion+=a.speed/riders.length
    }
  }
  assert.ok(motion/(seconds*8)>1.02,'street stayed blocked after a density change')
  return passed
}
const middle=place(-1388.5,-232.75)
assert.ok(run(112,middle,12)>15)
const noon=riders.length
assert.ok(run(54,place(-1386.99,-232.95),12)>6,'riders never passed the player')
run(22,place(-1378,-230),1)
assert.ok(riders.length<noon)
run(45,place(-1384,-90),12)
run(35,place(-1385,-290),18,.85)
trips.leave()
assert.equal(riders.length,0)

// Loading the street with a parked car in the eastern lane must leave
// space for its full body. On departure the queue should clear again.
const car={p:place(-1387.8,-289),yaw:0,spec:{width:1.9,length:4.6}}
const people=pedestrians(data,true)
const p=place(-1390.4,-276.4)
space.vehicles.push(car)
let held
for(let i=0;i<=78;i++){
  people.update(i*.1875,p,12)
  for(const a of riders){
    const x=a.x-car.p.x,z=a.z-car.p.z
    assert.ok(Math.abs(x)>=.95+a.r||Math.abs(z)>=2.3+a.r)
    if(Math.abs(x)<1&&z>3&&z<4.4&&a.speed<.1)held=a
  }
}
assert.ok(held&&data.life.walkers.length)
space.vehicles.splice(space.vehicles.indexOf(car),1)
for(let i=79;i<136;i++)people.update(i*.1875,p,12)
assert.ok(held.z<car.p.z-3)
const scene=new Group(),dress=gear(scene,people.riderLimit)
const batch=crowdBatch(scene,people.riderLimit)
batch.draw(riders,26,p)
dress(riders,p)
const bikes=scene.children.filter(m=>m.count&&m.geometry.attributes.spin)
assert.equal(bikes.length,2)
assert.equal(bikes.reduce((n,b)=>n+b.count,0),riders.length)
for(const mesh of scene.children.filter(m=>m.count)){
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
}
batch.dispose()
people.update(27,{...p,y:p.y+210},12)
assert.equal(riders.length,0)
console.log('Damaishi Street routes, passing, parking, wet weather and overnight replenishment')
