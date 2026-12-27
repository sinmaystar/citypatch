import {liftMotion} from './support/lift-motion.mjs'
import {singaporeSurface} from '../cities/singapore/surface.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {station,measured,beltAt} from '../cities/singapore/places/resort/link.js'
import {passengerRoutes} from '../cities/singapore/places/resort/walks.js'
const root=new T.Group(),advance=buildIcons(root,sg)
const p=new T.Vector3(...(()=>{const [x,z]=station(-103,31);return [x,10.1,z]})())
advance(p,2)
let all=0,skips=0,fail=0,seated=0,collisions=0
const check=process.argv.includes('--strict')
const f=n=>Math.round(n*100)/100,cell=(u,v)=>f(u)+','+f(v)
function wall(u,v,y,rad,h){
 const [x,z]=station(u,v)
 p.set(x,y,z)
 let touching=sg.push(p,y,rad,h,.122)
 const delta=Math.hypot(x-p.x,z-p.z)
 if(touching&&delta>.001)return 'wall'
}
for(const r of passengerRoutes){
 let bad=[],last,near=''
 for(let s=.031;s<r.length;s+=.067){
    const {u,v,y,dx,dz,drive}=r.at(s,{})
    const [x,z]=station(u,v)
    const floor=sg.ground(x,z,y+.371)
    let issue=wall(u,v,y,.272,1.81)
    if(!issue){
       const b=.341,d=-.143
       if(wall(u-dz*b+dx*d,v+dx*b+dz*d,y,.209,.625))issue='case'
    }
    if(floor==null||Math.abs(floor-y)>.033)issue='floor '+floor
    if(drive>.98&&!beltAt(u,v))issue='belt'
    if(issue){
       fail++
       if(!last||last.issue!==issue)bad.push(last={issue,start:cell(u,v),s:f(s)})
       last.end=cell(u,v)
    }else last=undefined
    all++
 }
 if(bad.length)console.log(r.id,JSON.stringify(bad.slice(0,15)))
}
console.log({all,fail})
if(check)assert.equal(fail,0)


// Compare standing parties and seated points with all walking and
// return segments, then exercise the same update used by cityPeople.
import {terminalTravellers} from '../cities/singapore/places/resort/travellers.js'
import {swatches,pose} from '../cities/singapore/people/people-pose.js'
import {gait} from '../src/models/actors/rig-gait.js'
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function citizen(style,r){
 const h=.946+r()*.085-(style===1||style===3?.036:0)
 return {style,height:h,width:h*(.91+r()*.161),phase:r(),rhythm:r()*Math.PI*2,pace:r(),speed:0,panic:0,
    attention:0,check:0,glance:0,palette:swatches(style,r),slopeX:0,slopeZ:0,chat:0}
}
function feet(w,dt){
 w.cadence=gait(w.gait??={},w.groundSpeed??w.speed,0,.5*(w.width+w.height),true).hz
 w.phase=(w.phase+w.cadence*dt)%1
}
const g={sg,scene:root,p:new T.Vector3(11899,10.1,-9210),t:0}
const guests=terminalTravellers(g,sg,citizen,rng,feet)
const {list,waiting,lanes}=guests,visible=[]
const bags={push(){}}
const failures=[],warn=(...a)=>{if(failures.length<19)failures.push(a);collisions++}
for(const w of waiting){
   if(w.kind==='seat'){seated++;continue}
   let hit=wall(w.u,w.v,w.y,.235,1.8)
   if(hit&&!w.store)warn('fixed',w.kind,cell(w.u,w.v))
   if(w.bag&&wall(w.u+.339*Math.cos(w.a)-.1*Math.sin(w.a),w.v+.339*Math.sin(w.a)+.1*Math.cos(w.a),w.y,.18,.59))warn('case',cell(w.u,w.v))
   all++
}
// Compare fixed bodies, roller clearances and held signs separately.
// The body centre can be clear while a case sits under someone's feet.
const stationary=[]
for(const w of waiting){
   stationary.push([w.u,w.v,w.y,.196,w.kind,w])
   const c=Math.cos(w.a),s=Math.sin(w.a)
   if(w.bag){
      const x=w.bag.x*w.width,z=(w.bag.z-.078)*.5*(w.width+w.height)
      stationary.push([w.u+x*c-z*s,w.v+x*s+z*c,w.y,.169,'case',w])
   }
   if(w.kind==='card')stationary.push([w.u+.245*c+.37*s,w.v+.245*s-.37*c,w.y,.047,'pole',w])
}
let closest=1e6
for(const [i,[u,v,y,r,tag,w]] of stationary.entries()){
   for(let j=i+1;j<stationary.length;j++){
      const [x,z,h,b,what,a]=stationary[j]
      if(a===w||Math.abs(h-y)>1.278||Math.abs(x-u)>2||Math.abs(z-v)>2)continue
      const margin=Math.hypot(x-u,z-v)-r-b
      if(margin<.042)warn('overlap',tag,what,cell(u,v),cell(x,z),margin)
      closest=Math.min(margin,closest)
   }
}
console.log({stationaryComponents:stationary.length,closest})
for(const r of passengerRoutes){
 let min=Infinity,q
 for(let s=0;s<r.length;s+=.149){
   const {u,v,y}=r.at(s,{})
   for(const w of waiting){
     if(Math.abs(w.y-y)>1.1||Math.abs(w.u-u)>2||Math.abs(w.v-v)>2)continue
     const d=Math.hypot(w.u-u,w.v-v)
     if(d<min){min=d;q=[cell(u,v),w.kind,cell(w.u,w.v)]}
   }
 }
 if(min<.878)warn(r.id,f(min),q)
}
const row=new Float32Array(261)
for(const w of list){
 w.detail=true;pose(row,0,w,.631)
 if(!row.every(Number.isFinite))warn('pose',w.kind||w.leg,w.style)
}
console.log({passengers:list.length,waiting:waiting.length,seated,collisions,failures})
if(check)assert.equal(collisions,0)
const moving=process.argv.includes('--steps')
assert.equal(sg.jewelSteps.powered,false)
g.plugins=liftMotion(g)
assert.equal(sg.jewelSteps.powered,true)
{
 const duration=moving?(+process.argv[process.argv.indexOf('--steps')+1]||180):3
 let steps=0,vis=0,maxJump=0,least=Infinity,cabin=0,smooth=0
 const u=new Float64Array(list.length),v=new Float64Array(list.length)
 const start=performance.now()
 for(let i=0;i<duration*60;i++){
  g.t+=1/60;visible.length=0
  guests.update(1/60,visible,bags)
  vis=Math.max(vis,visible.length)
  for(const {people,r} of lanes){
    for(let j=0;j<people.length;j++){
      const w=people[j],next=people[(j+1)%people.length]
      const d=(next.s-w.s+r.length)%r.length
      least=Math.min(least,d)
      assert(d>.784,'Overtake '+r.id+' '+d)
      const jump=Math.hypot(w.x-u[cabin],w.z-v[cabin])
      if(i)maxJump=Math.max(maxJump,jump)
      if(i&&jump>.059)warn('jump',r.id,f(jump),i)
      u[cabin]=w.x;v[cabin]=w.z
      if(w.drive>.999){
         let delta=Math.abs(jump-.728/60)
         if(i&&w.slip<.005&&d>1.9&&delta>.0021)smooth++
      }
      steps++;cabin++
    }
  }
  cabin=0
 }
 console.log({steps,vis,maxJump,least,smooth,msPerFrame:(performance.now()-start)/duration/60})
 assert(steps>0&&maxJump<.045&&least>.92)
 assert.equal(smooth,0,'Passengers standing on a powered belt must follow the tread speed')
}

import {onFoot} from '../src/client/on-foot.js'
import {Space} from '../src/engine/space.js'
import {axis,terminalLinks} from '../cities/singapore/places/resort/link.js'
if(process.argv.includes('--passing')){
 const stats=[]
 const space=new Space(singaporeSurface(sg))
 Object.assign(g,{space,vel:new T.Vector3(),save:{},air:false,roll:0,casual:true,city:{active:true},
   hold:0,rollTime:0,step:0,aim:false,
   audio:{play(key){if(key==='jump'||key==='stroke')throw Error(key)}}})
 let touches=0
 for(const [fps,mode,following] of [[24,0],[60,0],[120,0],[60,-1],[60,1],[24,0,1],[60,0,1],[120,0,1],[60,-1,1],[60,1,1]]){
   const dt=1/fps,pass=new Set()
   let near=Infinity,caseGap=Infinity,arms=Infinity,floorError=0,drift=0,peakSidestep=0,frames=0
   for(const {spans} of terminalLinks)for(const path of spans)for(const {a,b} of path.banks)for(const s of [-1,1]){
      const direction=following?-s:s
      const u0=direction===1?b-.39:a+.39
      const [x,z]=station(...path.point(u0,-s*axis))
      const [xf,zf]=station(...path.point(u0-direction,-s*axis))
      g.yaw=g.face=Math.atan2(xf-x,z-zf)
      g.strolling=mode===-1
      g.vel.set(0,0,0);g.footwork=null
      g.p.set(x,10.1,z)
      g.sg.airportBeltUsers.length=0
      const coord=()=>{
        const [u,v]=measured(g.p.x,g.p.z),a=u-path.x,b=v-path.z
        return [path.u*a+path.v*b,path.u*b-path.v*a+s*axis]
      }
      let old=0,done=false
      for(let i=0;i<fps*(b-a+4)*2;i++){
         g.t+=dt
         onFoot(g,dt,{taps:new Set(),keys:new Set(),mx:0,mz:1},{sprint:mode===1})
         visible.length=0;guests.update(dt,visible,bags);frames++
         const [forward,offset]=coord()
         if((direction===1?forward-a:b-forward)<.35){done=true;break}
         drift=Math.max(drift,Math.abs(offset))
         peakSidestep=Math.max(peakSidestep,Math.abs(offset-old)*fps)
         floorError=Math.max(floorError,Math.abs(g.p.y-10.1))
         old=offset
         for(const w of g.sg.airportBeltUsers){
            if(Math.abs(forward-u0)<3.25)continue
            const dx=w.x-g.p.x,dz=w.z-g.p.z
            const distance=Math.hypot(dx,dz)
            const front=Math.sin(w.yaw)*dx-Math.cos(w.yaw)*dz
            if(distance>1.456)continue
            pass.add(w)
            near=Math.min(near,distance)
            if(w.bag){
               const u=w.bag.x*w.width,v=(w.bag.z-.078)*.5*(w.width+w.height)
               const x=dx+u*Math.cos(w.yaw)-v*Math.sin(w.yaw)
               const z=dz+u*Math.sin(w.yaw)+v*Math.cos(w.yaw)
               const d=Math.hypot(x,z)
               caseGap=Math.min(caseGap,d)
               if(d<.286)touches++
            }
            if(distance<.401)touches++
         }
      }
      if(check)assert(done)
   }
   stats.push({fps,mode,following:!!following,frames,near:f(near),caseGap:f(caseGap),peakSidestep:f(peakSidestep),drift:f(drift),floorError:f(floorError),guests:pass.size})
 }
 console.table(stats)
 console.log({touches,frames:stats.reduce((sum,a)=>sum+a.frames,0)})
 if(check)assert.equal(touches,0)
}

g.plugins.dispose()
assert.equal(sg.jewelSteps.powered,false)
visible.length=0
guests.update(1/60,visible,bags)
const walking=list.filter(w=>w.drive>.999&&w.playSpeed>.2)
assert(walking.length>0,'The same path stays in service with a static floor')
for(const w of walking)assert(Math.abs(w.speed-w.playSpeed)<.0001,'Feet must advance along a stopped belt')
