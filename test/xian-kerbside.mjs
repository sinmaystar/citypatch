import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {platforms,location} from '../cities/xian/kerbside/layout.js'
import {drawPlatforms} from '../cities/xian/kerbside/view.js'
import {clearOfRoads} from '../cities/xian/streets/verge.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/plugins/road-transit.json' with {type:'json'}
import manifest from '../cities/xian/geo/infill.json' with {type:'json'}
import regional from '../cities/xian/geo/region.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const {data}=layoutSurface(bytes,survey)
const stops=platforms(data)
const seen=new Set()
const {poles,boards,covered}=manifest.stations
assert.equal(stops.length,regional.districts.platforms)
const count=[0,0,0],reps=[null,null,null]
const issues=[]
for(const [id,group] of data.kerbside.tiles){
  for(const p of group){
    assert(!seen.has(p.index))
    seen.add(p.index)
    assert.equal(data.tile(p.x,p.z).id,id)
    count[p.kind]++
    reps[p.kind]??=p
    assert(Math.hypot(p.mx-p.x,p.mz-p.z)<17.01)
    assert.equal(p.name,stops[p.index][2])
    assert.equal(p.lines,stops[p.index][4])
    if(p.shelter<0)assert.notEqual(p.kind,2)
    assert.ok(!plan.sites.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<23.99))
    assert.ok(clearOfRoads(data,p.x,p.z,.5))
    assert(!data.crossings.at(p.x,p.z,.5,.8))
    if(p.kind===2){
      const [x,z]=location(p,0,-.751)
      const lid=data.soffit(x,z,p.y)
      assert(Math.abs(lid-p.y-2.54)<.002)
      assert.ok(!data.inside(x,z))
      const [a,b]=location(p,.55,.15)
      assert(data.inside(a,b))
    }
    for(const v of p.kind===2?[-1.82,-1.02]:[-.81]){
      const [x,z]=location(p,0,v)
      const pos={x,z}
      if(data.push(pos,data.land(x,z),.37,1.8,.18))issues.push([p.index,p.name,x,z])
    }
  }
}
console.log({count,blocked:issues.length,examples:issues.slice(0,3)})
assert.deepEqual(count,[poles,boards,covered])
assert.equal(issues.length,0)

// At a distance the printed panels are gone but the ceiling, seat and
// sign silhouette must still be on the same side of the road as collision.
for(const p of reps){
  const tile=data.tile(p.x,p.z)
  const group=new Group()
  drawPlatforms(group,data,tile,0,{sgNight:{value:0}})
  group.updateMatrixWorld()
  assert.ok(group.children.length<=2)
  const [x,z]=location(p,0,-1.6)
  const point=new Vector3(x,p.y+(p.kind===0?2.2:1.51),z)
  const ray=new Raycaster(point,new Vector3(p.s,0,-p.c),0,2.3)
  const hits=ray.intersectObjects(group.children)
  assert(hits.length>0)
  assert(Math.abs(hits[0].distance-(p.kind===2?2.02:1.523))<.04)
  for(const o of group.children)o.geometry.dispose()
}
