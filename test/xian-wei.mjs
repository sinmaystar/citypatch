import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import fishing from '../cities/xian/plugins/fishing.json' with {type:'json'}
import cycling from '../cities/xian/plugins/cycling.json' with {type:'json'}
import album from '../cities/xian/plugins/photography.json' with {type:'json'}
import {drawPaving} from '../cities/xian/streets/paving.js'
import {closest} from '../src/engine/survey/data.js'
import {pedestrians as crowdFlow} from '../cities/xian/life/flow.js'
import {routes} from '../cities/xian/life/footpaths.js'
import {track} from '../cities/xian/wei/track.js'
import {drawWei} from '../cities/xian/wei/view.js'
import {checkLayout} from '../plugins/fishing/build.mjs'
import {cycles} from '../plugins/cycling/motion.js'

const packed=readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url))
const layout=layoutSurface(gunzipSync(packed),survey)
const {data}=layout,space=layout.createSpace(map)
const foot={step:.31,radius:.36,headroom:1.82}

function travel(label,points,body=foot){
  const [[x,z]]=points,{step,radius,headroom}=body
  const p={x,z,y:space.ground(x,z,data.land(x,z)+.3)}
  let distance=0
  for(const [u,v] of points.slice(1)){
    const d=Math.hypot(p.x-u,p.z-v)
    distance+=d
    for(let i=Math.ceil(d/.19);i>0;i--){
      const hit=space.move(p,(u-p.x)/i,(v-p.z)/i,radius,headroom,step,body===foot?'pedestrian':'ground')
      assert.ok(!hit,label+' blocked at '+JSON.stringify(p))
      const h=space.ground(p.x,p.z,p.y+step)
      assert.ok(Math.abs(h-p.y)<=step,label+' drop at '+JSON.stringify(p))
      assert.ok(h>data.water(p.x,p.z),label+' flooded at '+JSON.stringify(p))
      p.y=h
    }
    assert.ok(Math.hypot(p.x-u,p.z-v)<.001)
  }
  console.log(label,Math.round(distance),'m')
}

const wetland={left:-5488,right:-2261,top:-16516,bottom:-15616}
const paths=data.ways.filter(f=>f.type===20&&f.left>=wetland.left&&f.right<=wetland.right&&
  f.top>=wetland.top&&f.bottom<=wetland.bottom)
function vertices(f){
  return Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])
}
const bike=paths.filter(f=>f.name==='渭河绿道').flatMap(vertices)
bike.push([-3307.375,-16316.5],[-3275.625,-16321.5])
bike.sort((a,b)=>a[0]-b[0])
assert.deepEqual(bike[0],[-5487.5,-15670.125])
assert.deepEqual(bike.at(-1),[-2261.875,-16515.25])
function lane(points,offset=.93){
  return points.map(([x,z],j)=>{
    const [a,b]=points[j-1]??points[j],[u,v]=points[j+1]??points[j]
    const d=Math.hypot(u-a,v-b)
    return [x+(b-v)*offset/d,z+(u-a)*offset/d]
  })
}
travel('Under the airport motorway and Line 14',lane(bike),cycles.bike)
travel('Back to the western ponds',lane(bike.toReversed()),cycles.bike)
const position=p=>[p.x,p.z]
const rack=cycling.vehicles.find(v=>v.id===7)
assert.equal(rack.kind,'bike')
const arrival=position(map.stops.find(s=>s.id==='wei-park'))
travel('From the plaza to the rental bike',[arrival,position(rack)])
travel('Bike rack to greenway',[position(rack),[-4138,-16156],[-4132,-16162],[-4110,-16168]],cycles.bike)
travel('Pedestrian shoulder',lane(bike,3.26))
for(const [left,right] of [[-3245,-3182],[-2650,-2612]]){
  const j=bike.findIndex(p=>p[0]>right)
  const [x,z]=bike[j-1],[u,v]=bike[j]
  const at=a=>[a,z+(v-z)*(a-x)/(u-x)]
  for(const offset of [2.77,3.71])travel('Pier clearance',lane([at(left),at(right)],offset))
}
travel('Running track',track)

const observer={x:-4543.61,z:-16097.75}
observer.y=space.ground(observer.x,observer.z)
const pedestrians=d=>routes(d,observer,118,15,0).filter(p=>p.near)
const spine={pts:bike.flat()}
const visitors=pedestrians(data)
assert.ok(!visitors.some(p=>p.route.street==='渭河绿道'))
const walkers=visitors.filter(p=>p.route.deck&&closest(spine,p.x,p.z,4.42**2))
assert.ok(walkers.length>=3)
assert.ok(walkers.some(p=>p.route.dx>0)&&walkers.some(p=>p.route.dx<0))
for(const p of walkers)assert.ok(closest(spine,p.x,p.z).d2>2.48**2,'A walker obstructs the bike lane')
const ordinary=Object.create(data)
ordinary.wei=undefined
assert.ok(pedestrians(ordinary).some(p=>p.route.street==='渭河绿道'))
// The default southern pavement of Binwei Road would overlap the
// westbound bicycle lane near Line 14. Keep its northern pedestrians.
const rail={x:-2667,z:-16438,y:space.ground(-2667,-16438)}
const binwei=d=>routes(d,rail,118,15,0).filter(p=>p.route.street==='滨渭路')
const inLane=p=>closest(spine,p.x,p.z,2.42**2)
assert.ok(binwei(ordinary).some(inLane))
assert.ok(binwei(data).length)
for(const [x,z] of bike){
  const nearby=routes(data,{x,z,y:space.ground(x,z)},240,15,0)
  for(const p of nearby)assert.ok(!inLane(p),p.route.street+' inside the bike lane at '+[p.x,p.z])
}
const crowd=crowdFlow(data,false)
const directions=new Set()
const roles=new Set()
for(let i=0;i<32;i++){
  crowd.update(i*.21,observer,8)
  for(const person of data.life.walkers){
    const {x,z,route,speed,role,dir}=person
    if(!route.deck||!closest(spine,x,z,4.42**2))continue
    assert.ok(closest(spine,x,z).d2>2**2,'Walkers should leave space for riders as they pass')
    if(speed>.1){
      directions.add(Math.sign(route.dx*dir))
      roles.add(role)
    }
  }
}
assert.deepEqual(directions,new Set([-1,1]))
console.log('Walking in both directions',Array.from(roles))

const deck=paths.find(f=>f.pts[0]===-4087)
const jetty=fishing.sites.find(p=>p.id==='wei-landing')
const view=album.config.landmarks.find(p=>p.id==='wei-deck')
const landing=[-4087,-15979.125],cast=position(jetty)
const approach=[arrival,[-4135,-16139],[-4129.86,-16117.25],[-4121,-16065]]
travel('South apron',[...approach,[-4117,-16054.6]])
travel('Arrival to the Wei',[...approach,...track.slice(35,37),...vertices(deck).reverse(),[-4093,-15962],[-4113,-15947],position(view.from),[-4131,-15903],cast])
travel('West boardwalk',paths.filter(f=>f.flags===1&&f.pts[0]!==-4659.375&&f.pts[0]!==-4087)
  .sort((a,b)=>b.pts[0]-a.pts[0]).flatMap(vertices).toReversed().slice(0,-1))
const [x,z]=cast
checkLayout({space,sites:[jetty]})
assert.ok(data.water(x,z)>data.land(x,z))
assert.ok(space.height(x,z)>data.water(x,z))
assert.ok(space.ground(...landing)<data.land(...landing)+.26)

// At 10 m into each merge the new walking surface has half its usual width.
function joins([x,z],[u,v],direction){
  const d=Math.hypot(u-x,v-z),a=(u-x)/d,b=(v-z)/d
  const at=r=>[x+10*a-direction*r*b,z+10*b+direction*r*a]
  return [at(.92),at(2.18)]
}
const tapered=[...joins(bike[0],bike[1],1),...joins(bike.at(-1),bike.at(-2),-1)]
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.4)
for(const level of [0,1,2]){
  const ground=new Group(),paving=new Group(),u={}
  for(const id of data.wei.tiles.keys())drawWei(ground,data,{id},level,u)
  const counts=ground.children.map(c=>c.geometry.index.count/3)
  console.log('Detail',level,counts.length,'meshes',counts.reduce((a,b)=>a+b),'triangles, peak',Math.max(...counts))
  const seen=new Set()
  for(const [a,b] of [...tapered,[-4543.61,-16097.75],[-4096,-16172.4],[-3222,-16331.75],
    [-2948.52,-16383.996],[-2948.48,-16384.004],
    [-4542.84,-16094.59],[-4138,-16158],[-4117,-16054.6],[-4087.16,-16014.2],[-4065.75,-16048.875],[-4407.07,-16001.99],cast]){
    const h=space.height(a,b,data.grade(a,b)+.32)
    const tile=data.tile(a,b)
    if(!seen.has(tile.id)){
      drawPaving(paving,data,tile,level,u)
      seen.add(tile.id)
    }
    ray.ray.origin.set(a,h+.19,b)
    const hit=ray.intersectObject(ground)
    assert.ok(hit.length&&Math.abs(hit[0].point.y-h)<.05,'No matching floor at '+[level,a,b,h])
    assert.equal(ray.intersectObject(paving).length,0,'Second floor in the street mesh at '+[level,a,b])
  }
  if(level===2){
    const x=-4543.61,z=-16097.75
    drawPaving(paving,ordinary,data.tile(x,z),level,u)
    ray.ray.origin.set(x,data.land(x,z)+.32,z)
    assert.ok(ray.intersectObject(paving).length,'Expected the ordinary path when no park owns it')
  }
  for(const root of [ground,paving])for(const child of root.children)child.geometry.dispose()
}
