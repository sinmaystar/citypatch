import {carriageways} from './support/xian-carriageways.mjs'
import {overheadChecks} from './support/xian-overhead.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawBlocks} from '../cities/xian/blocks/view.js'
import {contains} from '../src/engine/survey/data.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import clearance from '../cities/xian/geo/clearance.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const {data,reserved}=layoutSurface(bytes,survey)

// A car can pass along either lane and the same two rows of shops remain
// solid to a walker. On the terrace the roof covers the lane but not the well.
const house=data.buildings[72639]
const y=data.base(house)
assert.ok(house.arcade?.length===2)
assert.ok(!contains(house,-794,-89))
for(let z=-135;z< -47;z+=.5){
  const x=-793.875-(z+60)*.009
  const h=data.surface(x,z,y+1.1)
  for(const u of [-1.53,0,1.53]){
    assert.equal(data.push({x:x+u,z},h,1.04,3.31,.22),false,'Blocked underpass at '+z)
  }
  assert.ok(data.soffit(x,z,h)==null||data.soffit(x,z,h)>h+3.65)
}
assert.ok(data.inside(-800,-64))
assert.ok(data.inside(-788,-122))
assert.equal(data.inside(-802,-96),null)
assert.equal(data.soffit(-794,-96,y),undefined)
assert.equal(data.ground(-794,-62),y+house.h)
assert.ok(data.ground(-794,-93)<y+.5)
for(const level of [0,1,2]){
  const root=new Group()
  drawBlocks(root,data,{buildings:[house]},level,{compact:{value:false}})
  const ray=(x,h,z,u,v,w)=>new Raycaster(new Vector3(x,h,z),new Vector3(u,v,w),0,82).intersectObject(root)
  assert.equal(ray(-794,y+1.6,-52,0,0,-1).length,0)
  assert.equal(ray(-794,y+35,-91,0,-1,0).length,0)
  assert.ok(ray(-794,y+1.6,-66,1,0,0)[0]?.distance<4.63)
  assert.ok(Math.abs(ray(-794,y+1.6,-66,0,1,0)[0]?.point.y-data.soffit(-794,-66,y))<.008)
}

for(const [i,kind] of clearance.slice(1)){
  const f=data.buildings[i]
  if(reserved(f))continue
  if(kind==='clear')assert.ok(!f.name&&!(f.flags&4))
}
for(const [x,z] of [[-6440,2652],[-6330,2732.625],[-5890,4571.5],[-5735,4573.25],
  [1444,5584.375],[1572,5672.25]]){
  const road=data.road(x,z,4)
  assert.ok(road&&road.d<.77,'Lost alley at '+x)
  assert.equal(data.push({x,z},road.y,1.08,3.1,.27),false,'Obstructed lane at '+x)
}
// A negative buffer on a fixed precision lattice used to drop this hall
// wholesale, even though only a narrow margin at the side required a trim.
const hall=data.buildings[118625]
assert.ok(data.inside(hall.x,hall.z))
carriageways(data)
overheadChecks(data,reserved)
console.log('Two street portals, an open roof well, housing rows and Tanhua Road')
