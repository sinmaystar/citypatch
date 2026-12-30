import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster} from 'three'
import {pedestrians} from '../cities/xian/life/flow.js'
import {terrain} from '../cities/xian/terrain/ground.js'
import {drawRamparts} from '../cities/xian/ramparts/view.js'
import {drawYongning} from '../cities/xian/yongning/view.js'
import {V} from '../src/engine/math.js'
import {onFoot} from '../src/client/on-foot.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const {abs,hypot,atan2}=Math
const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=layout.createSpace(map)
const {data}=layout

// Independent waypoints from OSM way 1411195178 and the four sets of stairs.
// Coordinates run from the outdoor landing toward the east-west passage.
const west=[-92.19,1167.27],east=[-40.58,1166.72],centre=[-68.25,1167.01]
const legs={
  A1:[[-91.91,1143],[-91.94,1158.7],west],
  D1:[[-40.39,1143],[-40.45,1158.7],east],
  A2:[[-143.52,1179.74],[-127.78,1197.28],[-101.71,1167.22],west],
  D2:[[11.94,1183.35],[-2.48,1195.99],[-31.56,1166.47],east]
}
const square=[[-63,1176],[-63,1167],[-63,1132],[-63,1046]]
const ctrl={keys:new Set(['KeyW']),taps:new Set()}
const fast={keys:new Set(['KeyW','ShiftLeft']),taps:new Set()}
const plugins={movement:()=>({}),contact:(_,q)=>q,emit(){},canFloat:()=>false}
let walked=0

function walk(points,hz,below=true,sprint=false){
  const [[x,z]]=points
  const p=V(x,space.height(x,z),z)
  const g={space,p,vel:V(),t:0,yaw:0,face:0,plugins,audio:{play(){}}}
  for(const [index,[u,v]] of points.entries()){
    if(!index)continue
    const limit=Math.ceil(hz*(hypot(p.x-u,p.z-v)/2+1))
    let i=0
    for(;i<limit&&hypot(p.x-u,p.z-v)>(sprint?5.93:2.66)/hz;i++){
      g.yaw=atan2(u-p.x,p.z-v)
      const y=p.y
      walked+=onFoot(g,1/hz,sprint?fast:ctrl,sprint?{}:{speed:2.6})
      g.t+=1/hz
      assert(abs(p.y-y)<(sprint?.34:.24)&&!g.swim,'Lost footing at '+p.toArray())
      assert(space.map.ceiling(p)>p.y+2.14,'Low clearance at '+p.toArray())
      assert(!space.map.occluded(p.x,p.y+1.61,p.z),'Camera underground at '+p.toArray())
    }
    assert(i<limit,'Blocked on the way to '+[u,v]+' at '+p.toArray())
    const outside=!below||index===points.length-1
    const depth=data.land(p.x,p.z)-p.y
    assert(outside?abs(depth)<.24:depth>4.4&&depth<6.2,'Wrong floor at '+p.toArray())
    assert.equal(!!space.map.enclosed(p),!outside,'Wrong shelter at '+p.toArray())
  }
}

const station=data.metro.stops.get('214')
const gate=station.find(s=>s.indoor)
assert(gate&&hypot(gate.x+68.25,gate.z-1182.71)<.1)
assert(data.yongning.sealed(V(gate.x,gate.y+1.55,gate.z)))
for(const hz of [20,60]){
  for(const [a,b] of [['A2','D2'],['A1','D1'],['A2','A1'],['D1','D2']]){
    const other=legs[b].toReversed()
    if(a[0]===b[0])other.shift()
    else other.unshift(centre)
    const route=[...legs[a],...other]
    walk(route,hz)
    walk(route.toReversed(),hz)
  }
  walk([...legs.A1,centre,[-68.25,1182.71],centre,...legs.D1.toReversed()],hz)
  for(const f of data.yongning.stairs){
    const q=station.find(s=>s.ref===f.id)
    assert(q&&hypot(...f.point(f.len+1.92,0).map((v,i)=>v-[q.x,q.z][i]))<.01)
    for(const offset of [-1.72,2.22]){
      const approach=f.point(f.len+3,offset),below=f.point(-1.55,offset)
      assert(!data.yongning.sealed(V(below[0],f.base+1.61,below[1])))
      walk([approach,below,approach],hz,true,true)
    }
  }
  walk(square,hz,false)
}

console.log('Yongningmen return walks at 20 and 60 Hz',Math.round(walked),'m')

// A sheltered gallery must still have pedestrians when the outdoor
// scenery is culled. Check both population budgets in wet weather.
for(const compact of [true,false]){
  const flow=pedestrians(data,compact)
  const eye=V(centre[0],gate.y,centre[1])
  for(let j=0;j<30;j++)flow.update(j*.1,eye,16.45,.32)
  const visitors=data.life.walkers.filter(a=>data.yongning.paths.includes(a.route.deck))
  assert(visitors.length>0,'Empty passage')
  for(const {x,y,z,umbrella} of visitors){
    assert(!umbrella&&space.map.enclosed({x,y,z}))
    assert(!space.move(V(x,y,z),0,0,.24,1.74,.15,'pedestrian'))
    assert(abs(space.ground(x,z,y+.19)-y)<.1)
  }
}

// These lanes cross the two diagonal corridors, then join above the metro
// threshold. Keep a full car clear of the rock and signs underneath.
function drive(points){
  const [[x,z]]=points
  const p=V(x,space.height(x,z),z)
  for(const [a,b] of points.slice(1)){
    const n=Math.ceil(hypot(a-p.x,b-p.z)/.19)
    const dx=(a-p.x)/n,dz=(b-p.z)/n
    for(let i=0;i<n;i++){
      assert(!space.move(p,dx,dz,1.18,2.42,.22,'ground'),'Blocked car at '+p.toArray())
      p.y=space.ground(p.x,p.z,p.y+.22)
      assert(abs(p.y-data.land(p.x,p.z))<.25&&!space.map.enclosed(p),'Road lost at '+p.toArray())
    }
  }
}
drive([[-129.75,1157.88],[-123,1167],[-113,1176.75],[-102.88,1182.5],[-88.63,1187.38],[-75.5,1189.63],
  [-60.88,1190.25],[-46.5,1189.63],[-28.75,1184.38],[-17.25,1174.63],[-7.75,1164.88],[-.88,1152]])

const model=new Group(),near=[]
for(const level of [2,1,0,-1,-2]){
  const root=level===2?model:new Group()
  drawYongning(root,data,level,{})
  let triangles=0
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    g.computeBoundingSphere()
    assert(Number.isFinite(g.boundingSphere.radius))
    triangles+=g.index.count/3
  })
  assert(triangles>0)
  near.push(triangles)
}
drawRamparts(model,data,data.tile(-68,1167),2,{})
const ray=new Raycaster()
function visible(x,z,start,dy,limit=10){
  ray.set(V(x,start,z),V(0,dy,0))
  ray.far=limit
  return ray.intersectObject(model,true)[0]?.point.y
}

for(const f of data.yongning.stairs){
  for(let i=0;i<f.count;i++){
    const t=(f.edge(i)+f.edge(i+1))/2
    for(const offset of [-1.44,0,2.33]){
      const [x,z]=f.point(t,offset),y=space.ground(x,z,f.street+.072)
      const hit=visible(x,z,f.street+.087,-1)
      assert(abs(hit-y)<.024,'Paving covers '+f.id+' step '+i+' at '+[x,z,y,hit])
      assert(space.map.stairs(V(x,y,z)))
    }
  }
  const t=f.len*.5
  for(const side of [-1,1]){
    const [x,z]=f.point(t,side*(f.half-.14))
    assert(space.move(V(x,f.height(t),z),0,0,.34,1.77,.45,'pedestrian'),f.id+' side guard')
  }
}

for(const [x,z] of [west,east,centre,[-113.17,1180.45],[-15,1183.29],[-68.25,1181.3]]){
  const y=space.height(x,z,data.land(x,z)-3)
  const p=V(x,y,z)
  assert(space.map.enclosed(p)&&!space.map.enclosed(V(x,space.height(x,z),z)))
  assert(space.height(x,z)>y+4.3)
  assert(space.map.occluded(x,y-.04,z)&&!space.map.occluded(x,y+1.68,z))
  assert(abs(visible(x,z,y+1.5,-1)-y)<.033,'Missing passage floor at '+[x,z])
  assert(visible(x,z,y+1.5,1)>y+2.45,'Low or missing ceiling at '+[x,z])
  const ceiling=space.map.ceiling(p)
  assert(ceiling>y+3&&ceiling<y+4)
  assert(abs(space.trace(V(x,y+1,z),V(0,1,0),8)-(ceiling-y-1))<.02)
}
// Along both bends, a pedestrian should see the next turn. Test the
// mounted decorations as well as the collision walls.
for(const ref of ['A2','D2']){
  const [,a,b]=legs[ref]
  for(const lateral of [-1.3,0,1.3]){
    const direction=V(b[0]-a[0],0,b[1]-a[1])
    ray.far=direction.length()
    direction.normalize()
    ray.set(V(a[0]-direction.z*lateral,gate.y+1.61,a[1]+direction.x*lateral),direction)
    const [block]=ray.intersectObject(model,true)
    assert(!block,ref+' obscured by '+block?.object.name+' at '+block?.point.toArray())
  }
}

// From the lower D2 turn, both ground tiles meet between the player
// and the exit sign. The terrain must stay above the sightline.
for(const step of [4,8,16])for(const x of [-512,0]){
  const ground=new Group()
  terrain(ground,data,x,1024,step,{})
  ray.far=4
  for(const z of [1195.7,1197]){
    ray.set(V(-2.2,gate.y+1.6,z),V(.775,.287,-.633).normalize())
    assert(!ray.intersectObject(ground,true).length,'Terrain across the D2 landing at '+[x,z,step])
  }
  ray.set(V(-2.2,data.land(0,1195.7)-.7,1195.7),V(1,0,0))
  assert(ray.intersectObject(ground,true).length,'Open ground seam at '+[x,step])
  ground.traverse(o=>o.geometry?.dispose())
}

console.log('Yongningmen underground link, road above and rendered stairs. Triangles by level',near)
