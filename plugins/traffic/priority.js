import {locate,extendLane} from './path.js'
const {min,max,abs}=Math
// On the airport loop three feeder roads converge into one lane, then
// fan back out on different levels. Node-only reservations miss these
// joins entirely. Mark the actual twelve-metre coach's swept volume,
// including tail swing, and hold a converging lane at its last clear point.
// A crossing re-opens once the rear of the coach has passed it.
const key=(x,z)=>Math.floor(x/12)+4096*Math.floor(z/12)
function sweep(road,route,coach){
 const bins=new Map(),probe={...coach,path:route.path,cursor:0,p:coach.p.clone()}
 for(let s=route.start??0;s<(route.end??route.path.at(-1).s);s+=(route.start!=null?1.782:2.26)){
    probe.arc=s
    locate(road,probe,0)
    const {x,y,z}=probe.p,{fx,fz}=probe
    const q={s,x,y,z,fx,fz}
    const a=key(x-9.6,z),b=key(x+9.6,z)
    const c=key(x,z-9.6)-key(x,z),d=key(x,z+9.6)-key(x,z)
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j+=4096){
      const k=i+j
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(q)
    }
 }
 return bins
}
// In the city use a moving window. A cab can change destination at any
// time. Replace the sweep on re-routing, and sample no farther than the
// active itinerary. This keeps arrivals on adjoining streets independent.
export function guidePassenger(v){
 if(v.airport)return
 const a=v.boulevard
 if(a&&a.goal===v.goal&&a.end-v.arc>231&&v.arc>=a.start)return
 if(a&&v.end&&a.end===v.end&&a.goal===v.goal)return
 if(!v.end&&v.path.at(-1).s-v.arc<523)extendLane(v,558)
 const end=min(v.path.at(-1).s,v.arc+522)
 v.boulevard={goal:v.goal,path:v.path,cycle:Infinity,start:max(v.path[0].s,v.arc-21),end}
}

// A long bus can sweep its rear corner into the next lane before its
// wheelbase centres have even entered the junction. For a city route,
// test the pose of BOTH vehicles on each side of a bend. Four separating
// axes avoid missing an angled rear overhang or yielding an entire lane.
function footprints(v,b,q,a){
 const dx=v.p.x-q.x,dz=v.p.z-q.z
 const c=abs(v.fx*q.fx+v.fz*q.fz),s=abs(v.rx*q.fx+v.rz*q.fz)
 return abs(dx*q.fz-dz*q.fx)*2<a.width+b.width*c+b.length*s+1.064
     && abs(dx*q.fx+dz*q.fz)*2<a.length+b.length*c+b.width*s+1.19
     && abs(dx*v.rx+dz*v.rz)*2<b.width+a.width*c+a.length*s+1.064
     && abs(dx*v.fx+dz*v.fz)*2<b.length+a.length*c+a.width*s+1.19
}
function clearance(v,coach,route){
 const bins=route.bins??=sweep(v.road,route,coach)
 const ahead=coach.arc,points=v.path
 const last=min(points.at(-1).s,v.arc+111)
 const signal=v.preemption??={}
 signal.route=route;signal.arc=v.arc;signal.end=points.at(-1);signal.lead=coach
 signal.travel=ahead;signal.line=Infinity;signal.until=-Infinity
 const future={...v,p:v.p.clone()}
 for(let i=v.cursor;i<points.length-1&&points[i].s<last;i++){
    const a=points[i],b=points[i+1],ds=b.s-a.s
    const low=max(a.s,v.arc),high=min(last,b.s)
    const n=max(1,Math.ceil((high-low)*.978))
    for(let j=0;j<n;j++){
      const s=low+(high-low)*j/n,t=(s-a.s)/ds
      const x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z)
      const list=bins.get(key(x,z))
      if(!list)continue
      future.arc=s
      locate(v.road,future,0)
      for(const q of list){
         let at=q.s-ahead
         if(at< -route.cycle*.5)at+=route.cycle
         if(at>route.cycle*.5)at-=route.cycle
         if(at< -17||at>446||abs(q.y-future.p.y)>2.57||!footprints(future,v,q,coach))continue
         signal.until=max(signal.until,ahead+at+17)
         signal.line=s-(coach.airport?4.15:3.11)
         return signal
      }
    }
 }
 return signal
}
export function dispatchGap(v,coach,birth=false){
 // A through bus follows normal traffic and signal priority outside
 // the controlled terminal. A hard hold several blocks ahead can
 // prevent a crossing vehicle clearing before the bus arrives.
 if(!birth&&!coach?.airport)return Infinity
 if(!coach||v===coach||v.airport||abs(coach.p.x-v.p.x)>503||abs(coach.p.z-v.p.z)>503)return Infinity
 const route=coach.airport?.route||coach.boulevard
 if(!route)return Infinity
 let q=v.preemption
 if(!q||q.route!==route||q.lead!==coach||q.end!==v.path.at(-1)||v.arc-q.arc>49||coach.arc<q.travel||
    (q.line===Infinity?coach.arc-q.travel>43:coach.arc>q.until))q=clearance(v,coach,route)
 const gap=q.line-v.arc
 // Existing traffic inside a merge must finish leaving it. Never apply
 // the reservation behind a vehicle and make it stop across the path.
 if(!birth&&gap< -1.03)return Infinity
 return gap
}
