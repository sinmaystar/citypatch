import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {pedestrians} from '../cities/xian/life/flow.js'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {laneOffset} from '../plugins/road-transit/lanes.js'
import {closest} from '../src/engine/survey/data.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawQuarter} from '../cities/xian/quarter/view.js'
import {face,position} from '../cities/xian/heritage/layout.js'
import trades from '../cities/xian/quarter/trades.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}

const world=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=world
const space=world.createSpace(map)
const height=(x,z)=>space.height(x,z,data.land(x,z)+.45)

function travel(points,r=.37,h=1.81){
  const [[x,z]]=points,p={x,z,y:height(x,z)}
  for(const [u,v] of points.slice(1)){
    const a=p.x,b=p.z
    const n=Math.ceil(Math.hypot(u-a,v-b)/.2)
    for(let i=1;i<=n;i++){
      const x=a+(u-a)*i/n,z=b+(v-b)*i/n
      assert.ok(!space.move(p,x-p.x,z-p.z,r,h,.18),'Obstruction at '+[x,z])
      const y=space.ground(p.x,p.z,p.y+.18)
      assert.ok(Math.abs(y-p.y)<=.18,'Uneven walk at '+[p.x,p.z])
      p.y=y
    }
    assert.ok(Math.hypot(p.x-u,p.z-v)<.01)
  }
}

// Follow both traffic lanes into the wider avenue. Turn down each
// surveyed side street as far as the end of the shop row.
const market=data.ways.find(f=>f.name==='大麦市街')
const road=layer({data}).way(data.ways.indexOf(market))
const lane=laneOffset(road,0),cycle=3.25
const route=[[-1391.625,-409],[-1388.5,-232.75],[-1389.125,-173.625],[-1392.875,-71]]
for(const sign of [-1,1]){
  const way=route.map(([x,z])=>[x+sign*lane,z])
  travel(sign<0?way:way.toReversed(),1.086,2.22)
  // Cycle near the kerb, past the edge of the closed and hooded cabs.
  const kerb=route.map(([x,z])=>[x+sign*cycle,z])
  travel(sign<0?kerb:kerb.toReversed(),.414,1.86)
}
// Pass behind the riders on both sides of the row. Two cargo cabs
// break up the pavement on the juice-stall side.
for(const [z,v,side] of [[-357,-301,-1],[-352,-316,1],[-302,-268,1],[-296,-265,-1]]){
  const point=t=>[route[0][0]+(t+409)*3.125/176.25+side*4.18,t]
  travel([point(z),point(v)])
}
travel([[-1391.8,-421],...route,[-1392.5,-38]])
travel([[-1418,-409],[-1391.625,-409],[-1361,-409.96]])
travel([[-1388.5,-232.75],[-1365,-232.69]])
travel([[-1389.125,-173.625],[-1363,-171.7]])
travel([[-1392.875,-71],[-1365,-70.91]])

// Check the approaches on both sides of the station. The western
// entrance opens towards the apartment balconies across the street.
const gates=data.metro.gates.filter(g=>g.x< -1390&&g.x> -1610&&Math.abs(g.z)<31)
assert.ok(gates.length>=4)
for(const {x,z,yaw} of gates){
  travel([[x,z],[x-2.05*Math.sin(yaw),z+2.05*Math.cos(yaw)]])
}
// The glazed enclosure must leave a pavement clear on both sides.
for(const z of [-27.39,-19.78])travel([[-1682,z],[-1705,z]])
assert.ok(data.push({x:-1693,z:-23.27},height(-1693,-23.27),.3,1.73,.18),'Missing stone enclosure')
travel([[-1647,21.5],[-1747,21.5]])
travel([[-1780,28],[-1924,28]])
travel([[-1773.875,10.5],[-1774,25.75],[-1771.125,74.25]])

// The divided road crosses the metro box. Drive on either side of
// the low rail and cross through its gap by the station.
travel([[-1643,-6.91],[-1711,-6.11],[-1738,-4.69]],1.086,2.22)
travel([[-1738,1.76],[-1643,.924]],1.086,2.22)
travel([[-1708,-23],[-1708,21.5]])
travel([[-1690,12],[-1631,12]])
travel([[-1724,-5.18],[-1720,-4.76]])

const scene=new Group(),u={}
for(const [id,sites] of data.quarter.tiles){
  if(sites.west||sites.carriageway)drawQuarter(scene,data,{id},2,u)
}
scene.updateMatrixWorld()
const lidY=height(-1676.5,-24.257)
const cover=new Raycaster(new Vector3(-1676.5,lidY+.28,-24.257),new Vector3(0,-1,0),0,.3)
const step=cover.intersectObjects(scene.children)[0]?.point.y-lidY
assert.ok(step>0&&step<.016,'Inspection cover does not sit flush to pavement')
const median=-3.46
const across=new Raycaster(new Vector3(-1682,height(-1682,median)+.838,-7),
  new Vector3(0,0,1),0,5)
const rail=across.intersectObjects(scene.children)[0]?.point
assert.ok(rail&&Math.abs(rail.z-median)<.42,'Missing median railing')
assert.ok(data.push({x:rail.x,z:rail.z},rail.y-.82,.24,1.65,.18),'Railing has no collision')
const opaque=scene.children.filter(m=>m.isMesh&&!m.material.transparent)
const stores=[...data.quarter.tiles.values()].flatMap(t=>t.shops??[])
const stall=stores.find(s=>Math.hypot(s.x+1382.9,s.z+311.8)<.64)
assert.ok(stall?.counter,'Missing fruit stand')
const f=face(stall,0)
const {u:center,d}=stall.counter
const [x,z]=position(f,center,d)
assert.ok(data.push({x,z},height(x,z),.21,1.81,.18),'Counter has no collision')
const ray=new Raycaster(new Vector3(x,stall.y+1.248,z),new Vector3(0,-1,0),0,.43)
assert.ok(Math.abs(ray.intersectObjects(opaque)[0]?.point.y-stall.y-.99)<.05,'Missing steel counter')
// Read the price card, not the full-width banner on the counter front.
const [cardX,cardZ]=position(f,center+.743*stall.counter.half,d+.23)
const menu=new Raycaster(new Vector3(cardX,stall.y+1.15,cardZ),
  new Vector3(f.s,0,-f.c),0,.3)
const card=menu.intersectObjects(scene.children)[0]
assert.ok(card,'Missing menu')
const plate=card.object.geometry.attributes.inlay.getX(card.face.a)
assert.equal(trades.dishes[plate-1]?.[0],stall.name,'Menu advertises another stall')
const [a,b]=position(f,0,1.13)
const top=data.soffit(a,b,stall.y)
assert.ok(top-stall.y>1.97&&top-stall.y<2.61,'Lost awning clearance')
const [sx,sz]=position(f,0,.857)
const sign=new Raycaster(new Vector3(sx,stall.y+(stall.lintel+stall.h)*.5,sz),
  new Vector3(f.s,0,-f.c),0,2.28)
assert.ok(Math.abs(sign.intersectObjects(opaque)[0]?.distance-.456)<.04,'Missing sloped fascia')
// Look out from the counter at the overlapping blind. Its folded
// hem extends ahead of the painted strip along the head of the kiosk.
const [hx,hz]=position(f,.165,d+.171)
const hem=new Raycaster(new Vector3(hx,stall.y+stall.lintel-.167,hz),
  new Vector3(f.s,0,-f.c),0,.103)
assert.ok(hem.intersectObjects(scene.children).length,'Missing canvas hem')
// The blind descends from above the sign, with a steep enough drop
// to shade the counter without obstructing the menu from the road.
function canopyAt(v){
  const [x,z]=position(f,0,v)
  const ray=new Raycaster(new Vector3(x,stall.y+4.8,z),new Vector3(0,-1,0),0,2)
  return ray.intersectObjects(opaque)[0]?.point.y
}
const ridge=canopyAt(.691),valance=canopyAt(d-.04)
assert.ok(ridge>stall.y+stall.h&&ridge-valance>.75,'Flat or obstructed juice stand awning')
// The utility pole still fits behind the cake stall. It rises above
// the awning and carries the low lamp across the queue.
const pole=front(-309.53,4.88)
assert.ok(pole&&pole.x< -1383.8,'Missing pole behind the cake counter')
// The ceramic bay advances over the shopfront. The neighbouring stair
// door is still recessed to the line of the old parcel.
function front(z,h=4.21){
  const y=height(-1386,z)+h
  const ray=new Raycaster(new Vector3(-1386,y,z),new Vector3(1,0,0),0,4)
  return ray.intersectObjects(scene.children).find(hit=>!hit.object.material.transparent)?.point
}
const bay=front(-306),stairs=front(-303.75)
assert.ok(bay&&stairs&&stairs.x-bay.x>1.1,'Missing projecting apartment bay')
assert.ok(data.push({x:bay.x,z:bay.z},bay.y,.21,1.81,.18),'Bay has no collision')
// A single casement projects from the brick end above the bakery.
const sash=front(-301.44,5.04),gable=front(-301.44,7.92)
assert.ok(sash&&gable&&gable.x-sash.x>.185,'Missing open casement')
// The repair counter and the care shop each keep their work surface
// behind the pedestrian threshold. Approach the left side of both.
for(const [z,h] of [[-315.97,.845],[-306.04,1.155]]){
  const store=stores.find(s=>Math.abs(s.z-z)<.15&&s.x> -1385&&s.x< -1382)
  assert.ok(store,'Missing service shop')
  const f=face(store,0)
  const [x,b]=position(f,-.46,.65)
  const probe=new Raycaster(new Vector3(x,store.y+h,b),new Vector3(f.s,0,-f.c),0,.45)
  // Three's CPU raycaster sees the shutter even when the opening-hours
  // shader discards it. Trace the stock behind the door track.
  const surface=probe.intersectObjects(scene.children).find(hit=>
    hit.object.geometry.attributes.inlay.getW(hit.face.a)!==2)
  assert.ok(surface&&surface.distance>.315&&surface.distance<.38,'Service display outside threshold')
}
// Check a view through the front rain shield and the top of the load.
const delivery=[...data.quarter.tiles.values()].flatMap(t=>t.carts??[])
  .find(c=>Math.abs(c.z+313.94)<.15&&Math.abs(c.x+1386)<1)
assert.ok(delivery,'Missing delivery tricycle')
const trike=face(delivery,0)
const [vx,vz]=position(trike,1.47,.181)
const screen=new Raycaster(new Vector3(vx,delivery.y+1.33,vz),new Vector3(-trike.c,0,-trike.s),0,.52)
assert.ok(screen.intersectObjects(scene.children)[0]?.object.material.transparent,'Opaque rain shield')
const [bx,bz]=position(trike,-.246,.091)
const load=new Raycaster(new Vector3(bx,delivery.y+1.58,bz),new Vector3(0,-1,0),0,.56)
const lid=load.intersectObjects(scene.children)[0]?.point
assert.ok(lid&&lid.y>delivery.y+1.18,'Missing cartons')
assert.ok(data.push({x:bx,z:bz},lid.y-.073,.07,.21,.02),'Cartons have no collision')
const team=[]
const vendors=hour=>data.quarter.vendors(team,{x:-1389,z:-310,y:height(-1389,-310)},hour)
vendors(14)
assert.ok(team.length>0,'Empty counters')
team.length=0
vendors(1)
assert.equal(team.length,0,'Vendors after closing')
const paths=data.quarter.paths.filter(p=>p.street===market.name)
assert.ok(paths.some(p=>p.browse&&Math.min(Math.abs(p.from[1]-stall.z),Math.abs(p.to[1]-stall.z))<1),
  'No customer can walk between the juice and cake counters')
function offRoad(x,z,r){
  const edge=Math.max(lane+1.086,cycle+.414,2.992+.837)
  assert.ok(closest(market,x,z).d2>(edge+r)**2,'Customer entered traffic at '+[x,z])
}
for(const {from,to,waiting} of paths){
  if(waiting!=null){
    const x=(from[0]+to[0])/2,z=(from[1]+to[1])/2
    const nearby=stores.some(s=>{
      if(!s.counter||Math.cos(s.angle-waiting)<.85)return false
      const [u,v]=position(face(s,0),s.counter.u,s.counter.d)
      return Math.hypot(x-u,z-v)<4.5
    })
    assert.ok(nearby,'Queue faces away from the stalls at '+[x,z])
  }
  const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.25)
  for(let j=0;j<=n;j++){
    const x=from[0]+(to[0]-from[0])*j/n,z=from[1]+(to[1]-from[1])*j/n
    offRoad(x,z,.375)
  }
  travel([from,to])
}
for(const p of data.quarter.paths)if(p.street==='西大街')travel([p.from,p.to])

// Meet a customer at the narrow fruit stand and let walkers negotiate
// the opposite frontage. Umbrellas require a wider passing distance.
for(const rain of [0,.78]){
  const crowd=pedestrians(data,true)
  let active=false
  for(let i=0;i<160;i++){
    const z=-310.5-3.5*Math.cos(i*.04),x=-1385.24
    crowd.update(i*.125,{x,y:height(x,z),z},13.45,rain)
    for(const a of data.life.walkers){
      if(!paths.includes(a.route.deck))continue
      offRoad(a.x,a.z,a.r)
      if(a.speed>.1&&(!rain||a.umbrella))active=true
    }
  }
  assert.ok(active,'No moving shoppers')
}

// Stand in the northbound riding line beside the queue. A rider
// steering around the player still needs its full stopping radius.
const crowd=pedestrians(data,true)
const visitor={x:-1388.225,z:-310.75}
visitor.y=height(visitor.x,visitor.z)
const {walkers,riders}=data.life
const local=a=>paths.includes(a.route.deck)
const near=a=>local(a)&&Math.abs(a.z-visitor.z)<30
let passed=false
for(let i=0;i<=160;i++){
  const t=i*.125
  crowd.update(t,visitor,13.45)
  const customers=walkers.filter(near)
  if(i===24){
    const pair=walkers.find(a=>local(a)&&a.partner&&walkers.some(b=>b.seed===a.partner))
    assert.ok(pair,'No companions on the wider forecourts')
    const waiting=customers.filter(a=>a.route.waiting!=null&&a.wait>t)
    assert.ok(waiting.length>=3&&waiting.some(a=>Math.abs(a.z-stall.z)<4),'No queue near the juice stall')
    assert.ok(waiting.every(a=>Math.cos(a.yaw-a.route.waiting)>.87),'Customers face away from the counter')
  }
  for(const rider of riders){
    if(Math.abs(rider.z-visitor.z)>7)continue
    for(const a of customers){
      const gap=Math.hypot(a.x-rider.x,a.z-rider.z)-a.r-rider.r
      assert.ok(gap>=0,'Rider and waiting customer overlap at '+[a.x,a.z])
      if(gap<.5)passed=true
    }
  }
}
assert.ok(passed,'No close pass by the queue')
crowd.update(20.125,visitor,1)
assert.ok(!walkers.some(local),'Customers still waiting after closing')

// A recessed stairwell interrupts the upper range above a continuous
// retail gallery. Trace the front walls at both heights from West Street.
function setback(x,above){
  const y=height(x,16)+above
  const ray=new Raycaster(new Vector3(x,y,16),new Vector3(0,0,1),0,40)
  return ray.intersectObjects(opaque)[0]?.point.z
}
const shop=setback(-1702,2),recess=setback(-1702,24),balcony=setback(-1713,24)
assert.ok(shop>=24&&shop<=27&&recess-balcony>7&&balcony-shop>6,'Missing balcony recess')
console.log('West Street station approaches, apartment elevations, market counters, both traffic lanes and side streets')
