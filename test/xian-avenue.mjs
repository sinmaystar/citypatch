import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawAvenue} from '../cities/xian/avenue/view.js'
import {layer} from '../cities/xian/layers/urban-roads.js'
import {busRoute,sample} from '../plugins/road-transit/lanes.js'
import {contains,closest} from '../src/engine/survey/data.js'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import transit from '../cities/xian/plugins/road-transit.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const surface=layoutSurface(bytes,survey)
const {data}=surface
const space=surface.createSpace(map)
const roads=layer({data})

// Route 611 moves between the main carriageways and the frontage roads.
// A pole can clear both straight lanes but clip the body during the turn.
for(const line of transit.config.lines.filter(line=>line.number==='611')){
  const {path,stops}=busRoute(roads,line,transit.sites)
  const end=path.at(-1).s
  assert.equal(stops.length,6)
  let i=0
  for(let s=0;s<end;s+=.25){
    const p=sample(path,s,i)
    i=p.i
    const a=sample(path,Math.max(0,s-3.7),i),b=sample(path,Math.min(s+3.7,end),i)
    const u=b.x-a.x,v=b.z-a.z,length=Math.hypot(u,v),y=data.land(p.x,p.z)
    for(let d=-4.5;d<=4.5;d+=1.5){
      const x=p.x+d*u/length,z=p.z+d*v/length
      assert.ok(!data.push({x,z},y,1.35,3.43,.18),'Bus blocked '+line.id+' at '+[x,z])
    }
  }
}

function walk(...points){
  const [[x,z]]=points
  const p={x,z,y:space.height(x,z,data.land(x,z)+.25)}
  for(const [a,b] of points){
    const steps=Math.max(1,Math.ceil(Math.hypot(a-p.x,b-p.z)/.133))
    const dx=(a-p.x)/steps,dz=(b-p.z)/steps
    for(let i=0;i<steps;i++){
      assert.ok(!space.move(p,dx,dz,.38,1.8,.18),'Blocked at '+JSON.stringify(p))
      const y=space.ground(p.x,p.z,p.y+.18)
      assert.ok(Math.abs(y-p.y)<=.18,'Drop at '+JSON.stringify(p))
      p.y=y
    }
    assert.ok(Math.hypot(p.x-a,p.z-b)<.001)
  }
}

// Both covered stair exits, the named arrival, the two long pavements,
// and the marked crossings immediately north and south of the hotel.
const stop=map.stops.find(s=>s.id==='south-street')
walk([-84.625,100.72],[stop.x,stop.z],[-84,141],[-84,685])
walk([-38.25,100.52],[-41,104.43],[-41,685])
for(const z of [224,364.5,431.5]){
  assert.ok(data.crossings.at(-62,z))
  walk([-84,z],[-41,z])
}
const buses=transit.sites.filter(p=>Math.abs(p.x+62)<24&&p.z>100&&p.z<690)
assert.equal(buses.length,4)
for(const {x,y,z} of buses){
  assert.ok(Math.abs(y-space.height(x,z))<.18)
  walk([x,z],[x< -62?-84:-41,z])
}
// Continue around Yongningmen and past both shopping centres. Each metro
// landing has space for the player to take several steps away from the stairs.
const exits=data.metro.gates.filter(g=>g.name==='永宁门')
assert.equal(exits.length,6)
for(const {x,z,yaw} of exits)walk([x,z],[x-2.25*Math.sin(yaw),z+2.25*Math.cos(yaw)])
walk([-197,1110],[-197,1221])
walk([42,1125],[42,1220])
walk([-183,1237],[-109,1237],[-109,1367])
walk([-22,1339],[-22,1246],[108,1246])
for(const id of ['yongning-south','yongning-north']){
  const {x,z}=transit.sites.find(p=>p.id===id)
  walk([x,z],[x+(x< -62?-2:2),z])
}

const near=[],counts=[],uniforms={}
for(const level of [2,1,0,-1,-2]){
  let total=0
  for(const id of data.southShops.tiles.keys()){
    const root=new Group()
    drawAvenue(root,data,{id},level,uniforms)
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      const geometry=o.geometry
      geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(geometry.boundingSphere.radius))
      total+=geometry.index.count/3
      if(level===2)near.push(o)
    })
  }
  assert.ok(total>0)
  counts.push(total)
}
assert.ok(counts.at(-1)<counts[0]/4)

function cast(x,y,z,u,v,w,distance=110){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(u,v,w).normalize(),0,distance)
  return ray.intersectObjects(near,false)[0]
}
// Look back from the parking aisle at the short west return beside
// the Bell Tower Hotel. The middle rail and sill stand off the glazing.
const lot=[...data.southShops.tiles.values()].flat().find(s=>s.id==='exchange')
const length=Math.hypot(.125,9.375),c=-.125/length,s=9.375/length
const bay=-(length-.38)/4,low=lot.h/7+1.084
function westReturn(u,y){
  const x=-126.4375+c*u,z=164.3125+s*u
  const hit=cast(x-1.8*s,lot.y+y,z+1.8*c,s,0,-c,2)
  assert.ok(hit,'Missing wall on the hotel court')
  return 1.8-hit.distance
}
assert.ok(Math.abs(westReturn(bay+.52,low+.72)-.063)<.01)
const head=low+1.72
for(const d of [.42,.35])assert.ok(Math.abs(westReturn(bay+.52,head-d)-.063)<.01)
assert.ok(Math.abs(westReturn(bay+.52,head-.38)-.17)<.005,'Missing transom')
assert.ok(westReturn(bay+.52,low-.044)>.208)
assert.ok(westReturn(-bay,.44)>.105,'Missing service door')
assert.ok(westReturn(bay,1.91)>.29,'Missing street grille')

// At each shop the physical glazing and the visible frontage must agree.
// Survey rings still identify the businesses without a second generic wall.
for(const [name,x,z,dir] of [
  ['西安市百货大厦',-40,424,1],['中国工商银行',-98,414,-1],
  ['中大国际(南大街店)',-93,596,-1],['福康大厦',-87,469,-1],
  ['中邮证券',-36,493,1],['桔子酒店',-87,649,-1],
  ['西北水电博水商务大厦',-39,673,1],
  ['南门合生汇',42,1140,1],['西安君乐城堡酒店',-196,1183,-1],
  ['西安王府井百货(永宁门店)',-109,1318,-1],['西安SKP',-24,1321,1]
]){
  const f=data.buildings.find(b=>b.name===name&&b.left<75&&b.right> -205)
  assert.ok(f&&surface.reserved(f),name)
  assert.ok(!data.tile(f.x,f.z).buildings.includes(f))
  const y=data.land(x,z)+1.62
  const hit=cast(x,y,z,dir,0,0,12)
  assert.ok(hit,name)
  const visible=hit.point.x
  assert.ok(data.inside(visible+dir*.12,z),name+' lacks solid glass')
  assert.ok(!data.inside(visible-dir*.62,z),name+' blocks the pavement')
}

// A perfume bottle stands behind the glass on both lit shelves. At
// the cap the front recedes and the sightline to its side opens up.
for(const z of [426.397,432.716]){
  const eye=data.grade(-37.25,430.61)
  function depth(h,dz){
    const ray=new Raycaster(new Vector3(-39,eye+h,z+dz),new Vector3(1,0,0),0,3)
    const [pane,object]=ray.intersectObjects(near,false)
    assert.ok(pane&&object)
    return object.distance-pane.distance
  }
  const body=depth(1.72,0),cap=depth(1.96,0)
  assert.ok(body>.06&&body<.17&&cap>body)
  assert.ok(depth(1.72,.09)<.17&&depth(1.96,.09)>.25)
}

// Every plant bank leaves a way around it on the deck. A person landing
// on the sloped roof should come to rest on the glass, including at the eaves.
let lightWells=0
for(const sites of data.southShops.tiles.values())for(const site of sites){
  for(const [kind,x,z,w,d,h] of site.equipment??[]){
    const base=site.y+site.h
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*w/2,v=z+j*d/2
      assert.ok(contains(site.f,u,v)&&!closest(site.f,u,v,1,true),site.id)
    }
    if(kind==='monitor')lightWells++
    for(const v of kind==='monitor'?[0,.37,-.43]:[0]){
      const pt=z+d*v
      const top=cast(x,base+8,pt,0,-1,0,10)
      const level=data.ground(x,pt)
      assert.ok(level>base+.46&&level<=base+h+.01,site.id)
      assert.ok(top&&Math.abs(top.point.y-level)<.20,site.id+' '+kind)
    }
  }
}
assert.ok(lightWells>=5)

// The west pavilion and the opposite store both stand clear of the
// tree canopy. A blank 15 m high box fails even if it retains a shop name.
for(const [x,z,min] of [[-98.04,238.55,32],[-23.24,407.83,30],[-111.64,466.92,28]]){
  const y=data.land(x,z)
  const hit=cast(x+.38,y+55,z,0,-1,0)
  assert.ok(hit&&hit.point.y>y+min)
  assert.ok(Math.abs(hit.point.y-data.ground(x+.38,z))<.89)
}
// Keep the southern edge of the square open between the two sets of
// metro steps. Road trees belong beyond the loop, not on the paving.
for(const p of data.plants.stand(data.tile(-63,1174))){
  if(p.origin==='avenue'&&p.x> -100&&p.x< -49&&p.z>1158&&p.z<1200){
    assert.fail('Road tree in the square at '+[p.x,p.z])
  }
}
// The view from the square separates the western slab from four shorter
// blocks above the shop. Between them the podium roof is exposed.
for(const [x,z,low,high] of [
  [-220,1149,42,50],[-245,1122,42,50],[-220,1212,42,50],
  [-224,1278,89,96],[-227,1335,89,96],
  [-317,1253,104,111],[-291,1258,104,111],
  [-118.425,1478.475,109,113],[-126,1477,80,86],[-158,1501,20,24],
  [-177,1260,37,43],[-127,1260,43,49],[-175,1337,39,49],[-130,1337,44,52],
  [-153,1299,21,26],[95,1274,72,87],[86,1360,72,87],[8,1305,26,33]
]){
  const y=data.land(x,z)
  const hit=cast(x,y+122,z,0,-1,0,125)
  assert.ok(hit&&hit.point.y>y+low&&hit.point.y<y+high,[x,z,hit?.point.y-y])
  assert.ok(Math.abs(hit.point.y-data.ground(x,z))<1.6)
}
const deck=new Vector3(-61,433.1,7.6)
const gate=new Vector3(-62,436,837)
assert.ok(!new Raycaster(deck,gate.clone().sub(deck).normalize(),0,825).intersectObjects(near,false).length)
console.log('Both pavements, marked crossings, bus and metro landings, glass, rooflines and gate view clear.')
console.log('South Avenue triangles by detail',counts)
