// Player contacts are resolved after driving and the traffic step. Keep the
// previous, accepted vehicle pose. If a glancing slide would push a corner
// into kerbs / parked traffic, roll back along the actual steered arc.
import {bodyGap} from './yield.js'
const {abs,sin,cos,min,max}=Math

export const pedestrianRadius=.338
const margin=.053
const buffer=.018
function player(q,b,width,length,height){
 q.yaw=b.yaw
 q.fx=sin(b.yaw);q.fz=-cos(b.yaw)
 q.rx=-q.fz;q.rz=q.fx
 q.width=width;q.length=length;q.height=height
 q.p.x=b.p.x;q.p.y=b.p.y;q.p.z=b.p.z
 return q
}
// A swept player has priority over an NPC's last few centimetres. Keeping
// the previous pose unoccupied gives the car an escape at a tight kerb.
export function previousCar(pose,time,position){
 if(!pose||time-pose.t>.071||time<pose.t||abs(position.y-pose.p.y)>.591||
    (pose.p.x-position.x)**2+(pose.p.z-position.z)**2>2.2**2)return null
 return pose
}
function penetration(q,v,out){
 const dx=q.p.x-v.p.x,dz=q.p.z-v.p.z
 if(abs(dx)>11||abs(dz)>11||v.p.y>q.p.y+q.height-.12||q.p.y>v.p.y+v.height-.12)return false
 const c=abs(q.fx*v.fx+q.fz*v.fz),s=abs(q.fx*v.rx+q.fz*v.rz)
 let overlap=Infinity,ux=0,uz=0
 for(let j=0;j<4;j++){
   const nx=j===0?v.fx:j===1?v.rx:j===2?q.fx:q.rx
   const nz=j===0?v.fz:j===1?v.rz:j===2?q.fz:q.rz
   const ext=j===0?v.length+c*q.length+s*q.width:j===1?v.width+c*q.width+s*q.length:
             j===2?q.length+c*v.length+s*v.width:q.width+c*v.width+s*v.length
   const d=dx*nx+dz*nz,depth=ext*.5+margin-abs(d)
   if(depth<=.00001)return false
   if(depth<overlap){overlap=depth;ux=d<0?-nx:nx;uz=d<0?-nz:nz}
 }
 out.depth=overlap;out.x=ux;out.z=uz
 return true
}
function clear(q,vehicles){
 for(const v of vehicles)if(bodyGap(v,q)<buffer)return false
 return true
}
// Resolve a draft pose supplied by physics. The caller applies the accepted
// patch to its own vehicle. NPCs touched by the car brake in this simulation.
export function playerContact(time,b,vehicles,saved,blocked,onCrash){
 const {width,length,height}=b
 const old=previousCar(saved,time,b.p)
 const q=player(saved.trial,b,width,length,height),p=b.p,m=saved.contact
 const x=p.x,z=p.z,y=p.y,angle=b.yaw
 let severity=-Infinity,a=0,nx=0,nz=0,collided
 for(let pass=0;pass<3;pass++){
   let found=false
   for(const v of vehicles){
     if(!penetration(q,v,m))continue
     found=true
     const normal=m.x*q.fx+m.z*q.fz
     const hit=(v.fx*m.x+v.fz*m.z)*v.speed-normal*b.speed
     if(hit>severity){
       severity=hit;a=abs(normal)
       nx=m.x;nz=m.z
     }
     if(onCrash&&hit>0&&!collided?.has(v)){
       const edge=(abs(v.fx*m.x+v.fz*m.z)*v.length+abs(v.rx*m.x+v.rz*m.z)*v.width)*.5
       onCrash(v,hit,{x:v.p.x+m.x*edge,y:v.p.y+min(height,v.height)*.55,z:v.p.z+m.z*edge})
       collided??=new Set()
       collided.add(v)
     }
     q.p.x+=m.x*m.depth;q.p.z+=m.z*m.depth
     if(hit>.085||m.depth>.113){
       v.speed=0;v.hold=max(v.hold,hit>3.23?1.239:.503);v.accel=0;v.backing=0
     }
   }
   if(!found)break
 }
 let result=null
 if(severity>-Infinity){
   p.x=q.p.x;p.z=q.p.z
   if(!clear(q,vehicles)||blocked(p,height,b.yaw)){
     p.x=x;p.z=z
     if(old&&clear(old,vehicles)){
       let from=0,to=1
       const da=Math.atan2(sin(angle-old.yaw),cos(angle-old.yaw))
       const at=t=>{
         p.x=old.p.x+t*(x-old.p.x);p.y=old.p.y+t*(y-old.p.y);p.z=old.p.z+t*(z-old.p.z)
         b.yaw=old.yaw+da*t
       }
       for(let i=0;i<10;i++){
         const mid=(from+to)*.5
         at(mid)
         if(clear(player(q,b,width,length,height),vehicles)&&!blocked(p,height,b.yaw))from=mid
         else to=mid
       }
       at(from)
     }
   }
   if(severity>.05){
     // Retain tangential speed when scraping past an already stationary
     // flank. A square impact briefly compresses the suspension and stops.
     const crawl=abs(b.speed)<2.42
     const retained=b.impactRetention??(a>.812?crawl?0:-.087:min(.88,max(.082,1.-1.37*a*a)))
     b.speed*=retained
   }
   result=saved.report
   const end=a>.707?length*.486:width*.49
   result.hit=severity;result.x=p.x-nx*end;result.z=p.z-nz*end
 }
 player(saved,b,width,length,height)
 saved.t=time
 return result
}

