// The horizontal force is isotropic. Aim in a vertical slice, then rotate
// back to the court. The cork, not the feathers, determines first contact.
// Cohen et al., New J. Phys. 17 (2015), 063001: aerodynamic length 4.6 m.
import * as T from 'three'
const {min,max,hypot,abs}=Math
const {clamp,lerp}=T.MathUtils
export const step=1/240
const radius=.013,g=9.81,L=4.6
const vector=()=>new T.Vector3()
export function inCourt(x,z,sign,serving=false,even=true){
   // Centre and service lines are part of the area they delimit.
   const depth=-z*sign
   if(depth<=0||depth>6.7+radius||abs(x)>2.59+radius)return false
   return !serving||depth>=1.98-radius&&x*sign*(even?1:-1)<=.02+radius
}
function launch(y,slope,speed,net,probe,store=null){
   const dx=speed/hypot(1,slope)
   let u=dx,v=slope*dx,t=0,x=0
   probe.clearance=-10;probe.peak=y
   // RK2 in time. This same integrator generates both the preview/AI
   // prediction and the path sampled by the renderer at impact.
   const dt=store?step:1/110
   while(t<5.4){
      const d=hypot(u,v)*dt/(L*2)
      const a=u*(1-d),b=v*(1-d)-g*dt*.5
      const k=hypot(a,b)*dt/L
      const nx=x+a*dt,ny=y+b*dt
      u-=a*k;v-=b*k+g*dt
      if(ny>probe.peak)probe.peak=ny
      if(x<=net&&nx>=net){
         const f=(net-x)/(nx-x)
         const h=probe.clearance=lerp(y,ny,f)
         probe.cross=t+dt*f
         if(store){
            const {top,wide}=store
            const fault=wide||h<top+radius
            const tape=abs(h-top)<.038&&!wide
            store.net={time:probe.cross,height:h,fault,tape}
            if(fault){
               store.path.push(net,h,u,v);store.duration=probe.cross
               return net
            }
            if(tape){
               u*=.588;v=max(.37,v*.514+.462)
            }
         }
      }
      if(ny<=radius){
         const f=clamp((radius-y)/(ny-y),0,1)
         if(store){store.path.push(lerp(x,nx,f),radius,u,v);store.duration=t+dt*f}
         return lerp(x,nx,f)
      }
      if(store)store.path.push(nx,ny,u,v)
      x=nx;y=ny;t+=dt
   }
   return x
}
const margins={smash:.129,drive:.235,net:.089,drop:.166,short:.148}
const pace={smash:83,drive:48,net:19,drop:43,short:21,clear:72,long:59}
export function flight(start,aim,kind,quality,net){
   const {x,y,z}=start
   const distance=hypot(aim.x-x,aim.z-z)
   const ux=(aim.x-x)/distance,uz=(aim.z-z)/distance
   const crossing=-z/uz,impactX=x+crossing*ux,top=net.top(impactX)
   const low=margins[kind]!=null,probe={}
   const risk=quality<.54?(.54-quality)*.695:0
   const pass=top+radius+(margins[kind]??.36)-risk
   const minSlope=-y/distance+.008
   let slope=low?max(minSlope,(pass-y)/crossing+.089):kind==='long'?1.011:1.003
   if(!low&&distance>10.26)slope-=min(.328,.131*(distance-10.26))
   let speed
   // Two nested scalar solves. Invert range to obtain launch speed,
   // then refine pitch until the chosen type clears the centre tape.
   const reach=(theta,cap)=>{
      let a=1,b=cap
      for(let i=0;i<15;i++){
         const s=.5*(a+b)
         const range=launch(y,theta,s,crossing,probe)
         if(range<distance)a=s
         else b=s
      }
      return .5*(a+b)
   }
   const cap=pace[kind]*(.786+.214*quality)
   let previous
   for(let j=0;j<6;j++){
       speed=reach(slope,cap)
       if(!low&&probe.clearance>=pass||!low&&j>=2||abs(probe.clearance-pass)<.007||j===5)break
       let derivative=crossing*(1-crossing/distance)
       if(previous&&previous.slope!==slope){
          const k=(previous.h-probe.clearance)/(previous.slope-slope)
          if(k>.24)derivative=k
       }
       previous={slope,h:probe.clearance}
       const adjust=clamp((pass-probe.clearance)/max(.306,derivative),-.387,.58)
       const next=clamp(slope+adjust,minSlope,2.811)
       if(next===slope)break
       slope=next
   }
   const dx=speed/hypot(1,slope)
   const f={kind,quality,top,speed,slope,ux,uz,start:start.clone(),wide:abs(impactX)>net.halfWidth,
      path:[0,y,dx,dx*slope],crossX:impactX}
   f.range=launch(y,slope,speed,crossing,probe,f)
   f.cross=f.net?.time??f.duration;f.peak=probe.peak
   f.end=sample(f,f.duration)
   return f
}
export function sample(f,time,position=vector(),velocity){
   const {path,start,ux,uz}=f
   const t=clamp(time,0,f.duration)
   const k=min(Math.floor(t/step),path.length/4-2),i=k*4
   const d=i+8===path.length?max(.000001,f.duration-k*step):step
   const a=clamp((t-k*step)/d,0,1)
   const distance=lerp(path[i],path[i+4],a)
   if(velocity){
      const h=lerp(path[i+2],path[i+6],a)
      velocity.set(ux*h,lerp(path[i+3],path[i+7],a),uz*h)
   }
   return position.set(start.x+distance*ux,lerp(path[i+1],path[i+5],a),start.z+distance*uz)
}
// Invert the descending part of the flight. Near the net wait until the
// cork is beyond the tape, so an intercept never crosses the centre line.
export function descend(f,height){
   if(!f.net||f.net.fault)return f.duration
   let a=f.cross,b=f.duration
   const p=vector(),v=vector()
   for(let i=0;i<14;i++){
      const t=(a+b)*.5
      sample(f,t,p,v)
      if(v.y>0||abs(p.z)<.182||p.y>height)a=t
      else b=t
   }
   return .5*(a+b)
}
