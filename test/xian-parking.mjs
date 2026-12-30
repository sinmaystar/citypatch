import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/driving-scene.js'
import {eachBay,lift} from '../cities/xian/parking/layout.js'
import {occupancy} from '../cities/xian/parking/fit.js'
import {base,strips} from '../cities/xian/parking/courts.js'
import {contains} from '../src/engine/survey/data.js'
import {spans} from '../cities/xian/streets/junctions.js'
import {profile} from '../cities/xian/geo/ribbon.js'
import {hotelDrive} from '../cities/xian/streets/utilities.js'
import {treeWells} from '../cities/xian/streets/tree-wells.js'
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

const approach=data.road(-120,151.7,3).f
assert.equal(approach.type,19)
let fittings=0
spans(data.tile(-140,151),approach,part=>{
  hotelDrive({face(color,...points){
    for(const [x,y,z] of points){
      assert.equal(data.road(x,z,approach.h*.5)?.f,approach,'access paint off roadway')
      assert.ok(!areas.at(x,z))
      assert.ok(Math.abs(y-space.ground(x,z,y+.08))<.04)
      fittings++
    }
  }},approach,part,profile(data,approach,part),2)
})
assert.ok(fittings>0)

// Plane trees along the service drive sit on the street or on the thin
// parking surface. Their collars follow the same gradient and road bearing.
const driveTrees=data.plants.stand(data.tile(-162,149)).filter(p=>
  p.origin==='avenue'&&p.x> -141&&p.x< -82&&p.z>143&&p.z<159)
assert.ok(driveTrees.length>=4)
for(const p of driveTrees){
  const {x,z,y,alongX:c,alongZ:s}=p
  assert.ok(Math.abs(Math.hypot(c,s)-1)<1e-6)
  const panels=[]
  treeWells({face:(color,...v)=>panels.push(v.slice(0,4))},{face(){}},data,[p],2)
  assert.ok(panels.length>=4,'missing edge of tree well near '+[x,z])
  const [a,b]=panels[0]
  assert.ok(Math.abs((a[0]-b[0])*c+(a[2]-b[2])*s)<1e-5)
  for(const [u,h,v] of panels[0]){
    const base=y+p.dx*(u-x)+p.dz*(v-z)+areas.surface(x,z)
    assert.ok(h>=base&&h-base<.058)
    assert.ok(!areas.at(u,v),'tree well intrudes in a parking space')
  }
}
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
const reserved=sample.filter(p=>p.fixed)
assert.deepEqual(reserved.map(p=>p.key),['401414290:69'])
const pickup=driving.vehicles.find(v=>v.id===2)
assert.ok(Math.hypot(reserved[0].x-pickup.x,reserved[0].z-pickup.z)<.001)
assert.ok(Math.abs(reserved[0].yaw-pickup.yaw)<.001)
assert.equal(new Set(sample.map(p=>p.key)).size,sample.length)
for(const p of sample){
  assert.ok(Math.abs(space.ground(p.x,p.z,p.y+.2)-p.y)<.026,p.key)
  assert.ok(Math.abs(p.pavement-lift)<.001)
}
// Preserve the area of every mapped court across concavities, LOD
// changes and tile boundaries. Reject triangles outside the outline.
const {lots,tiles}=areas.plots
assert.ok(lots.size>=600)
for(const step of [4,8]){
  const totals=new Map()
  for(const [id,list] of tiles){
    const j=Math.round(id/4096)
    const tile={x:(id-j*4096)*256,z:j*256}
    for(const lot of list)strips(lot,tile,step,points=>{
      const [x,z]=points[0]
      let area=0
      for(let i=1;i<points.length-1;i++){
        const [a,b]=points[i],[c,d]=points[i+1]
        const cross=(b-z)*(c-x)-(a-x)*(d-z)
        assert.ok(cross>0)
        assert.ok(contains(lot,(x+a+c)/3,(z+b+d)/3))
        area+=cross*.5
      }
      totals.set(lot,(totals.get(lot)??0)+area)
    })
  }
  for(const lot of lots.values()){
    const p=lot.pts
    let expected=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      expected+=(p[i]*p[j+1]-p[j]*p[i+1])*.5
    }
    assert.ok(Math.abs(Math.abs(expected)-totals.get(lot))<1e-5,lot.id)
  }
}
// Individual roadside spaces have paint but no mapped lot surface.
for(const [x,z,enclosed] of [[-147,158,true],[1767,5182.75,false]]){
  let painted=0,paved=0
  drawBays(data,data.tile(x,z),2,{
    court(t,points){
      assert.ok(t&&points.length>2)
      for(const [x,y,z] of points)assert.ok(Math.abs(y-data.land(x,z)-base)<.001)
      paved++
    },
    band(t,a,b,c,d,from,to,width,lanes){
      assert.ok(t&&to>from&&width>1)
      for(const [x,y,z] of [a,b,c,d])assert.ok(Math.abs(y-data.land(x,z)-lift)<.001)
      if(lanes<0)painted++
    }
  })
  assert.ok(painted>0)
  assert.equal(paved>0,enclosed)
}
console.log('Surface car parks',ids.size,'source counts',counts)

// Full installations also exercise the enabled vehicle and contact layer.
if(driving.enabled){
  const {parking:make,parkingPose}=await import('../plugins/driving/parking.js')
  const {assets}=await import('../plugins/driving/build.mjs')
  const {prepare}=await import('../plugins/driving/index.js')
  const {config,vehicles}=driving
  assert.equal(config.fleet.length,16)
  const bytes=assets({map:driving,config,asset:(_name,data)=>data})
  const {geometry,fleet}=await prepare({assets:bytes,config,vehicles})
  for(const p of campus)for(const q of campus){
    const d=Math.hypot(p.x-q.x,p.z-q.z)
    if(d>0&&d<=2.72)assert.notEqual(p.variant%fleet.length,q.variant%fleet.length)
  }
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
