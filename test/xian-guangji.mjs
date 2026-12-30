import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {face,position} from '../cities/xian/heritage/layout.js'
import {closest,contains} from '../src/engine/survey/data.js'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {laneOffset} from '../plugins/road-transit/lanes.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import trades from '../cities/xian/quarter/trades.json' with {type:'json'}
import xuexi from '../cities/xian/quarter/xuexi.json' with {type:'json'}
import xiao from '../cities/xian/quarter/xiaopi/names.json' with {type:'json'}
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
function travel(points,r=.37,h=1.82,start=.42){
  const [[x,z]]=points,p={x,z,y:space.ground(x,z,data.land(x,z)+start)}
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
const platforms=[...data.quarter.tiles.values()]
const bikes=platforms.flatMap(t=>t.parked??[])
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
const stores=platforms.flatMap(t=>t.shops??[]).filter(s=>s.street===titles.street)
const named=[]
const normal=s=>s.replace('杮','柿').replace('西安莲湖','')
for(const [x,z,,name] of data.places){
  if(z> -145||z< -806||x< -812||x> -782)continue
  const shop=stores.find(s=>s.name===normal(name)&&Math.hypot(x-s.x,z-s.z)<9)
  assert.ok(shop,'Missing premises at '+[x,z,name])
  named.push(shop)
}
assert.ok(named.length>=9)

// The occupied strip must fit inside the building even at an oblique
// party wall. The same applies to the rear row of stools in wider bays.
for(const home of platforms.flatMap(t=>t.rows??[])){
  for(const s of home.stores.filter(s=>s.kitchen)){
    const f=face(s,0),{u,half}=s.counter
    for(const a of [u-half,u,u+half]){
      assert.ok(contains(home,...position(f,a,-1.78)),'Kitchen beyond plot at '+[s.x,s.z])
    }
    if(s.seats)assert.ok(contains(home,...position(f,-Math.sign(u)*s.w,-2.687)),'Tables beyond plot at '+[s.x,s.z])
  }
}

const serving=stores.filter(s=>s.counter)
for(const s of serving){
  const {u,d}=s.counter,f=face(s,0)
  const [x,z]=position(f,u,d+.611)
  assert.ok(!data.push({x,z},floor(x,z),.376,1.81,.177),'Blocked queue at '+s.name)
  const [a,b]=position(f,u,d-.121)
  assert.ok(data.push({x:a,z:b},floor(x,z),.189,1.74,.177),'Missing counter at '+s.name)
  if(s.kitchen){
    const [c,v]=position(f,u,d-1.264)
    const vendor=data.quarter.staff.find(p=>p.seed===s.seed)
    assert.ok(vendor&&Math.hypot(c-vendor.x,v-vendor.z)<.025,'Unstaffed hatch at '+s.name)
  }
}

// Walk the market approaches in both directions. A shopper stepping
// aside must still clear a passing rider, including a wet-weather queue.
const lanes=data.quarter.paths.filter(p=>p.street===titles.street&&p.from[1]< -134)
for(const route of lanes)travel([route.from,route.to],.405)
for(const rain of [0,.71]){
  const crowd=pedestrians(data,true)
  const member=a=>lanes.includes(a.route.deck)
  let serving=false,waiting=false,walking=false
  for(let i=0;i<74;i++){
    const x=i<40?-794:-797,z=i<40?-190:-441
    crowd.update(i*.147,{x,y:floor(x,z),z},13.47,rain)
    for(const a of data.life.walkers.filter(member)){
      assert.ok(!data.push({...a},a.y,a.r,1.85,.17),'Customer in a stall at '+[a.x,a.z])
      const way=sections.find(f=>f.top<a.z&&a.z<f.bottom)
      assert.ok(way&&!closest(way,a.x,a.z,(way.h/2+a.r+.243)**2),'Customer in traffic at '+[a.x,a.z])
      if(a.ordering)serving=true
      if(a.route.waiting!=null&&a.wait>i*.147)waiting=true
      if(a.speed>.11&&(!rain||a.umbrella))walking=true
    }
  }
  assert.ok(serving&&waiting&&walking,'Missing counter activity at rain '+rain)
}

// Keep Dapiyuan open in both directions. Its right-hand lane and
// the walking line both bend at the service alley opposite the mosque.
const dapi=data.ways.find(f=>f.type===18&&f.name===trades.streets.dapi)
const market=urban.way(data.ways.indexOf(dapi))
assert.ok(!market.oneWay&&market.lanes>=2)
for(const side of [-1,1]){
  const p=dapi.pts
  const along=d=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[2*i+1]+side*d])
  travel(along(laneOffset(market,0)),1.09,3.412)
  travel(along(market.width/2-.18),.415)
  travel(along(market.width/2+.796),.379)
}
const streetGate=[-719.143,-547.117],dapiHall=[-753.22,-532.93]
const prayerWalk=[[-719.143,-563.22],streetGate,[-719.143,-531.23],
  [-733.756,-531.23],[-740.75,-532.697],dapiHall,[-771.78,-532.622]]
travel(prayerWalk)
travel(prayerWalk.toReversed(),.37,1.82,.739)
travel([[-721.625,-563.375],[-724.75,-617.875]],.915)
const yardWays=data.ways.filter(f=>f.type===19&&f.left> -574&&f.right<-480&&f.top< -518&&f.bottom> -552)
assert.equal(yardWays.length,3)
for(const f of yardWays){
  const p=f.pts
  travel(Array.from({length:p.length/2},(_,i)=>[p[i*2],p[i*2+1]]),1.04,3.4)
}
const courtyards=data.quarter.paths.filter(p=>p.kind==='court'&&p.from[1]< -496&&p.from[1]> -584)
for(const p of courtyards)travel([p.from,p.to],.396)
const pitches=platforms.flatMap(t=>t.shops??[]).filter(s=>s.street===dapi.name)
// Seven named businesses. The dumpling shop is marked at the
// back of its plot and its sign stands on the lane-facing wall.
const premises=[]
for(const [x,z,kind,name] of data.places){
  if(x< -795||x> -422||z< -581||z> -546||kind==='place_of_worship')continue
  const shop=pitches.find(s=>s.name===name)
  if(!shop)continue
  assert.ok(Math.hypot(x-shop.x,z-shop.z)<12&&Math.abs(x-shop.x)<4,'Misplaced sign at '+[x,z,name])
  premises.push(shop)
}
assert.equal(premises.length,7)
named.push(...premises)
const walks=data.quarter.paths.filter(p=>p.street===dapi.name)
for(const p of walks)travel([p.from,p.to],.394)
for(const rain of [0,.72]){
  const crowd=pedestrians(data,true)
  let walking=false
  for(let i=0;i<66;i++){
    const x=i<29?-699:-472,z=-563
    crowd.update(i*.176,{x,y:floor(x,z),z},12.126,rain)
    for(const a of data.life.walkers.filter(a=>walks.includes(a.route.deck))){
      assert.ok(!data.push({...a},a.y,a.r,1.85,.17),'Shopper in a stall at '+[a.x,a.z])
      assert.ok(!closest(dapi,a.x,a.z,(dapi.h/2+a.r+.234)**2),'Shopper in traffic at '+[a.x,a.z])
      if(a.speed>.11&&(!rain||a.umbrella))walking=true
    }
  }
  assert.ok(walking,'Missing shoppers at rain '+rain)
}

// A vehicle following the original dog-legs needs space to turn at
// the shared nodes. Connect consecutive perpendicular offsets and
// run the actual body along both sides of each bend. The fitted
// carriageway here is 3.99 m wide on the integrated road survey.
const bends=data.ways.find(f=>f.type===18&&f.name===xuexi.street)
const doglegs=[-1175.25,-415.75,-1176.875,-390,-1182.25,-390.125,-1185.5,-386.5,
  -1192,-386.125,-1193.375,-367.125,-1191.5,-365.25,-1192.5,-350.375,-1201.625,-350.625,-1202.25,-304.75]
assert.deepEqual([...bends.pts.slice(0,doglegs.length)],doglegs)
function around(side,d,p){
  const route=[]
  for(let i=2;i<p.length;i+=2){
    const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1]
    const r=side*d/Math.hypot(dx,dz)
    route.push([p[i-2]-dz*r,p[i-1]+dx*r],[p[i]-dz*r,p[i+1]+dx*r])
  }
  return route
}
for(const side of [-1,1]){
  travel(around(side,3.99/4,doglegs),1.09,3.412)
  travel(around(side,3.99/2-.18,doglegs),.415,1.86)
  travel(around(side,2.22,doglegs),.38)
}
const sidePaths=data.quarter.paths.filter(s=>s.street===xuexi.street)
for(const path of sidePaths)travel([path.from,path.to],.375,1.86)
const cooks=platforms.flatMap(t=>t.shops??[]).filter(s=>s.street===xuexi.street&&s.kitchen)
const grill=cooks.find(s=>s.kind==='grill')
assert.ok(grill&&Math.hypot(grill.x+1170.3,grill.z+410.2)<1,'Grill by the Miaohou Street junction')
assert.deepEqual(cooks.map(s=>s.kind).sort(),['cake','grill','steam'])
named.push(...cooks)
const corners=platforms.flatMap(t=>t.rows??[]).flatMap(h=>h.stores).filter(s=>s.streetPlate)
assert.equal(corners.length,2)
for(const h of platforms.flatMap(t=>t.rows??[])){
  for(const s of h.stores.filter(s=>s.rail))assert.ok(s.y+s.rail.y<h.y+h.h,'Unattached drying rail at '+[s.x,s.z])
}

// The residential lane runs from North Guangji east to Maixian Street.
// In the fitted survey the 3.48 m carriageway has two walking strips.
const alley=data.ways.find(f=>f.type===18&&f.name===xiao.street)
const doorways=platforms.flatMap(t=>t.rows??[]).flatMap(h=>h.stores).filter(s=>s.street===xiao.street)
const streetPosts=doorways.filter(s=>s.number)
assert.deepEqual(streetPosts.map(s=>s.number).sort(),[87,93])
for(const side of [-1,1]){
  const p=alley.pts
  const path=d=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[2*i+1]+side*d])
  travel(path(.87),1.09,3.42)
  travel(path(1.56),.415)
  travel(path(2.536),.379)
}
// The service road skirts the outer wall on three sides. Check its
// own survey polyline, including the short dogleg around the east rooms.
for(const road of data.ways.filter(f=>f.type===19&&f.top< -677&&f.bottom> -711&&f.left> -700&&f.right< -490)){
  const p=road.pts
  travel(Array.from({length:p.length/2},(_,i)=>[p[i*2],p[2*i+1]]),.918)
}
const gate=[-530.938,-681.833],hall=[-604.482,-664.784]
const circuit=[[-530.938,-688.641],gate,[-530.938,-675.682],
  [-535.493,-675.672],[-535.534,-665.432],[-588.88,-664.783],[-601.228,-664.733],[-623.253,-664.493]]
travel(circuit)
travel(circuit.toReversed(),.37,1.82,.741)
const localPaths=data.quarter.paths.filter(p=>p.street===xiao.street||p.kind==='court'&&p.from[1]< -638)
for(const p of localPaths)travel([p.from,p.to],.379)
for(const rain of [0,.69]){
  const crowd=pedestrians(data,true)
  const seen=new Set()
  for(let i=0;i<71;i++){
    const x=i<30?-711:-533,z=i<30?-691:-677
    crowd.update(i*.165,{x,y:floor(x,z),z},12.32,rain)
    for(const a of data.life.walkers.filter(p=>localPaths.includes(p.route.deck))){
      assert.ok(!data.push({...a},a.y,a.r,1.82,.174),'Obstructed path at '+[a.x,a.z])
      assert.ok(!closest(alley,a.x,a.z,(1.74+a.r+.221)**2),'Jaywalking at '+[a.x,a.z])
      if(a.speed>.109)seen.add(a.route.deck.kind)
    }
  }
  assert.ok(seen.has('market')&&seen.has('court'),'Quiet lane or court at rain '+rain)
}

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
    const bike=bikes.find(s=>s.z< -79&&s.z> -113)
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
  if(level>=0){
    // A square-cut paving strip used to fold back on itself on the
    // inside of the first bend. A foot should find just one surface.
    const x=-1179.912,z=-393.077,y=floor(x,z)
    const down=new Raycaster(new Vector3(x,y+.116,z),new Vector3(0,-1,0),0,.286)
    const hits=down.intersectObject(street).filter(hit=>hit.object.geometry.attributes.joint)
    assert.equal(hits.length,1,'Folded pavement at '+[level,x,z])
    assert.ok(Math.abs(hits[0].point.y-y)<.022)
  }
  if(level===2)for(const s of corners){
    const [x,z]=position(face(s,0),s.streetPlate.x,1.586)
    const hit=ray(x,s.y+s.streetPlate.y+.11,z,Math.sin(s.angle),0,-Math.cos(s.angle),1.582)
    assert.equal(hit?.object.geometry.attributes.inlay?.getX(hit.face.a),guangji.dapi,'Missing turning sign at '+[x,z])
    assert.ok(hit.uv.y<-.887)
  }
  if(level===2)for(const shop of stores.filter(s=>s.post?.plate)){
    const {angle,post:{u,v}}=shop
    for(const side of [-1,1]){
      const [x,z]=position(face(shop,0),u+side*.828,v+.754)
      const marker=ray(x,shop.y+3.54,z,-side*Math.cos(angle),0,-side*Math.sin(angle),.795)
      assert.equal(marker?.object.geometry.attributes.inlay?.getX(marker.face.a),guangji.road,'Missing street sign at '+[x,z])
    }
  }
  if(level===2)for(const shop of named){
    const {h,lintel,angle}=shop
    const [x,z]=position(face(shop,0),0,.858)
    const hit=ray(x,shop.y+(h+lintel)/2,z,Math.sin(angle),0,-Math.cos(angle),.9)
    assert.ok(hit,'Missing plate for '+shop.name)
    const layer=hit.object.geometry.attributes.inlay?.getX(hit.face.a)
    const board=guangji.boards.get(shop.name)
    if(board){
      assert.equal(layer,board.layer,'Wrong plate at '+shop.name)
      assert.ok(hit.uv.y>board.uv[1]&&hit.uv.y<board.uv[3],'Wrong sign at '+shop.name)
    }else{
      // A plain food sign uses the heading of its menu sheet.
      assert.equal(trades.dishes[shop.title][0],shop.name)
      assert.equal(layer,shop.title+1)
      assert.ok(hit.uv.y>-.217&&hit.uv.y<0)
    }
  }
  // Look from the pavement past the daytime shutter into the mapped
  // nut shop and the dairy on Dapiyuan. Allow for the door mullions.
  if(level===2)for(const kind of ['dried','milk']){
    const s=pitches.find(s=>s.window===kind)
    const dir=new Vector3(Math.sin(s.angle),0,-Math.cos(s.angle))
    const visible=[0,.25,.5].some(u=>{
      const [x,z]=position(face(s,0),u*s.w,1.65)
      const hits=new Raycaster(new Vector3(x,s.y+1.167,z),dir,0,1.65).intersectObject(street)
      const hit=hits.find(h=>h.object.geometry.attributes.inlay?.getW(h.face.a)!==2)
      return hit?.object.geometry.attributes.inlay?.getX(hit.face.a)===guangji.goods
    })
    assert.ok(visible,'Missing stock at '+s.name)
  }
  if(level>=1)for(const shop of named.filter(s=>s.kitchen)){
    const {counter:{u,d},angle,y}=shop
    const [x,z]=position(face(shop,0),u,d+.414)
    const eye=new Vector3(x,y+1.62,z)
    // Ignore the shutter. Its shader hides it throughout the day.
    const sight=new Raycaster(eye,new Vector3(Math.sin(angle),0,-Math.cos(angle)),0,3.11)
    const wall=sight.intersectObject(street).find(h=>h.object.geometry.attributes.inlay?.getW(h.face.a)!==2)
    assert.ok(wall?.distance>1.89,'Sealed kitchen at '+[level,shop.name])
  }
  for(const [x,z] of [[-551.178,-546.493],[-551.08,-548.996],[-550.819,-515.312]]){
    assert.ok(Math.abs(roof(x,z)-data.ground(x,z))<.105,'Courtyard roof mismatch at '+[level,x,z])
  }
  const portal=floor(-527.166,-554.944)
  assert.ok(!ray(-527.166,portal+1.69,-560,0,0,1,25.76),'Sealed no. 38 at '+level)
  const dapiRaised=space.ground(...dapiHall,data.land(...dapiHall)+.796)
  const entrance=floor(...streetGate)
  assert.ok(!ray(-719.143,entrance+1.653,-557.489,0,0,1,26.72),'Sealed street entrance at '+level)
  assert.ok(!ray(-737.061,dapiRaised+1.567,-532.821,-1,0,0,34.897),'Closed Dapiyuan hall at '+level)
  for(const [x,z] of [streetGate,dapiHall,[-766.4,-532.877],[-778.181,-531.013]]){
    const top=roof(x,z),height=data.ground(x,z)
    // Coarser meshes omit the narrow ridge beams.
    assert.ok(Math.abs(top-height)<(level===2?.123:.248),'Dapiyuan roof at '+[level,x,z,top,height])
  }
  if(level===2){
    const gate=ray(-719.143,entrance+4.233,-556.841,0,0,1,6.461)
    const north=ray(-723.1,entrance+3.137,-576.683,-1,0,0,5.121)
    const sign=ray(-527.166,portal+4.38,-561.664,0,0,1,7.219)
    assert.equal(sign?.object.geometry.attributes.inlay?.getX(sign.face.a),guangji.dapi,'Missing compound number')
    for(const tag of [gate,north]){
      assert.equal(tag?.object.geometry.attributes.inlay?.getX(tag.face.a),guangji.dapi,'Missing mosque tablet')
    }
  }
  const gateFloor=floor(...gate)
  assert.ok(!ray(gate[0],gateFloor+1.62,-688.641,0,0,1,13.55),'Sealed north gate at '+level)
  const lintel=ray(gate[0],gateFloor+1.62,gate[1],0,1,0,5)
  assert.ok(lintel&&lintel.distance>1.47&&lintel.distance<1.92,'Gate overhead at '+level)
  const raised=space.ground(...hall,data.land(...hall)+.83)
  assert.ok(!ray(-589,raised+1.58,hall[1],-1,0,0,33.56),'Closed prayer hall at '+level)
  const deck=ray(hall[0],raised+.16,hall[1],0,-1,0,.38)
  assert.ok(deck&&Math.abs(deck.point.y-raised)<.034,'Hall floor mismatch at '+level)
  for(const [x,z] of [gate,hall,[-598.517,-665.41],[-619.364,-664.772]]){
    const top=roof(x,z)
    assert.ok(Math.abs(top-data.ground(x,z))<.193,'Hip roof mismatch at '+[level,x,z,top,data.ground(x,z)])
  }
  if(level===2){
    const plate=ray(gate[0],gateFloor+4.233,-688.571,0,0,1,4.75)
    assert.equal(plate?.object.geometry.attributes.inlay?.getX(plate.face.a),guangji.lane,'Missing mosque sign')
    for(const s of streetPosts){
      const [x,z]=position(face(s,0),-s.w+.369,.811)
      const tag=ray(x,s.y+2.123,z,Math.sin(s.angle),0,-Math.cos(s.angle),.723)
      assert.equal(tag?.object.geometry.attributes.inlay?.getX(tag.face.a),guangji.lane,'Street number '+s.number)
    }
  }
  const peak=roof(-794,-65),eave=roof(-794,-55.52)
  assert.ok(peak-eave>1,'Flat roof over the south passage at level '+level)
  for(const z of [-57.2,-62,-68,-77.4,-120]){
    assert.ok(Math.abs(roof(-794,z)-data.ground(-794,z))<.06,'Roof and collision disagree at '+[level,z])
  }
}
console.log('North Guangji Street, Dapiyuan, Xiaopiyuan, Xiaoxuexi, the two gateways, covered passages, shoppers, scooters and roofs')
