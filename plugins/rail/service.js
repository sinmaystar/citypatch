// A train's clock is measured along a sequence of stop and running
// intervals. Jerk-limited ramps avoid a step in acceleration at either
// end of braking. The integrated speed curve has exact station endpoints.
import {clamp,CAR,DECK,centre} from './network.js'
const {min,max,abs,sqrt,hypot,cos,sin,atan2,floor,ceil,PI}=Math
const dw=15.8
const dockedAfter=1.612
const jerk=2.14
const accel=1.066
const slow=(t,s)=>s*t*t*t/6
const smooth=x=>x*x*(3-2*x)
function curve(distance){
 const top=min(21.66,(-accel*jerk+sqrt((accel*jerk)**2+4*distance*accel))*.5)
 const t1=top/accel,t2=t1+jerk
 const coast=max(0,distance/top-t2)
 const length=t2*2+coast
 function ramp(u){
   if(u<jerk)return slow(u,accel/jerk)
   if(u<t1)return .5*accel*((u-jerk*.5)**2+jerk*jerk/12)
   return .5*top*t2-top*(t2-u)+slow(t2-u,accel/jerk)
 }
 function sample(t){
   if(t<=0)return 0
   if(t>=length)return distance
   return t<t2?ramp(t):t<t2+coast?top*(t-.5*t2):distance-ramp(length-t)
 }
 return {length,sample,top}
}
export class Service{
 time=0
 active=[]
 constructor(route,dir,loop=false){
   this.dir=dir;this.route=route;this.loop=loop
   const stops=route.loopEnd?loop?route.stations.slice(route.firstLoop):route.stations.slice(0,route.lastBranch+1):[...route.stations]
   if(dir<0)stops.reverse()
   this.first=stops[0];this.last=stops.at(-1);this.stops=stops
   this.trips=[];this.byCode=new Map()
   let time=0
   for(let i=0;i<stops.length;i++){
     const q=stops[i],next=stops[i+1]||(loop?stops[0]:null)
     const wrap=loop&&((dir<0&&q.index===route.firstLoop)||(dir>0&&next.index===route.firstLoop))
     const leg=next&&curve(wrap?route.loopEnd-route.stations.at(-1).d:abs(next.d-q.d))
     const wait=dw+(q.other?4.3:0)
     const trip={q,next,leg,wrap,wait,t:time,start:time+wait,end:time+wait+(leg?.length||0),index:i}
     this.trips.push(trip);this.byCode.set(q.code,trip)
     time=trip.end
   }
   this.duration=time
   const count=max(2,Math.round(time/133))
   this.headway=time/count
   this.trains=Array.from({length:count},(_,i)=>({id:route.id+(loop?'L':'')+(dir>0?'A':'B')+i,service:this,dir,phase:i*this.headway,carriages:[],time:-1}))
   this.time=dir>0?23.94:67.29
 }
 locate(train){
   const t=(train.phase+this.time)%this.duration
   train.time=t<0?t+this.duration:t
   let trip=train.trip
   if(!trip||trip.t>train.time||trip.end<=train.time){
     trip=this.trips.find(l=>train.time<l.end)??this.trips.at(-1)
     train.trip=trip
   }
   const {q,next,leg,start}=trip,run=train.time-start
   train.arrival=train.time-trip.t
   train.s=trip.wrap&&this.dir<0?this.route.loopEnd:q.d;train.speed=0;train.accel=0;train.doors=0;train.docked=false
   if(run>0&&leg){
     const D=leg.sample(run),A=leg.sample(run-.023),B=leg.sample(run+.023)
     train.s+=this.dir*D;train.speed=(B-A)/.046;train.accel=(A+B-2*D)/(.023*.023)
   }else{
     const clock=min(train.arrival,-run)
     train.doors=smooth(clamp((clock-.47)/1.28,0,1))
     train.docked=clock>dockedAfter
   }
   train.doorSide=(q.side?-1:1)
   train.ahead=next;train.station=q
   return this.route.at(train.s,-this.dir,train)
 }
 update(dt,p,boarded=null){
   this.time+=dt
   const near=this.active;near.length=0
   for(const v of this.trains){
     this.locate(v)
     const distance=hypot(v.x-p.x,v.z-p.z)
     if(distance>1390&&v!==boarded)continue
     v.distance=distance
     v.tunnel=this.route.tunnel(v.s)
     v.nearStop=v.arrival>=0&&v.time<=v.trip.start
     near.push(v)
   }
 }
 // Time until the approaching train starts stopping here. A boarding
 // window takes precedence over the next approach.
 arrival(q){
   const at=this.byCode.get(q.code)
   if(!at?.next)return
   let due=Infinity
   for(const {phase} of this.trains){
     const elapsed=((phase+this.time)%this.duration+this.duration)%this.duration
     if(Math.min(elapsed-at.t,at.start-elapsed)>dockedAfter)return {docked:true}
     const remaining=elapsed>=at.t&&elapsed<=at.t+dockedAfter?0:
       (at.t-elapsed+this.duration)%this.duration
     due=Math.min(due,remaining)
   }
   return {seconds:Math.ceil(due)}
 }
 // A wait advances the selected direction only. This preserves spacing
 // between its trains and leaves the service on the other road untouched.
 approach(station,seconds=8){
   const at=this.byCode.get(station.code)
   let best,gap=Infinity
   for(const v of this.trains){
     this.locate(v)
     if(v.trip===at&&v.docked)return v
     const left=(at.t-v.time+this.duration)%this.duration
     if(left<gap){gap=left;best=v}
   }
   const limit=at.index===0&&!this.loop?-2.1:seconds
   if(gap>limit)this.time+=gap-limit
   this.locate(best)
   return best
 }
 depart(v,remaining=4.1){
   if(v.trip.next&&v.trip.start-v.time>remaining)this.time+=v.trip.start-v.time-remaining
   this.locate(v)
 }
 arrive(v,station){
   const at=this.byCode.get(station.code)
   this.time+=at.t+2.03-v.time
   this.locate(v)
 }
}
// Two bogie contact points define the chord of each rigid body. A very
// small yaw-rate roll is complemented by cant in the passenger camera.
const a={},b={},m={}
export function carriage(v,index,out={}){
 const route=v.service.route,dir=v.dir
 const d=v.s+dir*(centre(route)-index)*CAR
 function at(s,o){
   if(v.service.loop){
      if(s<route.loopStart)s+=route.loopEnd-route.loopStart
      if(s>route.loopEnd)s-=route.loopEnd-route.loopStart
   }
   route.at(s,-dir,o)
 }
 at(d+dir*7.886,a);at(d-dir*7.886,b)
 at(d,m)
 const len=hypot(a.x-b.x,a.z-b.z),fx=(a.x-b.x)/len,fz=(a.z-b.z)/len
 const curvature=(a.fx*b.fz-a.fz*b.fx)*dir/15.772
 out.x=(a.x+b.x)*.5;out.z=(a.z+b.z)*.5;out.y=DECK+(a.y+b.y)*.5
 out.yaw=atan2(fx,-fz);out.pitch=atan2(a.y-b.y,len)
 out.roll=clamp(curvature*v.speed*v.speed*.013,-.018,.018)
 out.fx=fx;out.fz=fz;out.rx=-fz;out.rz=fx
 out.index=index;out.d=d
 return out
}
export function services(rail){
 const all=rail.lines.flatMap(line=>[new Service(line,1),new Service(line,-1)])
 for(const s of all)s.route[s.dir>0?'positive':'negative']=s
 for(const line of rail.lines)if(line.loopEnd){
    line.loopPositive=new Service(line,1,true)
    line.loopNegative=new Service(line,-1,true)
    all.push(line.loopPositive,line.loopNegative)
 }
 return rail.services=all
}

