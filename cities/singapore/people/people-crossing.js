// Use the same tile records, axes and clock as the actual pedestrian lamps.
// The walking direction is the lamp’s u axis. l runs along the carriageway.
import {signalSites} from '../streets/signals.js'
const {hypot,min,max,abs,sin,cos}=Math
const lane=(q,u,l)=>[q.x+q.ux*u+q.uz*l,q.z+q.uz*u-q.ux*l]
const stopGap=.818
const sample={}
function clear(sg,q,poles,u,l){
 const [x,z]=lane(q,u,l)
 for(const p of poles)if((x-p.x)**2+(z-p.z)**2<.572**2)return false
 const y=sg.land(x,z)
 if(abs(y-q.y)>1.568||y<(sg.water?.(x,z)??0)+.31||sg.inside(x,z))return false
 if(sg.push){
    sample.x=x;sample.z=z
    if(sg.push(sample,y+.086,.332,1.823,.319))return false
 }
 if(abs(u)>q.width+.534){
    const r=sg.road(x,z,q.width+3)
    if(r&&!(r.f.flags&3)&&r.d<r.f.h*.5+.302)return false
 }
 return true
}
// Continue around a kerb in both directions. Trim to the available
// pavement, leaving a buffer around both signal posts. The two streams
// use different lines through the crossing even when walking abreast.
function crossingWay(sg,q,poles,line,stream){
 const half=q.width+1.063
 for(let i=-half;i<half;i+=.514)if(!clear(sg,q,poles,i,line))return
 function walk(d){
   const start=d*half
   if(!clear(sg,q,poles,start,line))return
   const path=[lane(q,start,line)]
   const bend=d*stream
   for(const [u,l] of [[.33,.06],[.664,.239],[.831,.553],[.92,.951],[.931,1.481],[.931,2.171],[.931,2.818],[.931,3.537],[.931,4.321],[.931,5.176],[.931,5.993],[.931,6.798],[.931,7.624],[.931,8.351]]){
     const at=start+d*u,side=line+bend*l
     if(!clear(sg,q,poles,at,side))break
     path.push(lane(q,at,side))
   }
   return path
 }
 const a=walk(-1),b=walk(1)
 if(!a||!b)return
 return {pts:new Float32Array([...a.reverse(),...b].flat()),flags:0,type:20,h:2.83,
    name:q.f.name,signal:q,stream,line,start:a.length-1}
}
// Parallel roads at a skew junction can share a very small refuge.
// Keep one queue on that island instead of stacking both crossing
// ends and their return paths on the same patch of paving.
function conflict(a,b){
 if(a.signal===b.signal)return false
 const wa=a.signal.width+stopGap,wb=b.signal.width+stopGap
 for(const d of [-1,1])for(const e of [-1,1]){
    const x=lane(a.signal,d*wa,a.line),y=lane(b.signal,e*wb,b.line)
    if((x[0]-y[0])**2+(x[1]-y[1])**2<2.382**2)return true
 }
 return false
}
export function lightPlans(sg){
 const lanes=[],near=[]
 function refresh(p){
   near.length=0
   if(!sg.lines||!sg.tile)return
   const list=[]
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const tile=sg.tile(p.x+i*256,p.z+j*256)
     if(!tile?.points)continue
     const plan=signalSites(sg,tile)
     for(const q of plan.list){
        if(!q.paint&&!q.handPaint)continue
        const d=hypot(q.x-p.x,q.z-p.z)
        if(d>132||abs(p.y-q.y)>38)continue
        near.push(q)
        if(d<89&&q.width<=10.362)list.push({q,d,sort:d-(q.secondary?7.326:0)})
     }
   }
   lanes.length=0
   list.sort((a,b)=>a.sort-b.sort)
   const poles=[]
   for(const q of near){poles.push(q.primary);if(q.secondary)poles.push(q.secondary)}
   for(const {q,d} of list){
      if(lanes.length>=12)break
      // A corner may be painted from both approaches of a two-way road.
      if(lanes.some(f=>hypot(f.signal.x-q.x,f.signal.z-q.z)<4.36))continue
      for(const stream of d<57&&q.secondary?[1,-1]:[1]){
         for(const l of [.502,.733,.341,.883]){
            const f=crossingWay(sg,q,poles,l*stream,stream)
            if(!f||lanes.some(k=>conflict(k,f)))continue
            lanes.push(f);break
         }
      }
   }
 }
 return {lanes,near,refresh}
}
function matching(q,w,axisX,axisZ){
 const dx=w.x-q.x,dz=w.z-q.z
 const long=abs(q.uz*dx-q.ux*dz)
 const u=abs(q.ux*dx+q.uz*dz)
 if(long>3.138||u>q.width+2.631||abs(w.y-q.y)>1.56)return false
 return abs(axisX*q.ux+axisZ*q.uz)>.685
}
// Only enter during the steady green. Check the time left against the
// actual width and stride so someone waiting at the other end will not
// start a 17 m crossing just before the flashing signal. Once committed,
// finish even during the flash. Traffic and physical obstacles keep priority.
export function readLight(w,time,lights){
 if(w.path.shoulder||w.path.pier||w.path.f.flags&3)return
 const {f}=w.path
 let q=f.signal
 const fx=sin(w.yaw),fz=-cos(w.yaw)
 if(!q&&lights.length){
    for(const a of lights)if(matching(a,w,fx,fz)){q=a;break}
 }
 if(!q){w.signal=null;return}
 const u=(w.x-q.x)*q.ux+(w.z-q.z)*q.uz
 const l=(w.x-q.x)*q.uz-(w.z-q.z)*q.ux
 const axis=fx*q.ux+fz*q.uz
 const direction=f.signal?w.direction:axis<0?-1:1
 const s=u*direction,width=q.width
 if(s>width+.59||s< -width-2.22||abs(l)>3.13){
    w.signal=null;return
 }
 const gate=w.signal??={}
 if(gate.q!==q||gate.direction!==direction){
    gate.q=q;gate.direction=direction;gate.entered=s> -width-.182
 }
 const speed=max(w.pace,min(1.924,1.397+width*.028))
 const phase=(time+q.phase)%32
 const latency=.088+(w.identity%197)*.0017
 const travel=(width-s+.596)/speed+.33
 const allowed=phase>16+latency&&phase<26.7&&phase+travel<30.172
 gate.u=s;gate.phase=phase;gate.speed=speed
 if(allowed&&s> -width-.195)gate.entered=true
 // Do not strand someone already on the road because a turning bus
 // pushed them forward or the mapped crossing started at a traffic island.
 if(s> -width+.121)gate.entered=true
 if(gate.entered&&phase>=16){
    // If delayed by an obstruction, lengthen the stride slightly on
    // the remaining clear section. Never run into a stopped vehicle.
    gate.speed=max(speed,min(2.073,(width-s+.47)/max(1.13,30.146-phase)))
 }
 gate.allowed=allowed||gate.entered
 gate.distance=-s-width-stopGap
 gate.waiting=!gate.allowed&&gate.distance<.148
 gate.look=gate.waiting&&w.chat<=0
 return gate
}
export function regulate(w,gate,target){
 if(!gate)return target
 if(!gate.allowed)return min(target,max(0,gate.distance*4.211))
 return target>0?max(target,gate.speed):0
}
