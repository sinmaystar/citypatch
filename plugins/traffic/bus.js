import {t as msg} from './messages.js'
// A shelter makes a physical stop, not a teleport. A passenger can signal
// from the covered platform and see the selected service drive up from the
// preceding road spans. Signed lanes and doors are shared with through buses.
import {lineStops,servicePlan,routeLabel} from './routes.js'
import {beginLane,extendLane,locate,meanLane} from './path.js'
const {abs,hypot,max,min,floor}=Math
const sign=(k)=>k>0?'forward':'reverse'
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const stops=new WeakMap()

function usableStop(road,source){
 const pt=source.pt
 if(stops.has(pt))return stops.get(pt)
 const found=road.platforms(pt.x,pt.z).find(q=>q.pt===pt)
 stops.set(pt,found)
 return found
}
export function platformAt(road,all,p){
 let best,score=Infinity
 for(const q of all){
   if(!q.stop||!q.pt.bus||abs(q.pt.x-p.x)>33||abs(q.pt.z-p.z)>33)continue
   const stop=usableStop(road,q)
   if(!stop||abs(p.y-stop.y)>.99)continue
   const x=p.x-stop.x,z=p.z-stop.z
   const u=x*stop.ux+z*stop.uz,s=x*stop.uz-z*stop.ux
   const d=u*u+s*s
   if(u< -2.36||u>2.04||abs(s)>6.96||d>=score)continue
   best=stop;score=d
 }
 return best
}

// Walk the signed relation backwards. A relation may be fragmented,
// so only a literal common node may connect two successive source ways.
function feeder(road,graph,line,q){
 const path=line.path,k=path[q.at]
 const row=graph.spans(q.f)
 const i=row?.findIndex(a=>a.forward.last>=q.i)??-1
 if(i<0)return
 const initial=row[i][sign(k)]
 if(!initial)return
 const a=q.f.pts,e=initial,dir=e.step
 let s=0
 for(let n=e.first;n!==e.last;n+=dir){
   const length=hypot(a[n]-a[n+dir],a[n+1]-a[n+1+dir])
   if(max(n,n+dir)===q.i){s+=length*q.t;break}
   s+=length
 }
 const choices=[{e,at:q.at,s}]
 let end=e.start,j=q.at,l=i,f=k,sequence=row
 while(s<478&&j>=0){
    l+=f>0?-1:1
    if(l<0||l>=sequence.length){
      f=path[--j]
      if(!f)break
      const ways=graph.spans(road.way(abs(f)-1))
      if(!ways?.length)break
      sequence=ways;l=f>0?ways.length-1:0
    }
    const next=sequence[l][sign(f)]
    if(!next||next.end!==end)break
    s+=next.length
    choices.push({e:next,at:j,s})
    end=next.start
 }
 return choices
}

// Do not advertise a destination across a discontinuity, even when both
// halves separately have valid station positions. The same signed chain
// must reach the next boarding point without jumping a road or a tunnel.
function connected(road,graph,line,order,j){
 const plan=lineStops(road,line)
 let end
 for(let i=j;i<line.path.length;i++){
   const k=line.path[i]
   if(!k)return false
   const f=road.way(abs(k)-1),pairs=graph.spans(f)
   if(!pairs?.length)return false
   const first=k>0?pairs[0].forward:pairs.at(-1).reverse
   const last=k>0?pairs.at(-1).forward:pairs[0].reverse
   if(!first||!last||end&&first.start!==end)return false
   const next=plan.get(i)?.find(q=>q.order>order)
   if(next)return next.order===order+1
   end=last.end
 }
 return false
}

function match(road,graph,station,row){
 const {line,order}=row
 const plan=lineStops(road,line)
 for(const [j,calls] of plan)for(const q of calls){
    if(q.order!==order||q.f!==station.f)continue
    const a=q.f.pts,d=line.path[j]>0?1:-1
    const dx=(a[q.i]-a[q.i-2])*d,dz=(a[q.i+1]-a[q.i-1])*d
    if((dx*station.uz-dz*station.ux)<hypot(dx,dz)*.89)continue
    const u=(q.x-station.x)*station.ux+(q.z-station.z)*station.uz+meanLane(road,q.f,0)
    if(u<2.89||u>5.92)continue
    if(!connected(road,graph,line,order,j))continue
    const choices=feeder(road,graph,line,q)
    if(choices?.at(-1)?.s>57)return {line,order,choices}
 }
}

// Prefer the line whose subsequent stops come closest to a map marker.
// With no destination, prefer an actual approaching bus or a regular route.
export function timetable(routes,road,graph,station,waypoint){
 let calls=routes.timetables.get(station)
 if(!calls){
   const at=routes.platforms.get(station.pt)||[]
   calls=at.map(row=>match(road,graph,station,row)).filter(Boolean)
   routes.timetables.set(station,calls)
 }
 if(!waypoint)return calls
 const scored=[]
 for(const q of calls){
   let d=Infinity
   for(let i=q.order+1;i<q.line.station.length;i++){
     const next=q.line.station[i],r=distance(next,waypoint)
     if(r<d)d=r
   }
   scored.push({q,d})
 }
 scored.sort((a,b)=>a.d-b.d)
 return scored.map(a=>a.q)
}

export function enteringService(vehicles,station,options,approach=106){
 let nearest,range=approach
 for(const v of vehicles){
   if(v.kind!=='bus'||v.airport||!v.service?.plan||v.halt||v.damage?.power===0)continue
   if(!options.some(q=>q.line===v.service.line))continue
   if(v.atStop===station.pt&&v.hold>.4)return v
   const q=v.service.calls.find(a=>a.pt===station.pt)
   if(!q||q.at-v.arc>range||q.at-v.arc<-.46)continue
   nearest=v;range=q.at-v.arc
 }
 return nearest
}

export function launchBus(road,graph,station,options,make,clear){
 for(const plan of options){
   const {line,choices}=plan
   const v=make()
   // Aim for a vacant lane about 14 seconds upstream. Check the whole
   // vehicle against actors, stopped traffic, and the player's sight line.
   for(const d of [152,177,137,210,231,115,91,264,73,61,306,193,202,219,249,281,335,354,377,395,419,447]){
     const start=choices.find(a=>a.s>=d)
     if(!start)continue
     const {e,at,s}=start,arc=s-d
     if(arc<1.95||arc>e.length-2.04)continue
     servicePlan(road,graph,v,line,at)
     beginLane(v,e,arc)
     if(v.blocked||v.end&&v.end<v.arc+d+25)continue
     locate(road,v,0)
     if(!clear(v))continue
     extendLane(v,d+149)
     const target=v.service.calls.find(a=>a.pt===station.pt&&a.at>=v.arc+12)
     if(!target||v.end&&v.end-target.at<38)continue
     if(v.service.calls[0]!==target&&v.service.calls[0].at-v.arc<14)continue
     v.speed=min(10.68,6.22+e.f.h*.289)
     return v
   }
 }
}

export function waitLabel(v,station){
 const info=routeLabel(v)
 if(v.atStop===station.pt)return v.doors>.56?msg('board',{vehicle:info}):msg('doorsOpening',{vehicle:info})
 const target=v.service.calls.find(a=>a.pt===station.pt)
 const d=max(0,(target?.at??v.arc)-v.arc)
 const state=d<13?msg('pullingIn'):d<26?msg('dueSoon'):msg('busDistance',{distance:floor(d)})
 return msg('cancelWait',{vehicle:info,status:state})
}


// Leave by the rear door between bollards. The accessible boarding
// strip is offset from the real shelter centre, clear of the bench.
export function platformExit(road,v,inside){
 const pt=v.atStop
 if(!pt?.bus||v.airport)return
 const q=usableStop(road,{pt})
 if(!q||v.rx*q.ux+v.rz*q.uz<.88||abs(q.y-v.p.y)>1.17)return
 const x=v.p.x-q.x,z=v.p.z-q.z
 const u=x*q.ux+z*q.uz
 const s=x*q.uz-z*q.ux-(v.model.doors?.[1]??0)
 if(u<2.54||u>6.86||abs(s)>7.1)return
 const t=max(-3.725,min(3.725,1.49*(floor(s/1.49)+.5)))
 const X=q.x+q.ux*.59+q.uz*t,Z=q.z+q.uz*.59-q.ux*t
 const Y=q.y+.184
 if(inside(X,Z)||road.treesNear(X,Z,.444))return
 return {x:X,y:Y,z:Z}
}

