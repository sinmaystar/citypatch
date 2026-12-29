import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawAvenue} from '../cities/xian/avenue/view.js'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import transit from '../cities/xian/plugins/road-transit.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const surface=layoutSurface(bytes,survey)
const {data}=surface
const space=surface.createSpace(map)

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
const exits=data.metro.gates.filter(g=>g.z>1100&&g.z<1200&&Math.abs(g.x+62)<100)
assert.ok(exits.length>=4)
for(const {x,z} of exits)walk([x,z])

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
// At each shop the physical glazing and the visible frontage must agree.
// Survey rings still identify the businesses without a second generic wall.
for(const [name,x,z,dir] of [
  ['西安市百货大厦',-40,424,1],['中国工商银行',-98,414,-1],
  ['中大国际(南大街店)',-93,596,-1],['福康大厦',-87,469,-1],
  ['中邮证券',-36,493,1],['桔子酒店',-87,649,-1],
  ['西北水电博水商务大厦',-39,673,1]
]){
  const f=data.buildings.find(b=>b.name===name&&b.left<30&&b.right> -175)
  assert.ok(f&&surface.reserved(f),name)
  assert.ok(!data.tile(f.x,f.z).buildings.includes(f))
  const y=data.land(x,z)+1.62
  const hit=cast(x,y,z,dir,0,0,12)
  assert.ok(hit,name)
  const visible=hit.point.x
  assert.ok(data.inside(visible+dir*.12,z),name+' lacks solid glass')
  assert.ok(!data.inside(visible-dir*.62,z),name+' blocks the pavement')
}

// The west pavilion and the opposite store both stand clear of the
// tree canopy. A blank 15 m high box fails even if it retains a shop name.
for(const [x,z,min] of [[-98.04,238.55,32],[-23.24,407.83,30],[-111.64,466.92,28]]){
  const y=data.land(x,z)
  const hit=cast(x+.38,y+55,z,0,-1,0)
  assert.ok(hit&&hit.point.y>y+min)
  assert.ok(Math.abs(hit.point.y-data.ground(x+.38,z))<.89)
}
const deck=new Vector3(-61,433.1,7.6)
const gate=new Vector3(-62,436,837)
assert.ok(!new Raycaster(deck,gate.clone().sub(deck).normalize(),0,825).intersectObjects(near,false).length)
console.log('Both pavements, marked crossings, bus and metro landings, glass, rooflines and gate view clear.')
console.log('South Avenue triangles by detail',counts)
