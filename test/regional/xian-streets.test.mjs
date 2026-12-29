import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {layoutSurface} from '../../cities/xian/layout.js'
import {findArrival} from '../../src/engine/survey/find.js'
import {standingHeight} from '../../src/engine/arrivals.js'

const read=file=>readFileSync('cities/xian/'+file)
const map=JSON.parse(read('map.json'))
const layout=layoutSurface(gunzipSync(read('survey.bin.gz')),JSON.parse(read('survey.json')))
const space=layout.createSpace(map)
const {data}=layout
const {x,z}=data.project(108.94234,34.26101)
assert(Math.hypot(x+60.625,z+1.3125)<1)
assert(data.land(x,z)>390&&data.land(x,z)<430)
for(const point of [map.spawn,...map.stops]){
  const p={...point,y:standingHeight(space,point)}
  assert(Number.isFinite(p.y))
  assert(!space.move(p,0,0,.36,1.79,.18),'Blocked landing at '+point.name)
}
for(const [x,z] of [[-70,232],[-67,643],[-113,2]]){
  const p={x,z,y:space.height(x,z)}
  assert(!space.move(p,0,.1,.34,1.8,.18),'Blocked street at '+[x,z])
}
for(const name of ['西安钟楼','西安鼓楼','大雁塔','小雁塔','永宁门']){
  const [x,z]=data.dest[name]
  const p=findArrival(space,name,x,z)
  assert(p&&Math.hypot(p.x-x,p.z-z)<=145,'Unreachable search result '+name)
  const landing={...p,y:standingHeight(space,p)}
  assert(!space.move(landing,0,0,.34,1.8,.19),'Arrival changed floors at '+name)
  assert(Math.abs(landing.y-p.y)<.3,'Map search lost its checked landing height')
}

// Reject the original four-metre terrain steps on both carriageways.
for(const x of [-68,-57]){
  let y=data.land(x,80)
  for(let z=81;z<=690;z++){
    const next=data.land(x,z)
    assert(Math.abs(next-y)<.065,'Unrideable South Street grade at '+[x,z])
    y=next
  }
}

const deck=map.stops.find(v=>v.id==='wall')
assert.ok(standingHeight(space,deck)>data.land(deck.x,deck.z)+10)
const gateWays=data.ways.filter(f=>f.gate)
assert.equal(gateWays.length,38)
for(const way of gateWays){
  assert(!(way.flags&2))
  assert(data.lines.get(Math.floor(way.x/64)+4096*Math.floor(way.z/64))?.includes(way))
}
