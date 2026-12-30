import assert from 'node:assert/strict'
import {Group,Raycaster,Triangle,Vector3,Vector4} from 'three'
import {index,Survey} from '../src/engine/survey/data.js'
import {junctions} from '../cities/xian/streets/junctions.js'
import {crossingPlan} from '../cities/xian/streets/landings.js'
import {marks} from '../cities/xian/streets/arrows.js'
import {drawPaving} from '../cities/xian/streets/paving.js'

const data=Object.create(Survey.prototype)
Object.assign(data,{lines:new Map(),ways:[],blocks:new Map(),points:[],places:[],
  land:(x,z)=>400+.003*x-.012*z,water:()=>0})
function road(h,flags,pts){
  const x=pts.filter((_,i)=>!(i%2)),z=pts.filter((_,i)=>i%2)
  const way={type:17,h,flags,pts,x:x[0],z:z[0],bot:0,
    left:Math.min(...x),right:Math.max(...x),top:Math.min(...z),bottom:Math.max(...z)}
  index(data.lines,way,h/2+.4)
  data.ways.push(way)
}

// The left exit is on the far side of a divided road. The last vertex
// before the stop is only 12 m away, inside the first row of arrows.
road(10.7,4,[180,308,258,308,270,308,284,308,400,308])
road(6.4,4,[270,245,270,308,270,380])
road(6.4,4,[284,380,284,308,284,245])
// The southbound approach follows the way backwards. The one-way cross
// street rules out a left turn. An overpass must not create another exit.
road(7.5,0,[450,486,450,400,450,277])
road(6.4,4,[450,400,378,400])
road(6.4,5,[450,400,590,400])
// An ordinary mapped zebra reaches the other carriageway across a tile seam.
road(7.5,4,[259,492,259,394])
road(7.5,4,[248,394,248,492])
const point={type:26,x:259,z:423},tile=data.tile(point.x,point.z)
data.points.push(point)
data.blocks.set(tile.id,{...tile,points:data.points})
data.junctions=junctions(data)
data.crossings=crossingPlan(data)
data.openKerb=data.junctions.open

function surface(level){
  const root=new Group()
  for(const x of [0,256])drawPaving(root,data,data.tile(x,256),level,{})
  const roads=root.children.filter(m=>m.geometry.attributes.ribbon)
  for(const mesh of roads){
    const {position,waymarks}=mesh.geometry.attributes
    if(waymarks)assert.equal(waymarks.count,position.count)
  }
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  return (x,z)=>{
    ray.ray.origin.set(x,420,z)
    const hit=ray.intersectObjects(roads)[0]
    assert(hit,'Missing asphalt at '+[x,z])
    const {a,b,c}=hit.face
    const {waymarks}=hit.object.geometry.attributes
    const q=waymarks?Triangle.getInterpolatedAttribute(waymarks,a,b,c,hit.barycoord,new Vector4()):
      new Vector4(...hit.object.material.defaultAttributeValues.waymarks)
    return {forward:q.x/100,back:q.y/100,zebra:q.z/100,flags:Math.round(q.w)}
  }
}

const {bar,through,left,right,first,repeat,stripe,midblock}=marks
const all=bar|through|left|right|first|repeat
for(const detail of [1,2]){
  const read=surface(detail)
  for(let d=.25;d<31;d+=.2){
    const q=read(270-5.6-d,308)
    assert(Math.abs(q.forward-d)<.007,'Guide lost across the streaming seam at '+d)
    assert.equal(q.flags&all,all,'Missing exit or repeat arrow at '+d)
  }
  const q=read(450,400-5.6-7)
  assert(Math.abs(q.back-7)<.007)
  assert.equal(q.flags&all,0)
  assert.equal((q.flags>>6)&(bar|through|left|right),bar|through|right,'Turn marked towards the bridge')
  const landing=read(270-5.6+1.35,308)
  assert(landing.flags&stripe)
  assert(Math.abs(landing.zebra)<.007)
  for(const x of [248,259]){
    const q=read(x,422.88)
    assert(q.flags&midblock)
    assert(Math.abs(q.zebra)<.007)
  }
  assert.equal(read(188,308).flags,0)
}
assert.equal(surface(0)(257,308).flags,0)
console.log('Xi’an graded lane paint follows the direction of travel and crosses the tile seam')
