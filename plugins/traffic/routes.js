import {t as msg} from './messages.js'
// OSM route directions are sequences of signed base-map way numbers.
// Streets can split a long way into several junction-to-junction spans.
// Resolve each turn on demand, keeping a small cursor per active bus.
import {closest} from '../../src/engine/survey/data.js'
const {abs,min,max}=Math
const destination=s=>s.replace(/ (Temporary )?(Bus )?(Interchange|Terminal)$/i,'')
                      .replace('International','Int’l')
export function busRoutes(road,title){
  const roads=new WeakMap(),platforms=new WeakMap(),system={roads,platforms,all:[],timetables:new WeakMap()}
  const used=new Set()
  for(const [ref,from,to,path,visits,id,label] of road.services){
    const station=visits.map(road.stop).filter(Boolean)
    const route={id,ref,from,to,loop:from===to,display:label??destination(title?to.replace(title+' ',''):to),path,station}
    system.all.push(route)
    for(const [order,stop] of station.entries()){
      if(order===station.length-1)continue
      let calls=platforms.get(stop)
      if(!calls)platforms.set(stop,calls=[])
      calls.push({line:route,order})
    }
    for(let j=0;j<path.length;j++){
      const k=path[j]
      if(!k)continue
      const f=road.way(abs(k)-1)
      let list=roads.get(f)
      if(!list){list=[];roads.set(f,list)}
      list.push(((system.all.length-1)*4096)+j)
    }
    used.add(ref)
  }
  system.services=used.size
  return system
}
// Disjoint relation fragments (underpasses and off-map sections) do not
// create fictional turns. Keep a planned trip on the same signed route
// until the actual road network ends, then alight before the missing part.
export function beginService(system,road,graph,e,v){
  const candidates=system.roads.get(e.f)
  if(!candidates)return false
  let choice,at=0,seen=0
  for(const code of candidates){
    const line=system.all[code>>12],k=code&4095,a=line.path
    if(e.step*a[k]<=0||!a[k+1]||!a[k+2]||!line.station.length)continue
    // Rare short-working and peak-hour variants should not outnumber
    // the ordinary service sharing these stops and this direction.
    if(/[A-Z]$/.test(line.ref)&&v.rand()<.69)continue
    if(v.rand()*++seen<=1){choice=line;at=k}
  }
  if(!choice)return false
  servicePlan(road,graph,v,choice,at)
  return true
}
export function nextService(v){
  const s=v.service,e=v.edge,a=s.line.path
  const step=e.step
  const f=e.f,rows=s.graph.spans(f),dir=step>0?'forward':'reverse'
  if(step>0?e.last!==f.pts.length-2:e.last!==0){
    for(const pair of rows){
      const next=pair[dir]
      if(next?.first===e.last&&next.start===e.end)return next
    }
  }
  let next=s.at+1
  if(next>=a.length&&s.line.loop)next=0
  for(let j=next;j<min(a.length,next+5);j++){
    const k=a[j]
    if(!k)continue
    const target=s.road.way(abs(k)-1),spans=s.graph.spans(target)
    if(!spans?.length)continue
    const b=k>0?spans[0].forward:spans.at(-1).reverse
    // A terminus bay may have the same two nodes as the return lane,
    // yet follow a separate surveyed loop. Reject only a literal U-turn
    // on the same segment, not the second side of that loop.
    if(!b||b.start!==e.end||b.end===e.start&&b.f===e.f)continue
    s.at=j
    return b
  }
  s.terminate=true
}
export const stopName=point=>point?.bus?.label??point?.bus?.name??''

export function stationOf(v){
  const s=v.service
  if(!s)return ''
  const at=v.atStop&&v.doors>.085
  if(at)return stopName(v.atStop)
  if(s.next?.bus)return stopName(s.next)
  // Destination display estimates the upcoming platform in the travelled
  // direction. Once a scheduled stop is reached the exact order takes over.
  const a=s.line.station
  let near=1e9,j=0
  for(let i=0;i<a.length;i++){
    const dx=a[i].x-v.p.x,dz=a[i].z-v.p.z
    const forward=dx*v.fx+dz*v.fz
    const r=dx*dx+dz*dz+max(0,-forward)*2
    if(r<near){near=r;j=forward>0?i:min(a.length-1,i+1)}
  }
  s.next=a[j];s.cursor=j
  return stopName(s.next)
}
export function serveAt(v,platform){
  v.atStop=platform;v.served=platform
  v.hold=max(v.hold,5.747+(v.seed%5)*.454)
  const s=v.service
  if(!s)return
  const stops=s.line.station
  let j=stops.indexOf(platform,max(0,(s.cursor||0)-2))
  if(j<0)j=stops.indexOf(platform)
  s.next=stops[j+1]||stops.at(-1)
  s.cursor=j+1
  s.count=(s.count||0)+1
}
export function routeLabel(v){
  const l=v.service?.line
  return l?l.ref+' · '+l.display:msg('bus')
}

// Match the platform against its actual direction of travel once. At
// interchanges the geographically closest street may be the wrong level,
// a taxi slip or the opposite carriageway. A signed way and its vertex
// span disambiguate the door position even for a long through route.
export function lineStops(road,line){
 if(line.boarding)return line.boarding
 const boarding=line.boarding=new Map()
 let scan=0
 for(const [order,pt] of line.station.entries()){
   const {x,z}=pt
   let score=32**2,match
   for(let j=scan;j<line.path.length;j++){
     const id=line.path[j]
     if(!id)continue
     const f=road.way(abs(id)-1)
     if(x<f.left-32||x>f.right+32||z<f.top-32||z>f.bottom+32)continue
     const q=closest(f,x,z,score)
     if(!q)continue
     const a=f.pts,dx=a[q.i]-a[q.i-2],dz=a[q.i+1]-a[q.i-1]
     const right=((z-q.z)*dx-(x-q.x)*dz)*Math.sign(id)>0
     const reach=q.d2+(right?282:0)+(j-scan)*.142+(f.flags&1?16:0)
     if(reach>=score)continue
     score=reach
     match={pt,order,at:j,i:q.i,vertex:q.i/2+q.t-1,t:id>0?q.t:1-q.t,x:q.x,z:q.z,f}
     if(j-scan<=11&&reach<10)break
   }
   if(!match)continue
   const j=match.at
   let list=boarding.get(j)
   if(!list){list=[];boarding.set(j,list)}
   list.push(match)
   scan=j
 }
 return boarding
}
export function servicePlan(road,graph,v,choice,at){
 const plan=lineStops(road,choice),calls=[]
 const s=v.service={road,graph,line:choice,at,plan,calls,cursor:-1,next:null}
 for(const [j,platforms] of plan)if(j>=at){
   s.cursor=platforms[0].order;s.next=platforms[0].pt
   break
 }
 return s
}
export function schedulePlatform(v,i,start,end){
 const s=v.service
 const list=s?.plan?.get(s.at)
 if(!list)return
 for(const q of list){
   if(q.i!==i)continue
   const at=start+(end-start)*q.t+5.231+(v.model?.doors?.[0]??-4.757)
   if(at<v.arc-.27){
     s.cursor=q.order+1
     s.next=s.line.station[s.cursor]||null
     continue
   }
   s.calls.push({at,pt:q.pt,order:q.order})
 }
}
export function busApproach(v){
 const s=v.service,a=s.calls
 while(a.length&&a[0].at<v.arc-2.1)a.shift()
 if(!a.length)return Infinity
 const q=a[0]
 s.next=q.pt;s.cursor=q.order
 const gap=q.at-v.arc
 if(gap<.326&&v.speed<.824){
   serveAt(v,q.pt)
   a.shift()
 }
 return gap
}

