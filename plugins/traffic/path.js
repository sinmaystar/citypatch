import {nextService,serveAt,busApproach,schedulePlatform} from './routes.js'
// Lane routing in the local road graph. Coordinates of a point are in
// metres. s increases along the *offset lane*, including turning arcs.
import {closest} from '../../src/engine/survey/data.js'
const {min,max,round,floor,hypot,sqrt,abs,sin,cos,atan2,PI}=Math
export const clamp=(a,b,c)=>a<b?b:a>c?c:a
function acceptsTurn(code,change,along){
 if(!code)return true
 if(along>.916){
    if(code&1)return true
    return change<-.146?!!(code&40):change>.146?!!(code&80):false
 }
 return change<0?!!(code&42):!!(code&84)
}

export function reservedLane(road,edge,hour=15.35){
 const rule=road.busLane(edge.f)
 const time=rule&2?hour>=7.5&&hour<23:hour>=7.5&&hour<9.5||hour>=17&&hour<20
 if(!(rule&3)||edge.step<0&&!(rule&4)||!time||road.directionCount(edge.f,edge.step>0)<2)return false
 const turn=road.turnLanes(edge.f,edge.step>0)[0]
 return !(turn&&!(turn&1)&&(turn&10)&&edge.length<=52)
}

export const diff=(a,b)=>atan2(sin(b-a),cos(b-a))
export const meanLane=(road,f,rank,forward=true)=>{
 const n=road.laneCount(f)
 if(n===1)return f.flags&4?0:-max(0,min(1.08,f.h*.5-1.09))
 const l=min(rank,road.directionCount(f,forward)-1)
 return (f.h-(f.kerbShift||0))*(l+.5)/n-f.h*.5
}
// Imported building outlines occasionally overlap a shoulder. Cache the
// available direction-specific ranks, keeping traffic in the nearest clear
// lane before it reaches a projecting shopfront.
const usable=new WeakMap()
function laneOffset(v,e){
 const road=v.road
 // Approach the destination from the kerb lane when that lane is available.
 if(v.goal&&v.plan?.length<=3&&!reservedLane(road,e,v.hour()))v.rank=0
 if(e.f.flags&1)return meanLane(road,e.f,v.rank,e.step>0)
 let options=usable.get(e)
 if(!options){
    options=[]
    const f=e.f,n=road.directionCount(f,e.step>0),a=f.pts
    for(let rank=0;rank<n;rank++){
      const k=meanLane(road,f,rank,e.step>0)
      let clear=true
      for(let j=e.first;clear&&j!==e.last;j+=e.step){
        const dx=a[j+e.step]-a[j],dz=a[j+e.step+1]-a[j+1],len=hypot(dx,dz)
        if(!len)continue
        const ux=-dz/len,uz=dx/len
        const count=max(1,Math.ceil(len/2.34))
        for(let i=0;i<count;i++){
          const t=(i+.5)/count,x=a[j]+dx*t+ux*k,z=a[j+1]+dz*t+uz*k
          if(v.inside(x,z)||v.inside(x+.63*ux,z+.63*uz)||v.inside(x-.63*ux,z-.63*uz)){clear=false;break}
        }
      }
      if(clear)options.push(rank)
    }
    usable.set(e,options)
 }
 if(!options.length)return null
 const desired=v.rank===0&&v.kind!=='bus'&&reservedLane(road,e,v.hour())?1:v.rank
 let target=options[0]
 for(const rank of options)if(abs(rank-desired)<abs(target-desired))target=rank
 return meanLane(road,e.f,target,e.step>0)
}
const street=e=>e.f.type<=19&&!(e.f.flags&2)
const touch=(a,b)=>hypot(b.x-a.x,b.z-a.z)
const length=({path})=>path.at(-1).s
export function appendLane(v,e,offset){
 const road=v.road
 const k=offset??laneOffset(v,e)??meanLane(road,e.f,v.rank,e.step>0),a=e.f.pts,points=v.path
 let b=points.at(-1)
 for(let i=e.first;i!==e.last;i+=e.step){
   const entry=e.entry&&i===e.first
   const x=entry?e.start.x:a[i],z=entry?e.start.z:a[i+1],X=a[i+e.step],Z=a[i+e.step+1]
   const len=hypot(X-x,Z-z)
   if(len<.01)continue
   const dx=(X-x)/len,dz=(Z-z)/len,rx=-dz,rz=dx
   if(b){
     // Offset the lane over a bend using the miter of both normals.
     // Inner joins of very short turns can reverse. Clip the inner tip.
     const q=points.at(-2)
     const dot=rx*b.rx+rz*b.rz
     let offset=entry?k:(b.k+k)*.5
     if(dot>.376&&((b.e.f.flags^e.f.flags)&4)){
       // At a Y split an OSM one-way slip road starts at the two-way
       // centreline. Averaging the zero slip-road offset here sends
       // opposing vehicles through one another. Stay in the full lane
       // through the throat, then taper on the new carriageway.
       const enters=!!(b.e.f.flags&4)
       const slip=enters?b.e.f:e.f,main=enters?e.f:b.e.f
       if(road.laneCount(slip)===1&&road.laneCount(main)>=2){
          const t=min(1,(dot-.376)*2.53)
          offset+=((enters?k:b.k)-offset)*t
       }
     }
     const scale=offset/max(.957,1+dot)
     let nx=x+(b.rx+rx)*scale,nz=z+(b.rz+rz)*scale
     const turn=b.rx*dx+b.rz*dz
     if(!entry&&abs(turn)>.428&&abs(b.k-k)>.17&&dot>-.56){
        // The normals of a turn cannot share an average offset. A
        // right-turn lane on a wide one-way can be +5 m, the receiving
        // lane on a two-way road -1.6 m. Intersect the two *offset*
        // lines, easing towards that exact solution at shallow forks.
        // Clip unstable mitres on tiny median links and short spans.
        const along=(b.k*dot-k)/turn,exit=(b.k-k*dot)/turn
        const amount=min(1,(abs(turn)-.428)*3.71,abs(along)>9?9/abs(along):1)
        const tx=x+b.rx*b.k+b.rz*along,tz=z+b.rz*b.k-b.rx*along
        nx+=(tx-nx)*amount;nz+=(tz-nz)*amount
        // If the theoretical join is beyond the link, keep enough of
        // the link to enter it forwards, never reverse the next sample.
        const beyond=(nx-x)*dx+(nz-z)*dz-len*.804
        if(exit>0&&beyond>0){nx-=dx*beyond;nz-=dz*beyond}
     }
     const back=(b.x-nx)*b.rz-(b.z-nz)*b.rx
     if(back>(b.s-q.s)*.79){
       const t=(b.s-q.s)*.79/back
       nx=b.x+(nx-b.x)*t
       nz=b.z+(nz-b.z)*t
     }
     b.x=nx;b.z=nz;b.s=q.s+max(.001,touch(q,b));b.out=e
   }else{
     b={x:x+rx*k,z:z+rz*k,s:0,k,rx,rz,e,out:e}
     points.push(b)
   }
   // Bound the length of any section whose end can still be mitered by
   // the next graph append. An agent travelling on a 350 m expressway
   // must never move laterally just because it requested another 80 m.
   const segmentStart=b.s
   const lead=(b.x-x)*dx+(b.z-z)*dz
   const initial=lead>len*.83/max(1,Math.ceil(len/11))?min(lead,len*.881):0
   const steps=max(1,Math.ceil((len-initial)/11))
   for(let j=1;j<=steps;j++){
     const t=(initial+(len-initial)*j/steps)/len
     const p={x:x+(X-x)*t+rx*k,z:z+(Z-z)*t+rz*k,k,rx,rz,e,out:e}
     p.s=b.s+max(.001,touch(b,p));points.push(p);b=p
   }
   if(v.service?.plan)schedulePlatform(v,max(i,i+e.step),segmentStart,b.s)
 }
 v.edge=e
}
function choose(v){
 if(v.service)return nextService(v)
 const {road,graph}=v,e=v.edge,last=v.path.at(-1)
 if(v.plan?.length){
   const next=v.plan.shift()
   if(next.start===e.end)return next
   v.plan=null
 }
 let candidate,total=0,merge,cosine=-1
 const choices=graph.outgoing(e)
 const main=choices.length>1&&e.f.name&&choices.some(row=>row.f.name===e.f.name&&row.end!==e.start)
 for(const q of choices){
   if(!street(q)||q.end===e.start||q.f.h<2.6||graph.restricted(v.path,v.kind,e,q))continue
   if(v.kind==='bus'&&(q.f.type===19||q.f.h<4))continue
   // A kerbside delivery alley or a narrow, two-way service ramp is
   // not a through route for a coach or lorry. Long vehicles need room
   // for both opposing bodies and for the swept rear axle.
   if(q.f.type===19&&!(q.f.flags&4)&&(q.f.h<v.width*2+.444||v.length>6.137))continue
   if(q.f!==e.f&&(!graph.linked(q)||q.end.next.length)){
     const exits=q.end.next
     if(!exits.some(next=>next.end!==q.start)&&!graph.linked(q))continue
     // A no-U-turn relation often passes through a 10 m single-exit
     // median. Test its compulsory exit before committing to that link.
     if(graph.marked(q)&&exits.length&&
        !exits.some(next=>next.end!==q.start&&!graph.restricted(v.path,v.kind,q,next)))continue
   }
   const a=q.f.pts
   const i=q.first,j=i+q.step
   const dx=a[j]-(q.entry?q.start.x:a[i]),dz=a[j+1]-(q.entry?q.start.z:a[i+1])
   const alignment=(dx*last.rz-dz*last.rx)/(hypot(dx,dz)||1)
   if(alignment<-.598||laneOffset(v,q)==null)continue
   const turn=(dx*last.rx+dz*last.rz)/(hypot(dx,dz)||1)
   const count=road.directionCount(e.f,e.step>0)
   const rank=clamp(round((last.k+e.f.h*.5)*road.laneCount(e.f)/(e.f.h-(e.f.kerbShift||0))-.5),0,count-1)
   const arrows=road.turnLanes(e.f,e.step>0)
   const marked=arrows.length===count&&arrows[rank]
   const lastSpan=e.step>0?e.last===e.f.pts.length-2:e.last===0
   // At a shallow fork the signed left exit can be only 15 degrees
   // away from straight. Retain the through lane for the continuing
   // road rather than treating both directions as straight ahead.
   const fork=main&&q.f.name!==e.f.name&&alignment<.977
   const aim=fork?min(.739,alignment):alignment
   if(marked&&lastSpan?!acceptsTurn(marked,turn,aim):count>1&&aim<.74&&(turn<0?rank>0:rank<count-1)){
     // A two-lane feeder with a single legal exit still needs to merge.
     // A lane preference must never strand an agent on a one-way link.
     if(alignment>cosine){merge=q;cosine=alignment}
     continue
   }
   let score=1.34+.914*alignment
   if(e.f.type===q.f.type)score*=1.51
   if(e.f===q.f||e.f.name&&e.f.name===q.f.name)score*=1.374
   if(q.f.type===19&&e.f.type!==19)score*=.044
   if(v.kind==='bus'&&q.f.type>17)score*=.079
   if(v.kind==='bus'&&q.f.type===16&&!q.f.name)score*=.33
   if(v.kind==='bus'&&alignment<.53)score*=.37
   if(!q.end.next.some(n=>n.end!==q.start)&&!graph.linked(q))score*=.031
   total+=score
   if(v.rand()*total<score)candidate=q
 }
 const next=candidate||merge
 if(next&&!v.service&&next.f!==e.f){
    const now=road.directionCount(e.f,e.step>0),after=road.directionCount(next.f,next.step>0)
    if(next.entry){
       // Match the outer through lane on the merging side.
       const a=next.f.pts,j=next.first+next.step
       v.rank=last.rx*(a[j]-next.start.x)+last.rz*(a[j+1]-next.start.z)<0?0:after-1
    }else if(now!==after||v.rank===0&&reservedLane(road,e,v.hour())){
       const marks=road.turnLanes(e.f,e.step>0),other=road.turnLanes(next.f,next.step>0)
       const left=a=>!!(a&10)&&!(a&1)
       const continuing=next.f.name&&e.f.name===next.f.name
       let rank=clamp(round((last.k+e.f.h*.5)*road.laneCount(e.f)/(e.f.h-(e.f.kerbShift||0))-.5),0,now-1)
       if(continuing&&now>after&&left(marks[0]))rank--
       if(continuing&&after>now&&left(other[0]))rank++
       v.rank=clamp(rank,0,after-1)
    }
 }
 return next
}
export function extendLane(v,range=86){
 const points=v.path
 if(v.cursor>24&&points[v.cursor-12].s<v.arc-13){
   points.splice(0,v.cursor-12);v.cursor=12
 }
 for(let i=0;i<(range>86?96:28)&&!v.end&&length(v)<v.arc+range;i++){
    const e=choose(v)
    if(e)appendLane(v,e)
    else v.end=length(v)
 }
}

export function beginLane(v,e,arc){
 v.blocked=laneOffset(v,e)==null
 v.path=[];v.arc=arc;v.cursor=0;v.end=0
 appendLane(v,e)
 extendLane(v)
}
function along(v,s,q){
 const path=v.path
 let i=v.cursor
 while(i>0&&path[i].s>s)i--
 while(i<path.length-2&&path[i+1].s<s)i++
 const a=path[i],b=path[i+1],t=(s-a.s)/(b.s-a.s||1)
 q.x=a.x+(b.x-a.x)*t;q.z=a.z+(b.z-a.z)*t
 q.e=a.out;q.i=i
 return q
}
const fore={},aft={},ahead={},behind={},mid={},peek={}
const contact={}
export function lanePose(v,s,q){
 const r=v.model?(v.model.rearZ-v.model.frontZ)*.5:v.kind==='bus'?2.811:1.411
 const a=along(v,s-r,aft),b=along(v,s+r,fore),o=along(v,s,mid)
 const c=along(v,s-2*r,behind),d=along(v,s+2*r,ahead)
 // Symmetric finite wheelbase samples ease bends while keeping both
 // wheels over the correct side of the surveyed carriageway.
 const x=(a.x+b.x)*.219+(c.x+d.x)*.091+o.x*.38
 const z=(a.z+b.z)*.219+(c.z+d.z)*.091+o.z*.38
 const dx=.49*(b.x-a.x)+.214*(d.x-c.x),dz=.49*(b.z-a.z)+.214*(d.z-c.z)
 q.x=x;q.z=z;q.dx=dx;q.dz=dz;q.r=r;q.e=o.e;q.i=o.i
 return q
}
export function locate(road,v,dt){
 const s=v.arc,q=lanePose(v,s,contact)
 const {x,z,dx,dz,r}=q
 const a=aft,b=fore,o=mid
 v.cursor=q.i
 const delta=diff(v.yaw,atan2(dx,-dz))
 const forward=dt?abs(v.arc-(v.prev?.arc??v.arc-v.speed*dt)):0
 const limit=min(dt*1.734,forward*1.246)
 const spin=dt?clamp(delta,-limit,limit):delta
 const yaw=v.yaw+spin
 v.yaw=yaw;v.fx=sin(yaw);v.fz=-cos(yaw);v.rx=-v.fz;v.rz=v.fx
 const next=along(v,s+max(7,v.speed*1.53),peek)
 const bend=diff(yaw,atan2(next.x-x,z-next.z))
 v.curve=bend
 const f=v.f=o.e.f
 v.current=o.e
 // Solve a plane through the actual four contact patches, including
 // asymmetric front/rear overhang. Drive the suspension from that plane
 // instead of pitching every vehicle around the same midpoint.
 const track=v.model?.track??v.width-.312,frontZ=v.model?.frontZ??-r,rearZ=v.model?.rearZ??r
 const rx=v.rx*track*.5,rz=v.rz*track*.5
 const X=x-v.fx*frontZ,Z=z-v.fz*frontZ,U=x-v.fx*rearZ,V=z-v.fz*rearZ
 const first=v.frontWay=frontZ===-r?b.e.f:along(v,s-frontZ,peek).e.f
 const last=v.rearWay=rearZ===r?a.e.f:along(v,s-rearZ,peek).e.f
 const fl=road.roadY(first,X-rx,Z-rz),fr=road.roadY(first,X+rx,Z+rz)
 const bl=road.roadY(last,U-rx,V-rz),br=road.roadY(last,U+rx,V+rz)
 const front=(fl+fr)*.5,rear=(bl+br)*.5
 const roll=clamp(atan2(fr+br-fl-bl,2*track),-.165,.165)
 let slope=(front-rear)/(2*r)
 let y=max(road.roadY(f,x,z)-.135,(front*rearZ-rear*frontZ)/(2*r))+.004
 // The front skirt is three metres ahead of a double-decker's axle.
 // On a break in grade both wheels can be on the road yet the bottom
 // of that overhang can scrape through it. Sample both ends, then take
 // up the clearance in the air springs. Keep independent tyre contacts.
 if(v.kind==='bus'&&!(f.flags&2)){
   const l=v.length*.5-.06,u=x+v.fx*l,t=z+v.fz*l,i=x-v.fx*l,j=z-v.fz*l
   const bank=roll*track*.5
   const frontLip=max(road.roadY(first,u-rx,t-rz)+bank,road.roadY(first,u+rx,t+rz)-bank)
   const backLip=max(road.roadY(last,i-rx,j-rz)+bank,road.roadY(last,i+rx,j+rz)-bank)
   const lift=frontLip-y-slope*l-.137,tail=backLip-y+slope*l-.137
   if(lift>0||tail>0){
     const a=clamp(lift,-max(0,tail)*.285,.221),b=clamp(tail,-max(0,lift)*.285,.221)
     y+=(a+b)*.5
     slope+=(a-b)/(2*l)
   }
 }
 const pitch=clamp(Math.atan(slope),-.336,.336)
 v.p.set(x,dt?v.p.y+clamp(y-v.p.y,-dt*9,dt*9):y,z)
 const pose=dt?1-Math.exp(-dt*32):1
 const ease=dt?1-Math.exp(-dt*14):1
 v.pitch+=(pitch-v.pitch)*pose
 v.roll+=(roll-v.roll)*pose
 const travel=v.springs??=new Float32Array(4)
 const limitDown=v.kind==='bus'?-.163:-.107
 const rise=sin(v.pitch),tilt=sin(v.roll)*track*.5*cos(v.pitch)
 const up=.004-v.p.y
 const frontPlane=up+frontZ*rise,backPlane=up+rearZ*rise
 travel[0]=clamp(fl+frontPlane+tilt,limitDown,.048)
 travel[1]=clamp(bl+backPlane+tilt,limitDown,.048)
 travel[2]=clamp(fr+frontPlane-tilt,limitDown,.048)
 travel[3]=clamp(br+backPlane-tilt,limitDown,.048)
 v.steer+=(clamp(spin*r*3/max(.005,dt*v.speed),-.48,.48)-v.steer)*ease
 if(dt)v.spin=(v.spin+(v.arc-(v.prev?.arc??v.arc-v.speed*dt))/(v.model?.radius??.337))%(PI*2)
}
export function taxiRoute(v,graph,target){
 if(!target||!v.current)return false
 const here=v.current
 const route=graph.route(here.end,target,{kind:'taxi',approach:here,before:v.path.slice(0,v.cursor+1)})
 if(!route?.edges.length)return false
 // The vehicle consumes its own queue while the planned route stays fixed.
 const list=[...route.edges]
 if(list[0].start!==here.end||list[0].end===here.start)return false
 let end=v.cursor
 while(end<v.path.length-1&&v.path[end].out===here)end++
 if(!list.length||end===v.cursor)return false
 v.path.length=end+1;v.path[end].out=here
 v.edge=here;v.plan=list;v.end=0
 v.guidance=route
 v.goal={x:route.pts.at(-2),z:route.pts.at(-1)}
 extendLane(v)
 return true
}

// Project onto the last directed road and measure from the actual lane.
// A Euclidean bubble can stop a taxi on the opposite arm of a flyover,
// or several metres short of a safe drop-off when there is a queue.
export function taxiGap(v,lookahead=13){
 const limit=max(lookahead,v.speed**2*.213+v.speed*.144+1.931)
 const {x,z}=v.goal,path=v.path
 if((v.p.x-x)**2+(v.p.z-z)**2>(limit+8)**2)return Infinity
 const last=v.guidance?.edges.at(-1)
 let place=Infinity,best=Infinity
 for(let i=max(0,v.cursor-1);i<path.length-1;i++){
   const a=path[i],b=path[i+1]
   if(a.s>v.arc+limit+8)break
   if(last&&(a.out.f!==last.f||a.out.step!==last.step))continue
   const dx=b.x-a.x,dz=b.z-a.z
   const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
   const d=(x-a.x-dx*t)**2+(z-a.z-dz*t)**2
   if(d>best||d>max(4.5,a.out.f.h*.5+2.31)**2)continue
   best=d;place=a.s+(b.s-a.s)*t
 }
 const gap=place-v.arc
 return gap>limit||gap< -1.57?Infinity:max(0,gap)
}

// A local timetable index, rebuilt only after moving beyond its margin.
// Signal and shelter geometry use the same projected point and clock.
export function controlIndex(road,p){
 const bins=new Map(),all=[]
 const put=q=>{
   const k=floor(q.x/48)+floor(q.z/48)*4096
   let a=bins.get(k)
   if(!a)bins.set(k,a=[])
   a.push(q);all.push(q)
 }
 for(let i=floor((p.x-620)/256);i<=floor((p.x+620)/256);i++)
 for(let j=floor((p.z-620)/256);j<=floor((p.z+620)/256);j++){
  const X=i*256+1,Z=j*256+1
  for(const q of road.signals(X,Z))put(q)
  for(const pt of road.stopPoints(X,Z)){
   const q=road.street(pt.x,pt.z,23)
   if(!q||q.f.flags&3||q.f.type>18&&!pt.bus?.refs.length||road.expressway(q.f))continue
   const ux=cos(q.yaw),uz=sin(q.yaw),u=(pt.x-q.x)*ux+(pt.z-q.z)*uz
   put({...q,side:u<0?-1:1,stop:true,pt,ux,uz})
  }
 }
 return {bins,all}
}

// Stop the nearest bumper corner before the approach's stop bar. A signal
// on the opposite carriageway must not hold a vehicle exiting the junction.
// A first-order pedal follows its target with roughly 0.27 s lag. Include
// that lag in the distance curve and bleed off the last metre slowly;
// a hard spatial clamp is reserved for an unavoidable late stop.
export function signalSpeed(bus,gap){
 if(!Number.isFinite(gap))return Infinity
 const brake=bus?2.482:3.235
 const lag=brake*(bus?.231:.287)
 const d=max(0,gap)
 return min(sqrt(lag*lag+2*brake*d)-lag,d*1.177)
}
export function signalGap(v,q,align=q.ux*v.rx+q.uz*v.rz){
 if(align<.771||!q.chain.includes(v.f)&&(!q.f.name||q.f.name!==v.f.name))return Infinity
 const dx=v.p.x-q.x,dz=v.p.z-q.z
 const ahead=dz*q.ux-dx*q.uz
 if(ahead>54||ahead<q.stopLine)return Infinity
 const side=dx*q.ux+dz*q.uz
 if(abs(side)>q.width+.371||!q.oneWay&&side>(q.partition||0)+.29)return Infinity
 const off=abs(v.fx*q.ux+v.fz*q.uz)
 return (ahead-q.stopLine-.599-(align*v.length+off*v.width)*.5)/align
}
// A straight-line projection cannot see a signal behind a sweeping bend
// or after a turn. Intersect the surveyed stop bar with the driven lane in
// arc-length order. Use the projected bumper corner, including wheelbase
// swing, rather than waiting until the driver's centre enters the road.
function upcomingLight(v,q){
 const path=v.path
 if(!path?.length)return Infinity
 const look=min(76,max(11,v.speed*v.speed*(v.kind==='bus'?.211:.183)+v.speed*.861+6.479))
 const reach=look+q.width+q.stopLine+v.length*.5
 if((v.p.x-q.x)**2+(v.p.z-q.z)**2>reach*reach)return Infinity
 const end=look+v.arc+v.length*.5+2
 for(let i=v.cursor;i+1<path.length&&path[i].s<end;i++){
    const a=path[i],b=path[i+1]
    const d=(a.z-q.z)*q.ux-(a.x-q.x)*q.uz-q.stopLine
    if(d<0)continue
    const d2=(b.z-q.z)*q.ux-(b.x-q.x)*q.uz-q.stopLine
    if(d2>0||d-d2<.008)continue
    const align=(d-d2)/(b.s-a.s||1)
    if(align<.683||!q.chain.includes(a.out?.f)&&!q.chain.includes(b.e?.f))continue
    const t=d/(d-d2)
    const x=a.x-q.x+t*(b.x-a.x),z=a.z-q.z+t*(b.z-a.z)
    const u=x*q.ux+z*q.uz
    if(u< -q.width-.251||u>q.partition+.275)continue
    const corner=sqrt(max(0,1.-align*align))*v.width*.5
    return a.s-v.arc+t*(b.s-a.s)-v.length*.5-(.599+corner)/align
 }
 return Infinity
}
export function drivingControls(v,controls,t){
 let limit=v.service?.plan?busApproach(v):Infinity
 const braking=v.redLight
 v.redLight=null;v.lightGap=Infinity
 const gate=v.crossingGate
 if(gate&&v.arc>gate.exit)v.crossingGate=null
 if(v.f.flags&2)return limit
 const k=floor(v.p.x/48)+floor(v.p.z/48)*4096
 const r=v.speed>12.47?2:1
 for(let i=-r;i<=r;i++)for(let j=-r*4096;j<=r*4096;j+=4096){
   const a=controls.bins.get(k+i+j)
   if(!a)continue
   for(const q of a){
     const align=q.ux*v.rx+q.uz*v.rz
     if(q.stop){
       if(v.f.flags&1||v.service?.plan||v.kind!=='bus'||q.pt===v.served||align*q.side>0||abs(align)<.77)continue
       if(q.f!==v.f&&(!q.f.name||q.f.name!==v.f.name))continue
       const x=q.x-v.p.x,z=q.z-v.p.z
       const d=x*v.fx+z*v.fz,u=x*v.rx+z*v.rz
       if(d>48||d<-.7||abs(u)>v.f.h*.51+2)continue
       if(v.service&&!v.service.stops.has(q.pt))continue
       const gap=d-1.53
       if(gap<-.7)continue
       limit=min(limit,gap)
       if(gap<.4&&v.speed<1.19)serveAt(v,q.pt)
     }else{
       const phase=(t+q.phase)%32
       let projected=v.f.flags&1?Infinity:signalGap(v,q,align)
       if(q.depth&&projected>=-.16&&projected<47&&align>.926){
         const old=v.crossingGate
         if(!old||old.q===q||old.at>v.arc+projected){
            const m=v.crossingGate??={}
            m.q=q;m.at=v.arc+projected;m.exit=m.at+q.depth+v.length
         }
       }
       if(phase<12)continue
       if(v.committed===q&&t<v.clearBy){
          if(v.speed>.713)continue
          v.committed=null
       }
       let gap=projected
       if(gap===Infinity||align<.978&&gap>5)gap=min(gap,upcomingLight(v,q))
       if(gap<-.676||gap===Infinity)continue
       // Decide once on amber. If stopping would require abrupt braking,
       // keep the right of way until the last axle has cleared the line.
       // A driver already braking on amber must keep braking. A small
       // change in the estimated stopping distance during deceleration
       // must never make them accelerate into the last fraction of amber.
       if(phase<15&&braking!==q&&v.speed>.65&&v.speed*(v.speed*(v.kind==='bus'?.161:.137)+.245)>gap){
         v.committed=q;v.clearBy=t+16.52-phase
         continue
       }
       if(gap<v.lightGap){v.redLight=q;v.lightGap=gap}
       limit=min(gap,limit)
     }
   }
 }
 return limit
}

export function localStreets(road,net,p,radius){
 const seen=new Set(),candidate=[]
 for(let i=floor((p.x-radius)/64);i<=floor((p.x+radius)/64);i++)
 for(let j=floor((p.z-radius)/64);j<=floor((p.z+radius)/64);j++){
   const list=road.waysInCell(i,j)
   for(const f of list){
     if(seen.has(f)||f.type>18||f.flags&2||f.h<3.52)continue
     seen.add(f)
     const q=closest(f,p.x,p.z,radius*radius)
     if(!q)continue
     const spans=net.spans(f)
     if(!spans)continue
     for(const {forward,reverse} of spans){
       const d=hypot(p.x-forward.start.x,p.z-forward.start.z)
       if(forward.length<8.61||d-forward.length>radius)continue
       const score=sqrt(q.d2)+abs(d-forward.length*.5)*.36
       candidate.push({edge:forward,score})
       if(reverse)candidate.push({edge:reverse,score})
     }
   }
 }
 candidate.sort((a,b)=>a.score-b.score)
 return candidate
}

// Avoid creating a new car part way through an intersection. The
// live approach and exit clearances use the swept-body solver instead.
const topology=new WeakMap()
function conflict(node){
 if(topology.has(node))return topology.get(node)
 let radius=0
 if(node.next.length>1){
   for(const e of node.next)radius=max(radius,e.f.h*.614+1.12)
 }
 topology.set(node,radius)
 return radius
}
export function inJunction(v){
 const list=v.path
 for(let i=v.cursor;i<list.length-1;i++){
   const p=list[i],s=p.s-v.arc
   if(s>25)break
   if(s<.022||p.e===p.out)continue
   const r=conflict(p.e.end)
   if(!r)continue
   if(s<max(r,p.e.f.h*.614+1.12)+v.length*.5+.3)return true
   if(s>14)break
 }
 return false
}
