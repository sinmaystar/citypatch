import assert from 'node:assert/strict'
import * as T from 'three'
import {Survey,index} from '../../src/engine/survey/data.js'
import {kerbHeight} from '../../src/engine/survey/kerbs.js'
import {drawPaving} from '../../cities/xian/streets/paving.js'
import {junctions,spans} from '../../cities/xian/streets/junctions.js'
import {crossingPlan} from '../../cities/xian/streets/landings.js'
import {entrances} from '../../cities/xian/streets/verge.js'

const data=Object.create(Survey.prototype)
Object.assign(data,{lines:new Map(),ways:[],points:[],land:()=>400,water:()=>0})
function street(pts,h,flags=4,type=17){
  const xs=[],zs=[]
  for(let i=0;i<pts.length;i+=2){xs.push(pts[i]);zs.push(pts[i+1])}
  const f={type,pts,h,bot:0,x:xs[0],z:zs[0],flags,left:Math.min(...xs),right:Math.max(...xs),
    top:Math.min(...zs),bottom:Math.max(...zs)}
  index(data.lines,f,h/2+.4)
  data.ways.push(f)
  return f
}

const avenue=street([-68.5,90,-68.25,153,-66.375,227.875],7.5)
street([-76.5,90,-76.375,153.25,-76.375,195.125],6.4,4,18)
street([-68.25,153,-76.375,153.25,-152.75,150.5],4.5,0,19)
street([-168,126,-61,126],7.5,5)
const bend=street([108,20,246,120,261,151,274,185,306,207,388,259,495,290],8)
street([100,457,364,470],4,0,22)
data.junctions=junctions(data)
data.openKerb=data.junctions.open

const root=new T.Group(),u={}
let length=0
for(let i=-1;i<2;i++)for(let j=0;j<2;j++){
  const tile={x:i*256,z:j*256}
  spans(tile,bend,({step,first,last})=>{length+=step*(last-first)})
  drawPaving(root,data,tile,2,u)
}
const p=bend.pts
let distance=0
for(let k=2;k<p.length;k+=2)distance+=Math.hypot(p[k]-p[k-2],p[k+1]-p[k-1])
assert(Math.abs(distance-length)<1e-6,'Way split twice or lost at a streaming seam')
const edge=(x,z)=>kerbHeight(data,x,z,401,data.surface(x,z))
root.updateMatrixWorld()
function top(x,z){
  const ray=new T.Raycaster(new T.Vector3(x,401,z),new T.Vector3(0,-1,0))
  return ray.intersectObjects(root.children)[0]?.point.y
}
for(const x of [-79.71,-73.07,-72.16]){
  for(const z of [151,153.25,154]){
    assert(edge(x,z)<400.08,'Feeder crossing collides with the kerb')
    assert(top(x,z)<400.08,'Kerb still crosses the feeder')
  }
  assert(edge(x,136)>400.14)
  assert(top(x,136)>400.14)
}
assert(edge(-64.38,153)>400.14,'Far edge of a T-junction removed')
assert(top(-64.38,153)>400.14)
assert(edge(-79.75,126)>400.14,'Overpass must not open a kerb below it')
assert(data.junctions.ways({x:-256,z:0}).has(avenue))
for(const mesh of root.children){
  const {position,ribbon,gaps,lampRow}=mesh.geometry.attributes
  assert(Array.from(position.array).every(Number.isFinite))
  if(ribbon){
    assert.equal(ribbon.count,position.count)
    assert.equal(gaps.count,position.count)
    assert.equal(lampRow.count,position.count)
    assert.ok(lampRow.array.every(Number.isFinite))
    assert.ok(lampRow.array.some((n,i)=>i%2===1&&n>.7),'Missing avenue lights')
  }
}
console.log('Shared carriageway openings, upper deck clearance and continuous road sections')

// The near bank of this zebra is in the previous tile. Keep both
// carriageways accessible and leave the median free of parked furniture.
data.blocks=new Map()
data.places=[]
data.points=[{type:26,x:259,z:371}]
data.blocks.set(4097,{...data.tile(259,371),points:data.points})
street([259,429,259,320],7.5)
street([248,320,248,429],7.5)
data.junctions=junctions(data)
data.crossings=crossingPlan(data)
data.openKerb=data.junctions.open
const use=entrances(data,{spawn:{x:0,z:0},stops:[]},[])
const landing=data.crossings.at(263,371)
assert.equal(landing.surfaces.length,2)
for(const x of [243,248,253.5,259,264]){
  assert(use(x,371),'Unprotected crossing at '+x)
  assert(!use(x,380))
}
for(const x of [244.12,251.87,255.12,262.87]){
  assert(edge(x,371)<400.08)
  assert(edge(x,380)>400.14)
}
