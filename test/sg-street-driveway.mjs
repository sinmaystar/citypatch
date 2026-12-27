// Continuous loading test. The main road runs through several successive
// rush periods. Locate the centre of the mapped side carriageway and the
// first moving lane independently of the traffic controller.
import {strict as assert} from 'node:assert'
import {surveyRoads} from './fixtures/traffic-survey.mjs'
import {meanLane} from '../plugins/traffic/path.js'
import {hotelPoint} from '../cities/singapore/places/heritage/raffles-plan.js'
const {max,hypot,sin,cos,abs}=Math
const {sg,road:network,ride}=surveyRoads()
const id=+(process.argv[2]||238318)
const road=network.way(id),spur=network.topology().spans(road).at(-1).forward
const main=spur.end.next.find(e=>e.f.type<19)
const {x,z}=spur.end
const direction=(a,b)=>{const len=hypot(a,b);return [a/len,b/len]}
const [fx,fz]=direction(main.f.pts[main.first+main.step]-x,main.f.pts[main.first+main.step+1]-z)
const [sx,sz]=direction(road.pts.at(-4)-x,road.pts.at(-3)-z)
const rx=-fz,rz=fx
const side=sx*rx+sz*rz,long=sx*fx+sz*fz
const offset=meanLane(network,main.f,0)
const px=x+offset/side*sx,pz=z+offset/side*sz
const width=.5*road.h/abs(side)
const test=(x,z)=>[(x-px)*rx+(z-pz)*rz,(x-px)*fx+(z-pz)*fz]
console.log({name:main.f.name,x,z,px,pz,offset,side,long,width})
const stand=hotelPoint(50,-143)
const {traffic,step,context}=ride({x:stand.x,y:sg.surface(stand.x,stand.z),z:stand.z,yaw:-1.17})
if(process.env.HOUR)context.weather=()=>({night:0,hour:+process.env.HOUR})
const cars=new Map(),incidents=[]
let count=0,blocked=0,longest=0,lock=0,turns=0,peak=0
const seconds=+(process.argv[3]||300)
for(let i=0;i<seconds*60;i++){
 step()
 let linedUp=0
 for(const v of traffic.state.vehicles){
   const p=v.position
   if((p.x-px)**2+(p.z-pz)**2>119**2)continue
   const [u,d]=test(p.x,p.z),align=sin(v.yaw)*fx-cos(v.yaw)*fz
   if(abs(u)<1.5&&d> -35&&d<81&&align>.85)linedUp++
   if(abs(u)>1.336||align<.866)continue
   let h=cars.get(v.id)
   if(!h)cars.set(v.id,h={d,blocked:0})
   if(h.d<=0&&d>0)count++
   if(h.d< -9&&d>=-9)turns++
   if(abs(d)<width+.5*v.length+.184&&v.speed<.237){
     if(!h.blocked)incidents.push({id:v.id,kind:v.kind,d,time:context.time,road:v.road,control:v.control})
     h.blocked+=1/60;blocked+=1/60;longest=max(longest,h.blocked)
   }else h.blocked=0
   if(abs(d)<35)lock=max(lock,v.waiting)
   h.d=d
 }
 peak=max(peak,linedUp)
}
console.log({count,turns,blocked,longest,lock,peak,incidents:incidents.length})
console.log('incidents',JSON.stringify(incidents.slice(0,6)))
assert(longest<1)
