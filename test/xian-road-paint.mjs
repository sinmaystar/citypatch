import assert from 'node:assert/strict'
import {Group,Raycaster,Triangle,Vector3,Vector4} from 'three'
import {CityKit} from '../src/models/structures/kit.js'
import {northHatching,southHatching,westHatching} from '../cities/xian/streets/apron-markings.js'
import {ringLines} from '../cities/xian/streets/ring-lines.js'
import {circle,edge,mouths,turnout} from '../cities/xian/geo/roundabout.js'
import {bitumen,roadway} from '../cities/xian/render/finishes.js'
import {closest,index,Survey} from '../src/engine/survey/data.js'
import {junctions} from '../cities/xian/streets/junctions.js'
import {crossingPlan} from '../cities/xian/streets/landings.js'
import {marks} from '../cities/xian/streets/arrows.js'
import {drawRoundabout} from '../cities/xian/streets/plaza.js'
import {drawPaving} from '../cities/xian/streets/paving.js'

const data=Object.create(Survey.prototype)
Object.assign(data,{lines:new Map(),ways:[],blocks:new Map(),points:[],places:[],
  land:(x,z)=>400+.003*x-.012*z,water:()=>0})
function road(h,flags,pts,name,type=17){
  const x=pts.filter((_,i)=>!(i%2)),z=pts.filter((_,i)=>i%2)
  const way={type,h,flags,pts,name,x:x[0],z:z[0],bot:0,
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
// Short, level-independent fixtures built around three actual signal
// positions. The nearest stop is 3.75 + 2.4 m from each cross street.
const entries=[
  ['长安中路',-101.25,4053.375,1,3],
  ['太华南路',2194.75,-2978.75,-1,5],
  ['太白北路',-2221.5,2040.25,-1,-5]
]
for(const [name,x,z,dir,count] of entries){
  road(13.9,4,[x,z-dir*75,x,z,x,z+dir*63],name)
  road(7.5,0,[x-46,z,x,z,x+46,z])
  if(count<0){
    const pin={type:26,x,z:z+16.15},cell=data.tile(x,z+16.15)
    data.points.push(pin)
    data.blocks.set(cell.id,{...cell,points:[pin]})
  }
}
road(9.8,0,[540,-1576.375,604.5,-1576.375,664,-1576.375],'西七路')
road(9.8,0,[604.5,-1640,604.5,-1576.375,604.5,-1512],'北新街')
const service=[[-48,121.5,-1],[-90.625,1947.5,1]]
for(const [x,z,d] of service){
  const end=d>0?[x,z+64.25,x,z+117]:[x,z-52]
  road(6.4,4,[x,z-d*52,x,z,...end],'',18)
  if(d>0){
    const join=z+64.25
    road(6.4,4,[x+45,join,x,join,x-42,join],'',18)
    data.points.push({type:25,x,z:join})
  }
  road(7.5,4,[x-9,z-d*52,x-9,z,x-9,z+d*52])
}
road(10.7,4,[93.625,-11.75,31.625,-10.625,23.875,-11.25,16.125,-12.625,
  8.75,-14.875,.5,-18.375,-7.125,-22.75,-14.125,-28],'东大街')
road(10.7,4,[-12.125,23.625,-7.125,19.25,-1.625,15.375,4.25,12.125,
  10.25,9.375,17.375,7.125,24.75,5.625,32.125,4.875,70.75,4],'东大街')
data.junctions=junctions(data)
data.crossings=crossingPlan(data)
data.openKerb=data.junctions.open

function surface(level,tiles=[[0,256],[256,256]]){
  const root=new Group()
  const cells=new Map(tiles.map(([x,z])=>[data.tile(x,z).id,data.tile(x,z)]))
  for(const cell of cells.values())drawPaving(root,data,cell,level,{})
  const roads=root.children.filter(m=>m.geometry.attributes.ribbon)
  for(const mesh of roads){
    const {position,waymarks}=mesh.geometry.attributes
    if(waymarks)assert.equal(waymarks.count,position.count)
  }
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  return (x,z,allowMissing=false)=>{
    ray.ray.origin.set(x,500,z)
    const hit=ray.intersectObjects(roads)[0]
    if(!hit&&allowMissing)return
    assert(hit,'Missing asphalt at '+[x,z])
    const {a,b,c}=hit.face
    const {waymarks}=hit.object.geometry.attributes
    const q=waymarks?Triangle.getInterpolatedAttribute(waymarks,a,b,c,hit.barycoord,new Vector4()):
      new Vector4(...hit.object.material.defaultAttributeValues.waymarks)
    return {forward:q.x/100,back:q.y/100,bays:Math.round(q.y),zebra:q.z/100,flags:Math.round(q.w)}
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
const special=surface(2,[[604.5,-1576.375],...entries.flatMap(([,x,z,d])=>[[x,z],[x,z-d*52]])])
for(const [,x,z,d,count] of entries){
  for(let i=0;i<Math.abs(count);i++){
    const depth=3.24+i*8+(count<0&&i?4:0)
    const q=special(x,z-d*(6.15+depth))
    assert.equal(q.bays,count)
    assert(Math.abs(q.forward-depth)<.007)
    assert(!(q.flags&midblock),'Queue covers a zebra')
  }
  if(count<0)assert(special(x,z+16.15).flags&midblock)
}
for(const dx of [-3,3])for(const dz of [-3,3]){
  assert(special(604.5+dx,-1576.375+dz).flags&16384,'Missing diagonal at the school')
}
const bus=surface(1,service)
for(const [x,z,d] of service){
  // A signed 160 m offset distinguishes the two designs. The glyphs
  // advance in the direction of travel on both carriageways.
  const offset=z<1000?160:-160
  for(const distance of [-9,-2,0,7,9]){
    assert(Math.abs(bus(x,z+d*distance).back-offset-distance)<.007)
    assert.equal(bus(x-9,z+d*distance).back,0)
  }
  assert.equal(bus(x,z-41).back,0)
  if(d>0)for(const d of [34,54]){
    const q=bus(x,z+d)
    assert(q.flags&right,'Missing shared turn on the southbound service road')
    assert(Math.abs(q.back-offset-d)<.007)
  }
}
// Two equal-height service roads overlap after the traffic light.
// A 4 m stop setback still leaves the near edge on the approach.
const nearEdge=bus(-90.625,2008.15)
assert(nearEdge.flags&stripe)
assert(Math.abs(nearEdge.forward+.4)<.007)
assert(Math.abs(nearEdge.zebra-.95)<.007)
assert.equal(surface(0)(257,308).flags,0)

// The two aerial views agree best near the tips of the southern
// hatching. Leave both underpass stairs clear on the straight.
{
  const m=mouths[1]
  const width=d=>edge(m,d,1)-edge(m,d,-1)
  assert(width(67)>47&&width(67)<55)
  assert(width(75)>42&&width(75)<44.5)
  assert(width(80)>37&&width(80)<42.5)
  for(const sign of [-1,1]){
    let previous=Infinity
    for(let d=54;d<m.end;d+=.125){
      const offset=sign*edge(m,d,sign)
      assert(offset<=previous,'South kerb reverses direction')
      previous=offset
    }
    const lane=sign<0?m.left:m.right
    assert(Math.abs(sign*edge(m,87,sign)-lane)<.02,'Kerb approaches a stair')
  }
}

// The southern through road bends twice before it enters the ring.
// Its old constant offset missed the divider by over a metre here.
{
  const road={
    h:7.5,type:17,flags:4,left:-58,right:-53,top:70,bottom:90,
    pts:[-57.75,90,-56.875,83.25,-55.25,76.625,-53,70.875]
  }
  const data={lines:new Map(),grade:(x,z)=>400+.003*x-.012*z}
  index(data.lines,road,4)
  const k=new CityKit()
  ringLines(k,data,1)
  const sides=[[],[]],turn=[]
  let start=Infinity,end=-Infinity
  for(let i=0;i<k.p.length;i+=3){
    const [x,y,z]=k.p.slice(i,i+3)
    const q=closest(road,x,z)
    const offset=Math.sqrt(q.d2)
    assert(Math.abs(y-data.grade(x,z)-turnout)<.015,'Floating paint at the Bell Tower')
    if(offset<.16){
      assert(Math.abs(offset-.075)<.002,'Lane stripe lost the curve')
      start=Math.min(start,z)
      end=Math.max(end,z)
    }else if(x< -59.6){
      assert(x> -61.5&&z>78.4,'U-turn reaches the rail or the ring')
      turn.push(z)
    }else{
      assert(offset>.4&&offset<3.4,'Arrow left its lane')
      sides[+(q.x<x)].push({x,z})
    }
  }
  assert(start<77.5&&start>77&&end>89,'Guide must end before the hatch')
  assert(Math.max(...turn)-Math.min(...turn)>4.5,'Missing U-turn next to the median')
  for(const lane of sides){
    lane.sort((a,b)=>a.z-b.z)
    assert(lane.length&&lane[0].x>lane.at(-1).x+2.3,'Arrow points into the painted island')
  }
  const wings=[[],[]]
  southHatching((d,a,s,b,w)=>{
    for(const [x,z] of [[a,d],[b,s]]){
      assert(Math.hypot(x+mouths[1].middle,z)>63.8&&z<76,'Wing reaches a lane guide')
      // The inside rear corner of cars leaving the ring passes
      // 8.1 m from the median at 67 m and 5.2 m at 74.5 m.
      assert(Math.abs(x)+w/2<8.1-.387*(z-67),'Hatch overlaps turning traffic')
    }
    if(w<.3)return
    assert(Math.abs(b)>Math.abs(a))
    const slope=(s-d)/(b-a)
    assert(slope>.46&&slope<.58,'Bars on both wings must slope the same way')
    wings[+(a>0)].push(Math.abs(b))
  })
  for(const arm of wings){
    assert(arm.length>=7&&Math.min(...arm)<5.2&&Math.max(...arm)>8.5,'Missing curved wing')
  }
}
// Keep the measured diagonal bars clear of the outer ring lane
// and the approach dashes. Both wings slope the same way.
for(const [draw,rail,slope] of [[northHatching,1.68,.68],[westHatching,-8.65,1.07]]){
  const lengths=[0,0]
  draw((d,a,s,b,width)=>{
    for(const [x,z] of [[a,d],[b,s]]){
      assert(Math.hypot(x+rail,z)>63.8&&z<75,'Hatch reaches the ring or approach guide')
    }
    if(width>.3){
      assert(Math.abs((s-d)/(b-a)-slope)<.06,'Unexpected diagonal on a hatch bar')
      lengths[+(a+b>0)]+=Math.hypot(s-d,b-a)
    }
  })
  assert(lengths.every(x=>x>14),'Missing half of a Bell Tower hatch')
}

// At every level the East Street ribbon stays under the curved
// apron. Its former outline showed through the pedestrian plaza.
for(const level of [0,1,2]){
  const read=surface(level,[[0,-1],[0,0]])
  for(const [x,side] of [[12,-1],[20,1]]){
    const z=circle.z+edge(mouths[0],x-circle.x,side)
    assert.equal(read(x,z+.48*side,true),undefined,'Asphalt outside the kerb')
    read(x,z-1.2*side)
  }
}

// From a dropped kerb, a horizontal ray should hit the stone end
// face first. Without it, the view looks through to the plaza.
{
  const root=new Group(),tile={id:1}
  drawRoundabout(root,{tile:()=>tile,lines:new Map(),grade:()=>400},tile,1,{})
  const stone=root.getObjectByName('Island paving')
  for(const [i,m] of mouths.entries()){
    const u=Math.cos(i*Math.PI/2),v=Math.sin(i*Math.PI/2)
    for(const l of [-m.left-.147,m.right+.147]){
      const x=circle.x+u*(m.end+.36)-v*l,z=circle.z+v*(m.end+.36)+u*l
      const ray=new Raycaster(new Vector3(x,400.104,z),new Vector3(-u,0,-v))
      const hit=ray.intersectObject(stone)[0]
      assert(Math.abs(hit?.distance-.36)<.001,'Open kerb end at the roundabout')
    }
  }
  // The painted tips and four service lane stripes close the merge.
  const tips=[[78.6,-11.84],[78.6,10.65],[90.6,-18.08],[90.6,16.44]]
  for(const [d,l] of [...tips,[90.6,-14.97],[90.6,13.41]]){
    const point=new Vector3(circle.x-mouths[1].middle-l,401,circle.z+d)
    const ray=new Raycaster(point,new Vector3(0,-1,0))
    const hit=ray.intersectObject(root.getObjectByName('Bell Tower roundabout'))[0]
    assert(hit?.point.y>400.09&&hit.point.y<400.1,'Detached service lane stripe')
  }
}

// The apron and other asphalt can share a shader program. They need
// their own depth state even when tiles load in the opposite order.
for(const first of [false,true]){
  const uniforms={}
  const cached=bitumen(uniforms,first)
  const regular=bitumen(uniforms),apron=bitumen(uniforms,true)
  assert.equal(cached,first?apron:regular)
  assert.equal(regular.customProgramCacheKey(),apron.customProgramCacheKey())
  assert.equal(regular.polygonOffsetUnits,roadway(uniforms).polygonOffsetUnits)
  assert(apron.polygonOffsetUnits<regular.polygonOffsetUnits)
}
console.log('Xi’an graded lane paint follows the direction of travel and crosses the tile seam')
