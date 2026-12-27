// All car spaces checked against the same terrain and service roads
// used by traffic. Do not use temporary points from the rendered atlas.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {installCourts} from '../cities/singapore/map/street-courts.js'
import {installRails} from '../cities/singapore/transit/rail-data.js'
import {installParking,parkedPose} from '../cities/singapore/streets/parking.js'
import {installPlatforms} from '../cities/singapore/streets/layout.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
const {max,min,hypot,sin,cos,abs}=Math
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installRails(sg);installPlatforms(sg)
const start=performance.now()
const index=installParking(sg)
console.log('index',index.lots.length,'areas',index.count,'bays',Math.round(performance.now()-start),'ms')
installCourts(sg)
const worst={ground:0,contact:0,approach:0,normal:0},issues={}
function note(t,b,more=''){
 if(!issues[t]){console.log('Issue',t,b.lot?.osm,b.x,b.z,more);issues[t]=0}
 if(process.argv.includes('--detail'))console.log('Defect',t,b.lot?.osm,b.x,b.z,more)
 issues[t]++
}
function hit(a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 const c=abs(cos(a.yaw-b.yaw)),s=abs(sin(a.yaw-b.yaw))
 const touches=(t,u)=>abs(dx*cos(t.yaw)+dz*sin(t.yaw))*2<t.width+u.width*c+u.length*s-.114&&abs(dx*sin(t.yaw)-dz*cos(t.yaw))*2<t.length+u.length*c+u.width*s-.114
 return touches(a,b)&&touches(b,a)
}
let tested=0
for(const lot of index.lots){
 if(lot.gate){
   const gate=lot.gate
   const a=sg.road(gate.x,gate.z,12)
   if(!a||a.d>1.57)note('entrance',gate,a?.d)
 }
 for(const s of lot.slots){
   const {x,z,y,yaw,width,length}=s
   const u=cos(yaw),v=sin(yaw)
   if(!index.inside(x,z))note('off pavement',s)
   if(!Number.isFinite(y+width+length+yaw)||width<2.39||length<4.785)note('shape',s)
   const h=sg.surface(x,z,y+1)
   const gap=abs(h-y)
   worst.ground=max(worst.ground,gap)
   if(gap>.035||h<.14)note('grade',s,gap)
   if(sg.inside(x,z))note('buried',s)
   const other=index.near(x,z,6.4,false)
   if(!other.includes(s))note('index',s)
   for(const q of other)if(q!==s&&hit(s,q))note('overlap',s)
   if(lot!==s.lot)note('parent',s)
   const t=length*.5+3.09
   const endX=x+v*t,endZ=z-u*t
   const a=sg.road(endX,endZ,7)
   if(!a||a.d>1.26||a.f.type!==19)note('aisle',s,a?.d)
   else worst.approach=max(worst.approach,a.d)
   // Forward sweep of a large car. Include the back corners, aisle and
   // turn-in strip rather than checking only the centre of each slot.
   for(const m of [-.96,.96]){
     let last=null
     for(const d of [-2.3,-1.1,0,1.27,2.34,3.57,4.89,5.68,6.72]){
       const X=x+m*u+d*v,Z=z+m*v-d*u
       if(sg.inside(X,Z))note('egress wall',s,[X,Z])
       const Y=sg.surface(X,Z,y+1.5)
       if(last!=null&&abs(Y-last)>.434)note('step',s,[X,Z,Y-last])
       last=Y
     }
   }
   const spec=garage[tested%garage.length]
   const q=parkedPose(sg,s,spec)
   for(const r of [-spec.track*.5,spec.track*.5])for(const t of [-spec.frontZ,-spec.rearZ]){
       const Y=q.y+t*sin(q.pitch)+r*sin(q.roll)*cos(q.pitch)
       const X=x+r*u+t*v,Z=z+r*v-t*u
       const floor=sg.surface(X,Z,Y+1.5)
       const error=abs(floor-Y)
       if(error>.074)note('wheel',s,[spec.id,error])
       worst.contact=max(worst.contact,error)
   }
   if(max(abs(q.pitch),abs(q.roll))>.18)note('crossfall',s,[q.pitch,q.roll])
   worst.normal=max(worst.normal,abs(q.pitch),abs(q.roll))
   tested++
 }
}
console.log('Checked',tested,'bays, worst',worst,'issues',issues)
assert.equal(tested,index.count)
assert.ok(tested>=40000&&index.lots.length>690)
assert.deepEqual(issues,{})

