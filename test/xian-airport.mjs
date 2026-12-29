import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {claimsAirport,point,floor,canopy} from '../cities/xian/airport/terminals.js'
import {frame} from '../cities/xian/airport/layout.js'
import {drawAirport} from '../cities/xian/airport/view.js'
import {claimsTransfer} from '../cities/xian/airport/transfer.js'
import {departures} from '../cities/xian/airport/departures.js'
import {standingHeight} from '../src/engine/arrivals.js'

const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),description)
const space=layout.createSpace(map)
const {data}=layout,{airport}=data
const {abs,hypot,ceil}=Math

function progress(start,target){
  const dx=target[0]-start.x,dz=target[1]-start.z
  const n=ceil(hypot(dx,dz)/.125)
  for(let i=0;i<n;i++){
    const stopped=space.move(start,dx/n,dz/n,.38,1.81,.23,'pedestrian')
    const y=space.ground(start.x,start.z,start.y+.23)
    const gap=data.soffit(start.x,start.z,y)
    if(stopped||abs(y-start.y)>.24||gap!=null&&gap<y+1.85){
      assert.fail('blocked '+[frame.along(start.x,start.z),frame.across(start.x,start.z),y,gap])
    }
    start.y=y
  }
  assert(hypot(start.x-target[0],start.z-target[1])<.014)
}

function walk(path){
  const [x,z]=path[0]
  const p={x,z,y:space.ground(x,z,floor+.32)}
  for(const target of path.slice(1))progress(p,target)
  assert(airport.indoors(p))
  for(const target of [...path].reverse().slice(1))progress(p,target)
  assert(abs(p.y-floor)<.21)
}

assert.equal(data.buildings.filter(claimsAirport).length,4)
assert.equal(data.buildings.filter(claimsTransfer).length,5)
assert.equal(airport.halls.length,2)
const landing=map.stops.find(p=>p.id==='terminal-five')
const arrival={x:landing.x,z:landing.z,y:standingHeight(space,landing)}
assert.ok(abs(arrival.y-floor)<.22,'T5 arrivals must start on the concourse level under the departures road')
progress(arrival,point(3930,1493))
assert.ok(airport.indoors(arrival))
const last=departures(1439),after=departures(0)
assert.equal(last[0].at,'00:10')
assert.equal(after[0].at,'00:20')
for(const key of ['flight','at','city','desk','gate'])assert.deepEqual(last[1][key],after[0][key])
assert.equal(departures(1)[0].status,'boarding')
assert.equal(departures(1)[2].status,'checkin')
for(const [code,ref,path] of [
  ['1401','B',[[1290,1554],[1280,1543],[1111,1543]]],
  ['1402','',[[4058,1493],[3930,1493]]]
]){
  const gate=data.metro.stops.get(code).find(p=>p.ref===ref)
  walk([[gate.x,gate.z],...path.map(p=>point(...p))])
}
for(const room of airport.halls){
  const {r,t,b,back,doors}=room
  const corridor=r-13.27
  walk([point(corridor,t+2),point(corridor,b-2)])
  for(const v of doors){
    walk([point(r+3.24,v),point(back+1.4,v)])
    assert(!data.push(Object.fromEntries(['x','z'].map((k,i)=>[k,point(corridor,v)[i]])),floor,.4,1.84,.19))
  }
  for(const {x,z} of [...room.seats,...room.islands,...room.columns,...room.bollards]){
    assert(data.inside(...point(x,z)))
  }
}
for(const gate of airport.docks){
  assert(data.inside(...gate.at(gate.stop-2.05,0)))
  assert(data.inside(...gate.at(9,5.59)))
}
assert(airport.docks.some(d=>d.jet))
console.log('Boarding bridges',airport.docks.length,'airliners',airport.docks.filter(d=>d.jet).length)

for(const level of [-2,-1,0,1,2]){
  const root=new Group(),u={}
  let triangles=0
  for(const id of airport.tiles.keys()){
    const tile=new Group()
    drawAirport(tile,data,{id},level,u)
    if(tile.children.length)root.add(...tile.children)
  }
  for(const m of root.children){
    const g=m.geometry
    triangles+=g.index.count/3
    for(const key of ['position','normal','coat','uv'])assert(g.attributes[key].array.every(Number.isFinite))
  }
  console.log('Passenger terminals and stands · level',level,'triangles',triangles)
  if(level<1)continue
  root.updateMatrixWorld()
  for(const h of airport.halls){
    const ray=new Raycaster()
    const [x,z]=point(h.r-12.7,h.doors[1])
    ray.ray.origin.copy(new Vector3(x,floor+1.64,z))
    ray.ray.direction.set(0,-1,0)
    assert(abs(ray.intersectObject(root)[0].point.y-floor)<.004)
    ray.ray.direction.y=1
    const roof=ray.intersectObject(root).at(-1).point.y
    assert(abs(roof-floor-canopy(h,h.r-12.7,h.doors[1]))<.35)
  }
}
console.log('Walk both ways through ten terminal entries, two passenger halls and their metro approaches')
