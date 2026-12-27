// Audit actual mapped junctions, not a rectangular grid. Headless lamp
// placements, bearings and stop bars are shared with the WebGL batches.
import {strict as assert} from 'node:assert'
import {Singapore} from '../cities/singapore/map/data.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {occupied} from '../cities/singapore/streets/kit.js'
import {signalSites,zebraSites} from '../cities/singapore/streets/signals.js'
import {directionCount,installLaneSurvey,laneCount as lanes} from '../cities/singapore/streets/survey.js'
import {signalGap,signalSpeed,meanLane,drivingControls} from '../plugins/traffic/path.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installLaneSurvey(sg)
assert(sg.laneSurvey,'Road/point order no longer matches the OSM traffic companion. Keep mapped records in the master lists or rebake the sidecar.')
assert.equal(sg.ways[135269].laneKey,135269)
const stats={nodes:0,controls:0,approaches:0,divided:0,poles:0,blocked:0,pairs:0,phase:0,zebras:0,mid:0,lanes:0,oneWay:0,behind:0,bad:0,hard:0,minGap:5,maxGap:0}
const errors=[]
const {abs,cos,sin,min,max,round,floor}=Math
const add=(q,error)=>{if(errors.length<10)errors.push([q.f.name,+q.x.toFixed(1),+q.z.toFixed(1),q.f.h,q.primary.side,error])}
const test=(q,l,bus,condition)=>{
 const {ux,uz,x,z,phase}=q
 const v={f:q.f,fx:uz,fz:-ux,rx:ux,rz:uz,speed:bus?13.28:15.39,accel:0,p:{},kind:bus?'bus':'taxi',width:bus?2.51:1.89,length:bus?12.02:4.732}
 let d=condition===0?44.15:condition===1?21.04:13.4
 const controls={bins:new Map([[floor(x/48)+floor(z/48)*4096,[q]]])}
 const base=(condition===0?18:12)+(16-phase+16)%32
 let prev=Infinity
 let stopped=false
 for(let i=0;i<389;i++){
   const t=base+i/60
   v.p.x=x+l*ux-d*uz;v.p.z=z+l*uz+d*ux
   const gap=drivingControls(v,controls,t)
   const clear=signalGap(v,q)
   if(i===0&&condition===0&&!Number.isFinite(gap)){
     add(q,'missed red')
     stats.bad++;break
   }
   if(d<q.stopLine+v.length*.5){
     if(condition===0){add(q,'overrun');stats.bad++}
     break
   }
   if(v.speed===0&&gap<.314){
     const line=d-q.stopLine-.154-v.length*.5
     stats.minGap=min(stats.minGap,line);stats.maxGap=max(stats.maxGap,line)
     stopped=true
     break
   }
   const desired=min(signalSpeed(bus,v.lightGap),bus?14:16,Math.sqrt(max(0,gap)*(bus?4.35:6.47)),max(0,gap)*1.97)
   const accel=min(bus?1.786:2.993,max(bus?-5.94:-8.51,(desired-v.speed)*3.73))
   const rate=(desired<1.4&&v.speed>2?44:13.57)/60
   v.accel+=min(rate,max(-rate,accel-v.accel))
   v.speed=max(0,v.speed+v.accel/60)
   if(desired<.115&&v.speed<.217)v.speed=0
   let step=v.speed/60
   if(v.redLight&&step>max(0,v.lightGap)){
      step=max(0,v.lightGap)
      if(v.speed>.71)stats.hard++
      v.speed=v.accel=0
   }
   d-=step;prev=clear
 }
 if(!stopped&&!condition){stats.bad++;add(q,'did not stop')}
}
const at=performance.now()
for(const tile of sg.blocks.values()){
 const nodes=tile.points.filter(p=>p.type===25)
 const {list,posts}=signalSites(sg,tile)
 stats.nodes+=nodes.length;stats.controls+=new Set(list.filter(q=>q.pt.type===25).map(q=>q.pt)).size;stats.approaches+=list.length
 stats.poles+=posts.length
 if(process.argv.includes('--zebra'))stats.zebras+=zebraSites(sg,tile).length
 for(const p of posts)if(sg.inside(p.x,p.z)||occupied(sg,p.x,p.z,.164,false))stats.blocked++
 for(const q of list){
   if(q.midblock)stats.mid++
   if(q.oneWay)stats.oneWay++
   else stats.divided++
   if(abs(q.primary.d)<q.width+.27)stats.behind++
   for(const r of list)if(r!==q&&r.pt===q.pt&&abs(r.ux*q.ux+r.uz*q.uz)<.293){
      stats.pairs++
      if(q.phase===r.phase){stats.phase++;add(q,'phase')}
   }
   stats.arrows=(stats.arrows||0)+(q.arrows?.length||0)
   if(q.pt.type===26)stats.otherLights=(stats.otherLights||0)+1
   const n=directionCount(q.f,q.forward)
   const observed={...q,chain:[...q.chain]}
   for(let rank=0;rank<n;rank++){
     stats.lanes++
     for(let k=0;k<3;k++)test(observed,meanLane({laneCount:lanes,directionCount},q.f,rank,q.forward),rank===0,k)
   }
 }
}
console.log(stats,'ms',round(performance.now()-at),errors)
assert.equal(stats.bad+stats.blocked+stats.behind+stats.phase,0)

