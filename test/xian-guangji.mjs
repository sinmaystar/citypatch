import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {face,position} from '../cities/xian/heritage/layout.js'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {laneOffset} from '../plugins/road-transit/lanes.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import titles from '../cities/xian/quarter/guangji/inscriptions.json' with {type:'json'}
import {drawBlocks} from '../cities/xian/blocks/view.js'
import {guangji} from '../cities/xian/quarter/print.js'
import {drawQuarter} from '../cities/xian/quarter/view.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const world=layoutSurface(gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url))),survey)
const {data}=world,space=world.createSpace(map)
const tile=data.tile(-794,-96)
const floor=(x,z)=>space.height(x,z,data.land(x,z)+.42)
function travel(points,r=.37,h=1.82){
  const [[x,z]]=points,p={x,z,y:floor(x,z)}
  for(const [u,v] of points.slice(1)){
    const {x,z}=p
    const count=Math.ceil(Math.hypot(u-x,v-z)/.19)
    for(let i=1;i<=count;i++){
      const a=x+(u-x)*i/count,b=z+(v-z)*i/count
      assert.equal(space.move(p,a-p.x,b-p.z,r,h,.18),false,'Obstruction at '+[a,b])
      const next=space.ground(p.x,p.z,p.y+.18)
      assert.ok(Math.abs(next-p.y)<.18,'Step at '+[a,b])
      p.y=next
    }
  }
}

// The road bends at the north gate. Test the kerb-side rider, both
// traffic lanes and the narrower strip on foot inside each passage.
const route=[[-794.25,-29.25],[-794.25,-34.125],[-793.875,-55.375],
  [-793.875,-79],[-793.625,-113],[-793.25,-129.5],[-793.25,-134.875]]
for(const sign of [-1,1]){
  const shifted=d=>route.map(([x,z])=>[x+d*sign,z])
  travel(shifted(1.53),1.085,3.33)
  travel(shifted(2.93),.382,1.85)
  for(const [i,j] of [[2,4],[4,6]])travel(shifted(3.76).slice(i,j),.346)
}

// Continue through the two stone-paved sections up to Erfu Street.
// Probe the outside traffic lane, kerb rider and shop-side walk as
// independent bodies. The bottlenecks lie between the junctions.
const urban=layer({data})
const sections=data.ways.filter(f=>f.name===titles.street&&f.type===18&&f.pts[1]<-135)
assert.equal(sections.length,2)
for(const segment of sections){
  const road=urban.way(data.ways.indexOf(segment))
  const lane=laneOffset(road,0)
  const p=segment.pts
  for(const sign of [-1,1]){
    const along=d=>Array.from({length:p.length/2},(_,i)=>[p[i*2]+sign*d,p[i*2+1]])
    travel(along(lane),1.09,3.412)
    travel(along(segment.h/2-.18),.415,1.86)
    travel(along(segment.h/2+.796),.379)
  }
}
for(const side of [
  [[-794.5,-249],[-785.82,-249.37]],
  [[-795.75,-299.25],[-777,-298.32]],
  [[-813,-414.43],[-796.375,-413.875],[-774,-413.125]],
  [[-798.375,-563],[-775,-561.9]],
  [[-801.875,-693.375],[-783,-692.91]],
  [[-802,-740.75],[-787,-740.86]]
])travel(side)

// The survey's roast stall marker is on the customer side. Leave room to
// approach it from West Street and walk past the scooters and cart bays.
const visits=data.quarter.paths.filter(({from:[x,z]})=>x> -817&&x< -772&&z> -113&&z< -31)
for(const {from,to} of visits)travel([from,to],.425)
const [x,z]=data.places.find(([,,kind,name])=>kind==='restaurant'&&name===titles.boards.roast[0])
travel([[x,-30],[x,z]])
assert.ok(data.push({x,z:z-1.09},floor(x,z),.36,1.77,.17),'Kiosk counter')
const bikes=data.quarter.tiles.get(tile.id).parked
for(const bike of bikes){
  assert.ok(data.push({x:bike.x,z:bike.z},bike.y,.34,1.78,.17),'Walked into a parked scooter')
  for(const [i,u] of [-.526,.559].entries()){
    const [x,z]=position(face(bike,0),u,0)
    assert.ok(Math.abs(floor(x,z)-bike.y-bike.grade[i])<.01,'Tyre height at '+[x,z])
  }
}

// Watch the queue from the pavement and wait by the stalls in the
// court. Test both dry weather and the extra room taken by umbrellas.
for(const rain of [0,.78]){
  const crowd=pedestrians(data,true)
  const local=a=>visits.includes(a.route.deck)
  let customer=false,waiting=false,moving=false
  for(let i=0;i<140;i++){
    const t=i*.125
    const x=i<70?-783:-804,z=i<70?-34:-94
    crowd.update(t,{x,y:floor(x,z),z},13.45,rain)
    for(const a of data.life.walkers.filter(local)){
      const p={x:a.x,z:a.z}
      assert.ok(!data.push(p,a.y,a.r,1.86,.17),'Customer blocked at '+[a.x,a.z])
      assert.ok(Math.abs(a.x+793.875)>3.62+a.r,'Customer on the carriageway')
      if(a.speed>.1&&(!rain||a.umbrella))moving=true
      if(a.route.waiting!=null&&a.wait>t&&Math.cos(a.yaw-a.route.waiting)>.87)waiting=true
      if(a.route.deck.browse&&a.wait>t)customer=true
    }
  }
  assert.ok(customer&&moving&&waiting,'Market customers or queue missing at rain '+rain)
  crowd.update(17.5,{x,y:floor(x,z),z},1)
  assert.ok(!data.life.walkers.some(local),'Queue at the closed stall')
}

// Follow signs from the survey locations to the doors. The markers lie
// inside the buildings, and the shopfronts face the nearest pavement.
const stores=[...data.quarter.tiles.values()].flatMap(t=>t.shops??[]).filter(s=>s.street===titles.street)
const named=[]
const normal=s=>s.replace('杮','柿').replace('西安莲湖','')
for(const [x,z,,name] of data.places){
  if(z> -145||z< -806||x< -812||x> -782)continue
  const shop=stores.find(s=>s.name===normal(name)&&Math.hypot(x-s.x,z-s.z)<9)
  assert.ok(shop,'Missing premises at '+[x,z,name])
  named.push(shop)
}
assert.ok(named.length>=9)

const house=data.buildings[72639]
const origin=data.base(house)
// This tile also supplies the skyline when detailed blocks unload.
// The fallback prism for the original ring would seal both portals.
assert.ok(!tile.buildings.includes(house))
const front=floor(-782,-54)
assert.ok(data.push({x:-782,z:-54.87},front,.37,1.8,.18),'Missing shop threshold')
assert.equal(data.push({x:-782,z:-54.39},front,.37,1.8,.18),false)

for(const level of [-2,-1,0,1,2]){
  const street=new Group(),u={compact:{value:false}}
  drawQuarter(street,data,tile,level,u)
  if(level>=0)drawBlocks(street,data,tile,level,u)
  for(const [id,sites] of data.quarter.tiles){
    if(sites.rows&&id!==tile.id)drawQuarter(street,data,{id},level,u)
  }
  street.updateMatrixWorld()
  const ray=(x,y,z,dx,dy,dz,len)=>new Raycaster(new Vector3(x,y,z),
    new Vector3(dx,dy,dz),0,len).intersectObject(street)[0]
  const roof=(x,z)=>ray(x,origin+35,z,0,-1,0,36)?.point.y
  for(const z of [-55.39,-62,-78.99,-113.01,-120,-129.49]){
    const y=floor(-794,z)
    const ceiling=ray(-794,y+1.6,z,0,1,0,6)?.point.y
    assert.ok(Math.abs(ceiling-data.soffit(-794,z,y))<.02,'Missing overhead slab at '+[level,z])
    for(const dx of [-1,1]){
      const wall=ray(-794,y+1.61,z,dx,0,0,6)
      assert.ok(wall&&wall.distance>3.35,'Open side wall at '+[level,z,dx])
    }
  }
  for(const x of [-795.5,-794,-792.25]){
    assert.ok(!ray(x,origin+1.6,-48,0,0,-1,85),'Sealed road at '+[level,x])
    assert.equal(roof(x,-96),undefined,'Roof over the courtyard')
  }
  if(level>=0){
    for(const [x,z] of [[-803,-122],[-813.85,-96],[-776,-99]]){
      const top=data.ground(x,z)
      assert.ok(top>origin+house.h+.95,'Missing rooftop service block')
      assert.ok(Math.abs(roof(x,z)-top)<.1,'Walkable height of a rooftop service block at '+level)
    }
    const threshold=ray(-782,front+1.62,-53,0,0,-1,3)
    assert.ok(threshold&&threshold.distance>1.85&&threshold.distance<2.43,'Shop front at '+level)
  }
  if(level>=1){
    const bike=bikes.find(s=>s.z< -79)
    for(const u of [-.526,.559]){
      const [x,z]=position(face(bike,0),u,0)
      const ground=floor(x,z)
      const hit=ray(x,ground-.126,z,0,1,0,.25)
      assert.ok(hit&&Math.abs(hit.point.y-ground)<.01,'Floating tyre at '+[level,x,z])
    }
  }
  // At three places a shop wall used to reach into the moving
  // traffic lane. Test the whole visible width as tiles change detail.
  for(const [x,z] of [[-796.16,-371],[-797.11,-469],[-800.05,-591]]){
    const y=floor(x,z)
    for(const side of [-1,1]){
      const hit=ray(x,y+1.62,z,side,0,0,10)
      assert.ok(hit&&hit.distance>3.98,'Pinched kerb at '+[level,z,side])
    }
    if(level>=0){
      const top=ray(x,y+.25,z,0,-1,0,.37)?.point.y
      assert.ok(Math.abs(top-y)<.025,'Road surface mismatch at '+[level,z])
    }
  }
  if(level===2)for(const shop of named){
    const {h,lintel,angle}=shop
    const [x,z]=position(face(shop,0),0,.858)
    const hit=ray(x,shop.y+(h+lintel)/2,z,Math.sin(angle),0,-Math.cos(angle),.9)
    assert.ok(hit,'Missing plate for '+shop.name)
    const layer=hit.object.geometry.attributes.inlay?.getX(hit.face.a)
    const board=guangji.boards.get(shop.name)
    assert.equal(layer,board.layer,'Wrong plate at '+shop.name)
    assert.ok(hit.uv.y>board.uv[1]&&hit.uv.y<board.uv[3],'Wrong sign at '+shop.name)
  }
  const peak=roof(-794,-65),eave=roof(-794,-55.52)
  assert.ok(peak-eave>1,'Flat roof over the south passage at level '+level)
  for(const z of [-57.2,-62,-68,-77.4,-120]){
    assert.ok(Math.abs(roof(-794,z)-data.ground(-794,z))<.06,'Roof and collision disagree at '+[level,z])
  }
}
console.log('North Guangji Street lanes and signs, covered passages, open court, shoppers, scooters and roofs')
