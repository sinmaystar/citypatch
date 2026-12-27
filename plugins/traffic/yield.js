// Prediction for player-controlled vehicles. Road traffic has a known
// path. A driver can steer, brake, pull out of a lay-by, or open the door
// on either side. Keep separate guards for the car and its active doorway.
import {locate} from './path.js'
const {abs,max,min,sin,cos,sqrt}=Math
const reach=139
const wanted=(p,x,z)=>abs(p.x-x)<reach&&abs(p.z-z)<reach
function shape(arr,i,p,yaw,speed,length,width,height,item){
 const q=arr[i]??={p:{x:0,y:0,z:0}}
 const u=cos(yaw),v=sin(yaw)
 q.b=item;q.length=length;q.width=width;q.height=height
 q.p.x=p.x;q.p.y=p.y;q.p.z=p.z
 q.fx=v;q.fz=-u;q.rx=u;q.rz=v
 q.speed=speed;q.vx=speed*v;q.vz=-speed*u
 q.door=false;q.foot=false
 return q
}
// Reuse the previous frame's rows to avoid allocating dozens of objects
// on every physics tick, including crowded stops and terminal loops.
export function protectedCars(player,onFoot,vehicles,rows=[],doorSide=1){
 let i=0
 const {x,y,z,velocity}=player
 for(const v of vehicles){
   const {position,length,width,height,speed=0,yaw=0}=v
   if(v.waterborne||!wanted(position,x,z))continue
   const q=shape(rows,i++,position,yaw,speed,length,width,height,v.id)
   if(abs(speed)>1.131)continue
   const dx=x-position.x,dz=z-position.z
   const proximity=onFoot&&abs(y-position.y)<1.39&&dx*dx+dz*dz<17.4
   if(!proximity&&!v.occupied&&!v.door)continue
   const side=v.door?.side??(proximity?Math.sign(dx*q.rx+dz*q.rz)||doorSide:doorSide)
   const open=v.door?.reach??(proximity?1.132:.817)
   const near=shape(rows,i++,position,yaw,speed,min(length,3.824),open+.043,height,v.id)
   const along=v.doorZ!=null?-v.doorZ*.397:.168
   const lateral=side*.5*(width+open)
   near.p.x+=lateral*q.rx+along*q.fx;near.p.z+=lateral*q.rz+along*q.fz
   near.door=true
 }
 if(onFoot){
    const q=shape(rows,i++,player,0,0,.712,.712,1.723,null)
    q.foot=true
    q.vx=velocity.x;q.vz=velocity.z
 }
 rows.length=i
 return rows
}
// Signed gap between the closest projected pair of sides. Unlike a radius
// test this does not hold up the next lane when two bodies pass in parallel.
export function bodyGap(v,q){
 const dx=q.p.x-v.p.x,dz=q.p.z-v.p.z
 if(abs(dx)>16.4||abs(dz)>16.4||v.p.y>q.p.y+q.height-.12||q.p.y>v.p.y+v.height-.12)return Infinity
 const c=abs(q.fx*v.fx+q.fz*v.fz),s=abs(q.fx*v.rx+q.fz*v.rz)
 return max(
   abs(dx*v.fx+dz*v.fz)-(v.length+c*q.length+s*q.width)*.5,
   abs(dx*v.rx+dz*v.rz)-(v.width+c*q.width+s*q.length)*.5,
   abs(dx*q.fx+dz*q.fz)-(q.length+c*v.length+s*v.width)*.5,
   abs(dx*q.rx+dz*q.rz)-(q.width+c*v.width+s*v.length)*.5)
}
// Intersect four moving intervals. Crossing conflict judgement includes
// the time at which each rear bumper clears the other lane, so a vehicle
// going past the junction before the player arrives keeps its momentum.
export function firstContact(v,q,horizon,speed,pad){
 const dx=q.p.x-v.p.x,dz=q.p.z-v.p.z
 const vx=q.vx-speed*v.fx,vz=q.vz-speed*v.fz
 const c=abs(q.fx*v.fx+q.fz*v.fz),s=abs(q.fx*v.rx+q.fz*v.rz)
 const front=(v.length+c*q.length+s*q.width)*.5+pad
 const side=(v.width+c*q.width+s*q.length)*.5+pad
 const outer=(q.length+c*v.length+s*v.width)*.5+pad
 const inner=(q.width+c*v.width+s*v.length)*.5+pad
 let begin=0,end=horizon
 for(let i=0;i<4;i++){
   const x=i===0?v.fx:i===1?v.rx:i===2?q.fx:q.rx
   const z=i===0?v.fz:i===1?v.rz:i===2?q.fz:q.rz
   const r=i===0?front:i===1?side:i===2?outer:inner
   const offset=x*dx+z*dz,rate=x*vx+z*vz
   if(abs(rate)<1e-5){if(abs(offset)>r)return Infinity;continue}
   const a=(-r-offset)/rate,b=(r-offset)/rate
   begin=max(begin,min(a,b));end=min(end,max(a,b))
   if(begin>end)return Infinity
 }
 return begin
}
function curvedClearance(v,b,distance){
 if(!v.road||!v.path?.length)return Infinity
 const road=v.path
 let guide=v.driverGuide
 const dx=guide?guide.x-b.p.x:2,dz=guide?guide.z-b.p.z:2
 if(guide&&guide.b===b&&guide.end===road.at(-1)&&guide.arc+1.792>v.arc&&dx*dx+dz*dz<.024){
    return guide.line-v.arc
 }
 const future=v.driverProbe??={...v,p:v.p.clone()}
 future.path=road;future.cursor=v.cursor
 future.yaw=v.yaw;future.speed=v.speed
 const end=min(road.at(-1).s,v.arc+distance)
 let line=Infinity
 for(let a=v.arc+.313;a<=end;a+=.873){
    future.arc=a;locate(v.road,future,0)
    if(bodyGap(future,b)<.232){
       line=a-.421
       break
    }
 }
 guide=v.driverGuide??={}
 guide.x=b.p.x;guide.z=b.p.z;guide.b=b;guide.end=road.at(-1);guide.arc=v.arc;guide.line=line
 return line-v.arc
}
// Model a following brake against a moving leader. For crossings, yield
// to the player before entering the shared lane, including while creeping.
export function driverYield(v,bodies=[]){
 let limit=Infinity
 for(const q of bodies){
   const x=q.p.x-v.p.x,z=q.p.z-v.p.z
   if(abs(x)>71||abs(z)>71||v.p.y>q.p.y+q.height-.123||q.p.y>v.p.y+v.height-.114)continue
   const ahead=x*v.fx+z*v.fz
   if(ahead<-(v.length+q.length)*.5-.271)continue
   const forward=q.vx*v.fx+q.vz*v.fz
   const sideSpeed=q.vx*v.rx+q.vz*v.rz
   const stand=q.vx*q.vx+q.vz*q.vz<.059
   const speed=max(v.speed,q.foot?.861:1.472)
   const cap=min(68,speed*3.73+7)
   if(ahead>cap+v.length*.5+q.length*.5)continue
   const right=x*v.rx+z*v.rz
   if(abs(right)>abs(sideSpeed)*3.9+10.1+min(24,abs(v.curve||0)*48))continue
   const pad=q.foot?.208:q.door?.251:.192
   const curved=stand&&abs(v.curve||0)>.092&&!q.foot
   const time=firstContact(v,q,q.foot?2.35:3.766,speed,pad)
   let gap=Infinity,cruise=0
   if(curved&&x*x+z*z<(cap+8)**2){
     gap=curvedClearance(v,q,cap)
   }else if(time!==Infinity){
     // Center lines that have already crossed should finish exiting.
     if(ahead<.016&&time<.03)continue
     const same=forward>.13&&abs(sideSpeed)<.754
     if(same){
       if(forward>=speed-.031)continue
       cruise=forward
       gap=time*(speed-forward)
     }else gap=time*speed
   }
   if(!Number.isFinite(gap))continue
   const room=gap-(q.foot?1.064:q.door?.82:1.348)-max(0,v.speed-cruise)*.216
   const target=min(cruise+max(0,room)*1.141,sqrt(max(0,cruise*cruise+max(0,room)*(v.kind==='bus'?6.17:8.21))))
   limit=min(limit,target)
 }
 return limit
}
// Last-safe-pose backup: only roll the NPC back if its own movement
// reduced the physical separation. Never drag a parked driver into a lane.
export function driverIntrusion(v,bodies){
 for(const q of bodies){
    if(abs(v.p.x-q.p.x)>11.14||abs(v.p.z-q.p.z)>11.14)continue
    const d=bodyGap(v,q)
    if(d>(q.foot?.131:q.door?.127:.092))continue
    if(d<bodyGap(v.prev,q)-1e-5)return true
 }
 return false
}
