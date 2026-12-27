// Simulate the resident walkers against the same survey and coverage as
// the streets. The separate browser test exercises moving vehicles too.
import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {cityPeople} from '../cities/singapore/people/people.js'
const sg=new Singapore(gunzipSync(read('cities/singapore/survey.bin.gz')))
const g={p:new T.Vector3(),t:0,scene:new T.Scene(),camera:new T.PerspectiveCamera(56,1,.1,200),save:{quality:true}}
const people=cityPeople(g,sg)
const sites=[[-5935.6,-3510.7],[-3325.1,-2049.2],[-3508.9,-2146.6],[-16070.35,-6433.19],[-4484.6,-780.35],[-3209.5,-2234.34],[2596.13,-14639.26],[968,-8544.62],[-2855.67,-2350.21],[-5719.28,-3187.27],[-3250.37,-401.5],[6212.5,-5000.87],[-3559.87,-2919.75]]
const strict=process.argv.includes('--strict')
const {hypot,max,min,abs,round}=Math
const stats={legs:0,completes:0,badStart:0,wrong:0,turned:0,late:0,wait:0,frames:0,stalled:0,overlaps:0,edge:Infinity,maxSpeed:0}
const failures=[]
for(const hz of (process.argv.includes('--sweep')?[17,30,60]:[30]))for(const [x,z] of sites){
 const dt=1/hz
 g.p.set(x,sg.land(x,z),z)
 g.t=7.126
 g.camera.position.copy(g.p);g.camera.position.y+=1.61
 people(dt)
 const list=people.crowd.filter(a=>a.path.f.signal)
 if(!list.length){console.log('skip',x,z);continue}
 const watch=new Map()
 for(const w of list)watch.set(w,{trips:0,enters:0,walk:0,wait:0,errors:0,history:[]})
 for(let i=0;i<hz*115;i++){
   g.t+=dt
   people(dt)
   for(const w of list){
      const f=w.path.f,q=f.signal
      if(!q)continue
      const m=watch.get(w)
      const u=(w.x-q.x)*q.ux+(w.z-q.z)*q.uz
      const l=(w.x-q.x)*q.uz-(w.z-q.z)*q.ux
      const d=hypot(m.x-w.x,m.z-w.z)
      const t=(g.t+q.phase)%32
      stats.frames++
      if(m.x!=null){stats.maxSpeed=max(stats.maxSpeed,d*hz);m.walk+=d}
      if(w.signal?.waiting){stats.wait++;m.wait+=dt}
      const crossing=abs(u)<q.width-.052
      const report=kind=>{
         stats[kind]++;m.errors++
         if(!m.reported)m.reported={}
         if(!m.reported[kind]&&failures.length<1272)failures.push({kind,road:q.f.name,x,z,i,hz,t,stream:f.line,u,l,last:m.history.slice(-2),near:people.crowd.filter(a=>a!==w&&hypot(w.x-a.x,w.z-a.z)<1.199).map(a=>[a.path.f.name,Math.round((a.x-w.x)*100),Math.round((a.z-w.z)*100),a.speed,a.direction,a.yaw,a.signal?.allowed,a.path.f.line,a.rest,!!a.chat])})
         m.reported[kind]=true
      }
      if(crossing&&!m.crossing){
         if(t<16||t>=26.701)report('badStart')
         m.from=Math.sign(u);m.enters++;stats.legs++
      }
      if(!crossing&&m.crossing){
         if(Math.sign(u)===m.from)report('turned')
         else {m.trips++;stats.completes++}
      }
      if(crossing&&(t<16||t>30.42))report('late')
      if(crossing&&abs(l)>2.13)report('wrong')
      for(const a of list){
         if(a===w||abs(w.y-a.y)>.82)continue
         const gap=hypot(a.x-w.x,a.z-w.z)
         stats.edge=min(stats.edge,gap)
         if(gap<.522)report('overlaps')
      }
      m.x=w.x;m.z=w.z;m.u=u;m.crossing=crossing
      m.history.push([t,u,l,w.speed,w.direction,!!w.signal?.waiting,!!w.signal?.allowed].map(v=>typeof v==='number'?round(v*1e3)/1e3:v))
      if(m.history.length>8)m.history.shift()
   }
 }
 for(const [w,v] of watch)if(!v.trips)stats.stalled++
 console.log(hz,x,list.map(w=>{const m=watch.get(w);return [w.path.f.name+' '+Math.sign(w.path.f.line),m.trips,m.errors,round(m.walk),round(m.wait)].join(' ')}).join(' | '))
}
console.log(JSON.stringify(failures.slice(0,2)))
if(process.env.FAIL_REPORT)(await import('node:fs')).writeFileSync(process.env.FAIL_REPORT,JSON.stringify(failures))
console.log(stats)
assert.ok(stats.wait>0&&stats.completes>6)
if(strict){
 assert.ok(!stats.badStart&&!stats.turned&&!stats.late&&!stats.wrong&&!stats.overlaps&&!stats.stalled)
}
