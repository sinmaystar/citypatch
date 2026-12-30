import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster} from 'three'
import {V} from '../src/engine/math.js'
import {onFoot} from '../src/client/on-foot.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawPassage} from '../cities/xian/passage/view.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=layout.createSpace(map)
const {passage}=layout.data
const {stairs,tracks,base,roof}=passage
const models=new Group()
drawPassage(models,layout.data,2,{})
const ray=new Raycaster()
function visibleHeight(x,z,y,dy){
  ray.set(V(x,y,z),V(0,dy,0))
  return ray.intersectObjects(models.children,false)[0]?.point.y
}
const controls={keys:new Set(['KeyW']),taps:new Set()}
const plugins={movement:()=>({}),contact:(_,q)=>q,emit(){},canFloat:()=>false}
const {abs,hypot}=Math
const epsilon=.036
let distance=0

function walk(line,a,b,hz,offset=0){
  const up=b>a
  const [x,z]=line.point(a,offset)
  const y=line.id&&!up?space.height(x,z,line.street+.32):base
  const yaw=line.yaw+(up?0:Math.PI)
  const g={space,p:V(x,y,z),vel:V(),t:0,yaw,face:yaw,plugins,audio:{play(){}}}
  const tag=(line.id??x+','+z)+(up?' outward':' inward')
  const [u,v]=line.point(b,offset)
  for(let i=0;i<Math.ceil((abs(b-a)+1)*hz/2);i++){
    const before=g.p.y
    const moved=onFoot(g,1/hz,controls,{speed:2.48})
    g.t+=1/hz
    distance+=moved
    assert(!g.swim&&abs(line.across(g.p.x,g.p.z)-offset)<.006,tag+' deviated')
    assert(abs(g.p.y-before)<.23,tag+' vertical jump')
    if(hypot(g.p.x-u,g.p.z-v)<2.49/hz){
      assert(abs(g.p.y-(line.id&&up?line.street:base))<.24,tag+' end height')
      return
    }
  }
  assert.fail(tag+' obstructed at '+g.p.toArray().join(','))
}

assert.equal(stairs.length,10)
for(const f of stairs){
  for(const hz of [20,60]){
    walk(f,-1.17,f.len+1.2,hz)
    walk(f,f.len+1.2,-1.17,hz)
  }
  const [x,z]=f.point(f.len*.5,f.half-.165)
  const p=V(x,f.height(f.len*.5),z)
  assert(space.move(p,0,0,.34,1.77,.45,'pedestrian'),f.id+' missing guard')
  for(let i=0;i<f.count;i++){
    const t=(f.edge(i)+f.edge(i+1))*.5
    const [x,z]=f.point(t,.43)
    const height=visibleHeight(x,z,f.height(t)+.23,-1)
    assert(abs(height-f.height(t))<.01,f.id+' mismatch at step '+i)
  }
  if(f.id==='hotel'||f.id==='south'||f.id==='southeast'){
    assert.ok(f.half>3.7&&f.half<4.25)
    for(const offset of [-f.half+.82,f.half-.82]){
      walk(f,-1.09,f.len+1.2,20,offset)
      walk(f,f.len+1.2,-1.09,60,offset)
    }
    const [u,v]=f.point(f.len-.037,0)
    const headroom=space.map.ceiling(V(u,f.street,v))-f.street
    assert(headroom>2.55&&headroom<2.62,f.id+' sign clearance '+headroom)
    for(const side of [-1,0,1])for(let i=0;i<f.count;i++){
      const t=(f.edge(i)+f.edge(i+1))*.5
      const [x,z]=f.point(t,side*(f.half-.42))
      const y=f.height(t),underside=space.map.ceiling(V(x,y,z))
      const glass=visibleHeight(x,z,y+1.65,1)
      assert.ok(underside>y+2.54&&glass>y+2.54,'Low shelter '+[f.id,x,z])
      assert.ok(Math.abs(underside-glass)<.69,'Shelter projection differs from physical ceiling '+[f.id,x,z])
    }
  }
  const [a,b]=f.point(-.64,0)
  assert(!passage.sealed(V(a,base+1.6,b)),f.id+' street hidden from lower landing')
}
for(const f of tracks){
  walk(f,.7,f.len-.7,24)
  walk(f,f.len-.7,.7,24)
  const [x,z]=f.point(f.len*.5,0)
  const p=V(x,base,z)
  assert(space.map.enclosed(p))
  assert(!space.map.enclosed(V(x,space.height(x,z),z)))
  assert(!space.map.occluded(x,p.y+1.78,z))
  assert(space.map.occluded(x,p.y-.1,z))
  assert(abs(space.map.ceiling(p)-roof)<epsilon)
  assert(abs(space.trace(V(x,base+1,z),V(0,1,0),8)-(roof-base-1))<epsilon)
  assert(space.height(x,z)>roof)
}
const hall=V(-47,base+1.62,82.95)
assert(passage.sealed(hall))
assert(!passage.sealed(V(hall.x,roof+2,hall.z)))
assert(abs(visibleHeight(hall.x,hall.z,hall.y,-1)-base)<epsilon)
assert(abs(visibleHeight(hall.x,hall.z,hall.y,1)-roof)<epsilon)
assert.equal(layout.data.metro.gates.filter(g=>g.indoor&&passage.inside(g)).length,2)
console.log('Bell Tower underpass',stairs.length,'return climbs at 20/60 Hz,',tracks.length,'links,',Math.round(distance),'metres')
