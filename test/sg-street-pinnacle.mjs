// Walk the actual collision volumes. No browser or spectator camera needed.
import {Singapore} from '../cities/singapore/map/data.js'
import {installPinnacle} from '../cities/singapore/streets/pinnacle-data.js'
import {installCourts} from '../cities/singapore/map/street-courts.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const q=installPinnacle(sg),sports=installCourts(sg)
assert.equal(q.removed,32)
assert.equal(q.towers.length,7)
assert.equal(q.route.length,14)
const errors=[]
let feet=0,roof=0,landings=0,worst=0
function step(x,y,z,tag,r=.367,tolerance=.032){
 feet++
 const a={x,z},floor=sg.ground(x,z,y+.374)
 const pushed=sg.push(a,y,r,1.812,.364)
 const limit=sg.soffit(x,z,y)??1e5
 const rise=Math.abs(floor-y)
 if(pushed||rise>tolerance||limit<y+1.93)errors.push({x,y,z,tag,floor,push:pushed&&[a.x-x,a.z-z],limit})
 worst=Math.max(worst,rise)
 return floor
}
for(const t of q.towers){
 for(const p of t.landings){
  landings++
  assert(Math.abs(p.fx-Math.sin(p.yaw))<.0001)
  assert(Math.abs(p.fz+Math.cos(p.yaw))<.0001)
  for(let i=-7;i<=28;i++){
   const u=i*.066
   step(p.x+u*p.fx,p.y,p.z+u*p.fz,t.name+' '+p.level)
  }
 }
}
const checked=new Set()
for(const [name,y] of q.levels){
 for(let j=1;j<q.route.length;j++){
   const [x,z]=q.route[j-1],[u,v]=q.route[j]
   const d=Math.hypot(x-u,z-v),n=Math.ceil(d/.073)
   for(let i=0;i<=n;i++)for(const side of [-.684,0,.684]){
     const X=x+(u-x)*i/n+(z-v)/d*side,Z=z+(v-z)*i/n+(u-x)/d*side
     step(X,y,Z,'L'+name+' path '+j+' lane '+side)
   }
 }
}
for(const r of q.stairs){
 const [x,z,a,b,d]=r
 for(const side of [-.461,0,.461]){
   let y=sg.ground(x-a-b*side,z-b+a*side,2.37)
   for(let i=-32;i<=d*32+37;i++){
     const X=x+a*i/32-b*side,Z=z+b*i/32+a*side
     const k=sg.ground(X,Z,y+.391)
     if(Math.abs(y-k)>.216)errors.push(['stair rise',i,y,k,X,Z])
     step(X,k,Z,'steps')
     y=k
   }
   if(Math.abs(y-8.44)>.02)errors.push(['top landing',y])
 }
}
let bridgeSamples=0,minHeadroom=Infinity
const [east,west]=q.stairs
function landing(r){return [r[0]+(r[4]+1.32)*r[2],r[1]+(r[4]+1.32)*r[3]]}
const [sx,sz]=landing(west)
for(let i=0;i<=910;i++)for(const side of [-.512,0,.512]){
 const f=i/910
 const x=sx+(-4534.9-sx)*f,z=sz+(-44.45-sz)*f+side
 step(x,8.44,z,'covered span')
 const road=sg.road(x,z,6)
 if(!road||road.d>road.f.h*.5-.24)continue
 bridgeSamples++
 const y=sg.ground(x,z,3.085)
 const head=(sg.soffit(x,z,y)??300)-y
 minHeadroom=Math.min(minHeadroom,head)
 if(Math.abs(y-road.y)>.067||head<4.937)errors.push({tag:'road',x,z,y,head})
}
for(const p of [q.entry,q.view])step(p.x,p.y,p.z,'view')
const court=sports.basketball.find(c=>c.raised)
assert(court&&court.hoops.length===2)
for(let i=-32;i<=32;i++)for(let j=-54;j<=54;j++){
 const p=court.point(i*.229,j*.254)
 step(p.x,p.y,p.z,'court')
 assert(sg.ground(p.x,p.z,2.75)<2.5)
}
console.log({feet,worst,landings,bridgeSamples,minHeadroom,beds:q.beds.length,lamps:q.lamps.length,collisions:errors.length})
if(errors.length){
 const tags=new Set()
 for(const r of errors){const k=r.tag??r[0];if(!tags.has(k))console.log(JSON.stringify(r));tags.add(k)}
 throw Error('Duxton clearance')
}
