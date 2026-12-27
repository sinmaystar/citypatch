import {singaporeSurface} from '../cities/singapore/surface.js'
// Verify the real player controller, both walk directions, full-length
// belt dwell and the centre path. No scripted reposition during a ride.
import assert from 'node:assert/strict'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {axis,terminalLinks,station,measured,speed,linkLevel} from '../cities/singapore/places/resort/link.js'
import {Space} from '../src/engine/space.js'
import {onFoot} from '../src/client/on-foot.js'
import {liftMotion} from './support/lift-motion.mjs'
const root=new T.Group(),advance=buildIcons(root,sg),space=new Space(singaporeSurface(sg))
const {abs,max,atan2,hypot}=Math
const stats={walkways:0,trips:0,ticks:0,peak:0,drift:0}
let epoch=0
function place(path,u,w,sign,rate){
 const [x,z]=station(...path.point(u,w))
 const [u0,v0]=station(...path.point(u+sign,w))
 const yaw=atan2(u0-x,z-v0),dt=1/rate
 const g={sg,space,p:new T.Vector3(x,linkLevel,z),vel:new T.Vector3(),save:{},air:false,roll:0,
   hold:0,rollTime:0,step:0,aim:false,face:yaw,yaw,t:epoch+=153,
   audio:{play(key){if(key==='jump'||key==='stroke')throw Error(key)}}}
 const at=()=>{
    const [x,z]=measured(g.p.x,g.p.z),a=x-path.x,b=z-path.z
    return [(a*path.u+b*path.v),b*path.u-a*path.v]
 }
 function tick(move=0,side=0){
    g.t+=dt
    const {x,y,z}=g.p
    g.plugins??=liftMotion(g)
    onFoot(g,dt,{taps:new Set(),keys:new Set(),mx:side,mz:move},{sprint:false})
    const drift=hypot(g.p.x-x,g.p.z-z)
    stats.ticks++;stats.peak=max(stats.peak,drift)
    assert(!g.air&&!g.swim,'Lost footing at '+at())
    assert(abs(g.p.y-linkLevel)<.018,'Incorrect level '+g.p.y)
    assert(drift*rate<6.6,'Carrier jump at '+at())
    if(move===0&&side===0&&g.support?.ridingTime===g.t){
       const t=g.support
       assert(abs(g.p.x-x-t.ridingX)+abs(g.p.z-z-t.ridingZ)<.000001)
       assert.equal(t.centreX,0);assert.equal(t.centreZ,0)
    }
    return at()
 }
 return {g,at,tick}
}
for(const {spans} of terminalLinks)for(const path of spans)for(const {a,b} of path.banks){
  const belt=place(path,(a+b)*.5,-axis,1,60)
  belt.g.plugins=liftMotion(belt.g,false)
  const first=belt.at()[0]
  for(let n=0;n<90;n++)belt.tick()
  assert.equal(belt.g.support,null)
  assert(abs(first-belt.at()[0])<.000001,'An unpowered belt moved a stationary player')
  for(let n=0;n<60;n++)belt.tick(1)
  assert(belt.at()[0]-first>2,'Unpowered link not walkable')
  belt.g.plugins.dispose()
}
for(const {terminal,spans} of terminalLinks){
 let k=0
 for(const p of spans){
   const centre=place(p,p.length*.5,0,1,60)
   const speed0=centre.at()[0]
   for(let i=0;i<60;i++)centre.tick()
   assert(abs(centre.at()[0]-speed0)<.002,'Static aisle moved')
   const start=place(p,1.191,0,1,60)
   advance(start.g.p,start.g.t)
   assert(sg.airportCrowd(start.g.p.x,start.g.p.z))
   for(let i=0;i<p.length*15+21&&start.at()[0]<p.length-.694;i++){
     const [s,w]=start.tick(1)
     assert(abs(w)<.002,'Aisle drift '+w)
   }
   assert(start.at()[0]>p.length-.745,'Unpowered aisle blocked '+terminal)
   for(const {a,b} of p.banks){
     k++
     for(const s of [-1,1]){
       stats.walkways++
       for(const rate of [24,60,120]){
         const first=s>0?a+.031:b-.031,goal=s>0?b:a
         const belt=place(p,first,-s*axis,s,rate)
         let final
         for(let i=0;i<(b-a)/speed*rate+9;i++){
           const [forward,width]=belt.tick()
           const slip=abs(width+s*axis)
           stats.drift=max(stats.drift,slip)
           final=forward
         }
         assert(abs(final-goal)<.002,'End plate stopped short '+[terminal,s,final,goal])
         for(let j=0;j<rate*.31;j++)belt.tick(1)
         assert(s*(belt.at()[0]-goal)>1.06,'Failed to step off '+[terminal,s,belt.at()])
         stats.trips++
       }
       for(const dir of [-1,1]){
          const x=place(p,(a+b)*.5,-s*axis,dir,60)
          for(let i=0;i<30;i++)x.tick(1)
          const normal=(x.at()[0]-(a+b)*.5)*dir
          assert(normal>2.1&&normal<3.34,'opposing belt direction '+[dir,s,normal])
       }
       // The player cannot side-step through either glass handrail.
       for(const dir of [-1,1]){
         const x=place(p,(a+b)*.5,-s*axis,1,60)
         for(let i=0;i<31;i++)x.tick(0,dir)
         const offset=dir*(x.at()[1]+s*axis)
         assert(offset>.18&&offset<.35,'Handrail reach '+[terminal,offset])
       }
     }
   }
 }
 console.log('T'+terminal,k,'banks')
}
assert(stats.drift<.0001)
console.log(stats)

