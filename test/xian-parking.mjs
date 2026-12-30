import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/driving-scene.js'
import {eachBay,lift} from '../cities/xian/parking/layout.js'
import {occupancy} from '../cities/xian/parking/fit.js'
import {drawBays} from '../cities/xian/parking/paving.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import driving from '../cities/xian/plugins/driving.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(map)
const {data}=scene,{parking:areas}=data
const parking=layer(space.map)
const counts=[0,0,0,0,0],ids=new Set(),accept=occupancy()
for(const row of areas.rows){
  ids.add(row.osm)
  assert.ok(row.length>=4.33&&row.length<=6.53&&row.width>=2.17&&row.width<3.53)
  assert.ok(row.n>0)
  counts[row.method]+=row.n
  eachBay(row,(x,z)=>{
    assert.equal(areas.at(x,z),row)
    assert.ok(accept(x,z,row.c,row.s,row.width,row.length),'overlap at '+[row.osm,x,z])
    assert.ok(data.water(x,z)<data.land(x,z)-.08)
  })
}
assert.equal(counts[0],13)
assert.ok(counts[1]>5000&&counts[2]>100000&&counts[3]>400)
assert.equal(counts[4],50)
assert.ok(ids.size>600)
assert.equal(parking.parking(-61.5,0),false)
assert.equal(parking.parking(-7060.75,13502.26),false)
const campus=parking.slots(-7080,13508,100).filter(p=>p.key.startsWith('1391557219:'))
assert.equal(campus.length,50)
const keep=campus.filter(p=>p.fixed)
assert.equal(keep.length,1)
assert.ok(Math.hypot(keep[0].x+7068.85,keep[0].z-13514.28)<.001)
for(const p of campus){
  assert.ok(Math.abs(space.ground(p.x,p.z,p.y+.15)-p.y)<.012,p.key)
  assert.ok(Math.abs(p.pavement-.128)<.02)
}
const sample=parking.slots(-147,158,76)
assert.ok(sample.some(p=>p.key.startsWith('401414290:')))
assert.equal(new Set(sample.map(p=>p.key)).size,sample.length)
for(const p of sample){
  assert.ok(Math.abs(space.ground(p.x,p.z,p.y+.2)-p.y)<.026,p.key)
  assert.ok(Math.abs(p.pavement-lift)<.001)
}
for(const [x,z] of [[-147,158],[1767,5182.75]]){
  let painted=0
  drawBays(data,data.tile(x,z),2,{band(t,a,b,c,d,from,to,width,lanes){
    assert.ok(t&&to>from&&width>1)
    for(const [x,y,z] of [a,b,c,d])assert.ok(Math.abs(y-data.land(x,z)-lift)<.02)
    if(lanes<0)painted++
  }})
  assert.ok(painted>0)
}
console.log('Surface car parks',ids.size,'source counts',counts)

// Full installations also exercise the enabled vehicle and contact layer.
if(driving.enabled){
  const {parking:make,parkingPose}=await import('../plugins/driving/parking.js')
  const {assets}=await import('../plugins/driving/build.mjs')
  const {prepare}=await import('../plugins/driving/index.js')
  const {config,vehicles}=driving
  const bytes=assets({map:driving,config,asset:(_name,data)=>data})
  const {geometry,fleet}=await prepare({assets:bytes,config,vehicles})
  const root=new Group()
  const stage={add(mesh){root.add(mesh);return mesh},remove(mesh){root.remove(mesh)},quality:true}
  const ctx={stage,sites:[],terrain:space,vehicles:{nearby:()=>[],add:()=>({remove(){}})}}
  const {number}=parking.registrations
  const render=make(ctx,parking,{geometry,registration:number,lighting:{fragment:'',bind(){}}},fleet,{})
  const shadows=parking.shadows(stage)
  const kinds=new Set()
  let seen=0
  for(const [x,z] of [[-7060,13508.27],[-147,158],[1764.5,5187.5]]){
    ctx.player=new Vector3(x,space.ground(x,z),z)
    ctx.player.yaw=0
    render.refresh(true)
    assert.ok(render.cars.length>=2,[x,z])
    assert.ok(render.cars.length<=108)
    for(const car of render.cars){
      const b=car.slot
      kinds.add(car.spec.id)
      assert.equal(number(car.spec,car.seed)<5,!!car.spec.ev)
      assert.ok(!b.fixed)
      assert.ok(Math.abs(car.p.y-b.y)<.055,b.key)
      assert.ok(parkingPose(car,b).fit,b.key)
      shadows.put(car,car.p.distanceToSquared(ctx.player),true)
      seen++
    }
    shadows.finish()
    const [car]=render.cars
    ctx.player.copy(car.p).addScaledVector(new Vector3(Math.cos(car.yaw),0,Math.sin(car.yaw)),1.34)
    assert.ok(render.borrow(car))
    assert.ok(!render.cars.includes(car))
    render.returnBay(car.slot.key)
  }
  assert.ok(kinds.size>=11)
  render.dispose()
  shadows.dispose()
  assert.equal(root.children.length,0)
  console.log('Resting poses, contacts and borrow transitions',seen)
}
