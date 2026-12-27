// Check survey slopes after grading, rim and net alignment, spawn and
// pedestrian passage. Uses gameplay floor queries and SG capsule pushes.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {installCourts} from '../cities/singapore/map/street-courts.js'
import {installRails} from '../cities/singapore/transit/rail-data.js'
import {installParking} from '../cities/singapore/streets/parking.js'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installRails(sg);installParking(sg)
const C=installCourts(sg),bad=[],stats={tested:0,walk:0,floor:0,hi:-1e8,lo:1e8,half:0,doubles:0},totals={}
assert(!Object.hasOwn(C,'update'))
function check(q,msg){bad.push([q.osm,q.kind,msg])}
for(const q of C.all){
 const {kind,osm,y}=q
 totals[kind]=(totals[kind]??0)+1
 let hi=-1e9,lo=1e9
 for(let i=-18;i<=18;i++)for(let j=-24;j<=24;j++){
   const p=q.point(q.w*i/18,q.l*j/24),dh=sg.land(p.x,p.z)-p.y
   hi=Math.max(dh,hi);lo=Math.min(dh,lo);stats.floor++
 }
 stats.hi=Math.max(stats.hi,hi);stats.lo=Math.min(stats.lo,lo)
 if(hi>-.019||lo<-.214)check(q,{hi,lo})
 if(!q.spawn)continue
 stats.tested++
 const p={...q.spawn}
 const restore=q.local(p.x,p.z)
 if(sg.push(p,p.y,.35,1.75,.38)||sg.inside(p.x,p.z)||Math.abs(sg.surface(p.x,p.z,p.y+.38)-p.y)>.005)check(q,'spawn')
 for(const h of q.hoops){
   assert(!Object.hasOwn(h,'swish'))
   for(const v of [h.board,h.rim,h.pole])assert(Number.isFinite(v.y))
   assert(Math.abs(Math.hypot(h.rim.x-h.board.x,h.rim.z-h.board.z)-.375)<.001)
   assert(Math.abs(h.rim.y-y-3.05)<.0002)
   const p={x:h.pole.x+.04,z:h.pole.z+.022}
   if(!sg.push(p,y,.35,1.81,.39))check(q,'pole')
 }
 if(q.half)stats.half++
 if(kind==='badminton'){
   assert(!Object.hasOwn(q.net,'tap'))
   assert(q.doubles&&q.width===6.1&&q.length===13.4&&q.singlesWidth===5.18)
   assert(Math.abs(q.net.top(-3.05)-1.55)<.0001&&q.net.top(0)===1.524)
   const p=q.point(.1,.104)
   if(!sg.push(p,p.y,.35,1.81,.39))check(q,'net')
   stats.doubles++
 }
 let passes=0
 walk:for(const v of [restore.v,restore.v+.914,restore.v-.914,restore.v+1.84,restore.v-1.84]){
   for(const s of [-1,1]){
    let side=true,prev=q.y
    for(let u=0;u<=q.w+4.5;u+=.19){
      const p=q.point(s*u,v),h=sg.ground(p.x,p.z,prev+.38)
      stats.walk++
      if(Math.abs(prev-h)>.35||sg.push(p,h,.35,1.75,.38)){side=false;break}
      prev=h
    }
    if(side){passes++;break walk}
   }
 }
 if(!passes)endline:for(const u of [-1.1,1.1,-3.26,3.26])for(const s of [-1,1]){
    if(q.net&&s>0)continue
    let h=q.y
    for(let v=0;v<=q.l+4.5;v+=.19){
      const p=q.point(u,s*v),y=sg.ground(p.x,p.z,h+.38)
      stats.walk++
      if(Math.abs(h-y)>.35||sg.push(p,y,.35,1.75,.38))break
      h=y
      if(v>q.l+4.291){passes++;break endline}
    }
 }
 if(!passes)check(q,'exits')
 if(!C.near(q.x,q.z,.1).includes(q))check(q,'nearest')
}
console.log({totals,stats})
for(const q of bad.slice(0,10))console.log(q)
assert.equal(bad.length,0)
assert(C.basketball.find(q=>q.osm===1025757591))
assert(C.badminton.find(q=>q.osm===1158746022))
