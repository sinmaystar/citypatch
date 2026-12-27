import {measureCast} from './support/measure-cast.js'
// Check the actual map, six board/exit transitions, complete sailing loops
// and a repeatable window of simultaneous traffic. No renderer or network.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {wave} from '../cities/singapore/render/waves.js'
import {attachQuays} from '../cities/singapore/streets/quays.js'
import {layer} from '../cities/singapore/layers/harbour.js'
import {transitTest} from '../plugins/transit/test/context.mjs'
import {craft} from '../plugins/transit/sailing.js'
import {shippingPlan} from '../plugins/transit/routes.js'
import {local} from '../cities/singapore/places/bay/spectra-plan.js'
import service from '../cities/singapore/plugins/transit.json' with {type:'json'}
import cranes from '../cities/singapore/transit/marine-cranes.json' with {type:'json'}
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
attachQuays(sg)
const guests=measureCast(sg)
const harbour=layer(sg)
const {routes,moorings}=service.config
const {lines,objects}=shippingPlan(routes,moorings)
const {abs,max,min,hypot,atan2,sin,cos}=Math
let boarded=0
for(const line of lines)for(const {dock:q,next} of line.stops){
 const y=sg.surface(q.ax,q.az)
 assert(y>.346&&!sg.inside(q.ax,q.az),'Invalid berth '+q.name)
 const before=guests()
 const {api,player,camera,tick,checkpoints}=transitTest({
   routes,moorings,layer:harbour,ground:(x,z)=>sg.surface(x,z),water:(x,z)=>sg.water(x,z),land:(x,z)=>sg.land(x,z),wave
 })
 Object.assign(player,{x:q.ax,y,z:q.az})
 tick(1/60)
 assert.match(api.near().text,/候船|搭乘/)
 api.near().fn()
 for(let i=0;i<560&&api.state.phase!=='aboard';i++)tick(1/60)
 assert.equal(api.state.pier,q.name)
 assert.equal(player.visible,false)
 for(let i=0;i<320;i++){
   tick(1/60)
   assert(api.eye(camera))
   assert(camera.position.y>1&&camera.position.y<6)
   assert(hypot(camera.position.x-player.x,camera.position.z-player.z)<6)
 }
 assert(guests()>before)
 assert.match(api.near().text,/直接到站/)
 api.near().fn()
 assert.equal(api.state.phase,'ashore')
 assert(player.visible&&player.y>.32)
 assert(hypot(next.ax-player.x,next.az-player.z)<.08)
 assert.equal(checkpoints.at(-1).name,next.name)
 assert.equal(api.record().to,next.id)
 boarded++
}
assert.equal(boarded,6)
let scanned=0,minHeight=99,ceilSpot,prismBody=Infinity,prismWake=Infinity,stageMargin=Infinity
// Signed distance below the V-shaped equipment envelope. Include the
// entire foam mesh even though the outermost rows fade to transparent.
function checkStage(x,z,wake=false){
 const {u,v}=local(x,z),d=hypot(u,v)
 const gap=max(abs(u)-78,(abs(u)*.96-9.2-v)/hypot(.96,1),v-116)
 stageMargin=min(stageMargin,gap)
 if(wake)prismWake=min(prismWake,d)
 else prismBody=min(prismBody,d)
 assert(gap>0,'Inside Spectra water equipment '+[u,v,wake])
}
const wakePose={}
for(const line of lines){
 const [length,width,height]=craft[line.kind]
 const size=line.kind==='ship'?1.219:line.kind==='launch'?1.161:1
 let maxTurn=0,maxAccel=0,peak=0
 const v={phase:0},step=1/60
 line.time=0;line.frame(v)
 for(let t=step;t<=line.duration+step;t+=step){
   const {x,z,yaw,speed}=v
   line.time=t;line.frame(v)
   const dx=hypot(v.x-x,v.z-z)
   if(line.kind==='bumboat'&&abs(v.x+2730)<246&&abs(v.z+1069)<246){
     for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)checkStage(v.x+.5*(length*v.fx*a-width*v.fz*b),v.z+.5*(length*v.fz*a+width*v.fx*b))
     for(let i=0;i<53;i++){
       const age=i/52,aft=(length+13+v.speed*5.65)*(age*.525+age*age*.475),d=.48*length-aft
       let t=min(1,max(0,(aft-.66*length)/(1.04*length)));t=t*t*(3-2*t)
       const q=line.pos(v.s+d,wakePose),h=.603*width+.415*aft+1.6
       for(let b=-1;b<=1;b++)checkStage((v.x+d*v.fx-h*v.fz*b)*(1-t)+(q.x-h*q.fz*b)*t,(v.z+d*v.fz+h*v.fx*b)*(1-t)+(q.z+h*q.fx*b)*t,true)
     }
   }
   peak=max(peak,dx)
   maxTurn=max(maxTurn,abs(atan2(sin(v.yaw-yaw),cos(v.yaw-yaw)))/step)
   maxAccel=max(maxAccel,abs(v.speed-speed)/step)
 }
 assert(peak<line.rate*step+.021)
 assert(maxTurn<.72)
 assert(maxAccel<1.561)
 // Four corners and beam samples, including both sides of the waterline.
 for(let i=0;i<line.table.length;i+=5){
   const a=line.table,x=a[i+1],z=a[i+2],fx=a[i+3],fz=a[i+4]
   for(const u of [-.5,0,.5])for(const b of [-.5,.5]){
     const X=x+size*(length*u*fx-width*b*fz),Z=z+size*(length*u*fz+width*b*fx)
     const y=sg.land(X,Z)
     const obstruction=sg.inside(X,Z)
     assert(y<-.15&&(!obstruction||(obstruction.baseY??0)+(obstruction.bot??0)>height+.101),'Stranded '+line.name+' '+[X,Z,y])
     assert(!(abs(X-860)<127&&abs(Z-830)<127),'Offshore base')
     assert(!(abs(X)<324&&abs(Z)<324),'Campaign')
     if(sg.surface(X,Z)>.0){
       const top=sg.surface(X,Z)
       const trim=abs(X+3300)<36&&abs(Z+1279)<35?.611:.919
       assert(top-trim>height+.101,'Headroom '+line.name+' '+[X,Z,top-trim])
       if(top-trim<minHeight){minHeight=top-trim;ceilSpot=[X,Z]}
     }
     scanned++
   }
 }
 console.log(line.name,Math.round(line.length)+' m',Math.round(line.duration)+' s','max speed delta',maxAccel.toFixed(3),'max yaw rate',maxTurn.toFixed(3))
}
// Separating axes for two rotating decks.
function overlaps(a,b){
 const x=a.x-b.x,z=a.z-b.z
 if(abs(x)>329||abs(z)>329)return false
 for(const v of [a,b])for(const k of ['r','f']){
   const u=v[k+'x'],w=v[k+'z']
   const p=abs(x*u+z*w)
   const radius=o=>abs(o.fx*u+o.fz*w)*o.length*.5+abs(o.rx*u+o.rz*w)*o.width*.5
   if(p>radius(a)+radius(b))return false
 }
 return true
}
const moving=objects.filter(v=>v.line)
const seconds=+(process.argv[2]||1800)
for(let t=0;t<seconds;t+=.5){
 for(const c of lines)c.time=t
 for(const v of moving)v.line.frame(v)
 for(const a of moving)for(const b of objects){
   if(b.id<=a.id)continue
   if(overlaps(a,b))throw Error('Crossed '+[t,a.id,b.id,a.line?.name,b.line?.name,a.x,a.z])
 }
}
assert(prismBody>63&&prismWake>39&&stageMargin>23)
console.log({boarded,prismBody,prismWake,stageMargin,scanned,minHeight,ceilSpot,seconds,moving:moving.length,total:objects.length,cranes:cranes.length})
