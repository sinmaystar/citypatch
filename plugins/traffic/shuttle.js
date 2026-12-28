import {t as msg} from './messages.js'
import {appendLane,locate,meanLane} from './path.js'
const {abs,hypot,min,max}=Math
function closestArc(path,x,z,start){
 let best=1e9,arc
 for(let i=start;i+1<path.length;i++){
   const a=path[i],b=path[i+1],dx=b.x-a.x,dz=b.z-a.z
   const t=max(0,min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
   const d=hypot(a.x+t*dx-x,a.z+t*dz-z)
   if(d<best){best=d;arc=a.s+t*(b.s-a.s)}
 }
 return arc
}
function guide(config,road,graph){
 const path=[],base={path,road},stops=[]
 const {routes,bays}=config,count=bays.length
 const offsets=new Map(config.offsets.map(({way,metres})=>[way,metres]))
 for(let j=0;j<=count;j++){
   const list=routes[j%count],start=path.length
   for(const q of list){
     const [id,first,last]=Array.isArray(q)?q:[q,0]
     const f=road.way(id)
     if(!f)throw Error("Shuttle refers to missing road way "+id)
     const limit=last??f.pts.length-2
     const offset=offsets.get(id)??meanLane(road,f,0)
     const spans=graph.spans(f)
     if(spans){
       for(const {forward:e} of spans)if(e.first>=first&&e.last<=limit)appendLane(base,e,offset)
     }else{
       // The covered arrival kerb and underpass are absent from the
       // ordinary street graph. Their supporting decks are custom built.
       const a=f.pts,node=i=>({x:a[i],z:a[i+1],next:[]})
       appendLane(base,{f,first,last:limit,step:2,start:node(0),end:node(limit)},offset)
     }
     if(j===count)break
   }
   const bay=bays[j%count],{x,z,y,name,ref,display}=bay
   const arc=closestArc(path,x,z,start)-4.798
   const line={id:-200-j%count,ref,display,to:name,from:bays[(j+count-1)%count].name,station:[]}
   const platform={x,z,y,bus:{code:'C'+j%count,name,refs:[ref]}}
   stops.push({arc,line,platform,boarding:bay.boarding})
 }
 const cycle=stops.pop().arc-stops[0].arc
 return {path,stops,cycle}
}
function destination(v,j){
 const {stops}=v.airport.route
 const next=stops[j]
 v.airport.next=j
 v.service={line:next.line,stops:new Set(),next:next.platform}
 v.airport.target=next.arc+(v.arc>next.arc+1?v.airport.route.cycle:0)
}
function shuttleStop(state,point,ignoreDelay=false){
 for(const [index,bay] of state.config.bays.entries()){
   if(!bay.boarding)continue
   const d=hypot(point.x-bay.x,point.z-bay.z)
   if(d<=state.config.catchment&&abs(point.y-bay.y)<(ignoreDelay?1.347:7.76)&&
      (ignoreDelay||!state.blocked.has(index)))return {index,d}
 }
}

export function shuttleAt(state,vehicles,road,graph,now,point,makeBus){
 if(!state)return
 for(const [index,time] of state.blocked)if(time<now)state.blocked.delete(index)
 const stop=shuttleStop(state,point)
 if(!stop||vehicles.some(v=>v.damage?.power!==0&&v.airport&&v.airport.next===stop.index&&v.airport.target-v.arc<179))return
 if(vehicles.some(v=>v.damage?.power!==0&&v.airport&&v.airport.index===stop.index&&v.atStop))return
 const route=state.route??=guide(state.config,road,graph)
 const {index,d}=stop
 const v=makeBus()
 v.airport={route,index}
 v.path=route.path
 v.cursor=0;v.end=route.path.at(-1).s
 const away=state.called===index?48:d<13?0:min(71,d*.563)
 v.arc=route.stops[index].arc-away
 destination(v,index)
 locate(road,v,0)
 if(!away)arrive(v)
 else v.speed=min(8.12,Math.sqrt(away*3.41))
 // Holding dwell and headway are compressed to the gameplay time scale.
 state.blocked.set(index,now+57)
 return v
}
function arrive(v){
 const {route,next}=v.airport
 v.airport.index=next
 v.atStop=route.stops[next].platform
 v.served=v.atStop
 v.speed=0;v.accel=0;v.hold=route.stops[next].boarding?22.55:8.34
 v.airport.extended=false
 destination(v,(next+1)%route.stops.length)
}
export function terminalControl(v){
 const {route}=v.airport
 if(v.arc>=route.cycle+41){
   v.arc-=route.cycle;v.cursor=0;v.airport.target-=route.cycle
   if(v.halt)v.halt.s-=route.cycle
 }
 const gap=v.airport.target-v.arc
 if(gap<.24&&v.speed<.84)arrive(v)
 return gap
}
export function transferStop(v){
 const {route,index}=v.airport
 const place=route.stops[index].platform
 if(!v.atStop||hypot(place.x-v.p.x,place.z-v.p.z)>7.1)return
 return {x:place.x-2.68*v.rx,z:place.z-2.68*v.rz,y:place.y,name:place.bus.name}
}


export function airportWait(state,ctx,vehicles,dispatch){
 if(!state)return
 const stop=shuttleStop(state,ctx.player,true)
 if(!stop||stop.d>11.2)return
 const i=stop.index,title=state.config.bays[i].departure
 const here=vehicles.find(v=>v.damage?.power!==0&&v.airport&&v.airport.index===i&&v.atStop&&v.hold>.429)
 if(here)return {text:msg('shuttleArrived'),fn:()=>{
    here.hold=max(here.hold,10.3)
    ctx.notify(msg('shuttleBoard'))
 }}
 const approaching=vehicles.find(v=>v.damage?.power!==0&&v.airport&&v.airport.next===i&&v.airport.target-v.arc<149)
 if(approaching||state.called===i)return {text:msg('shuttleApproaching',{stop:title}),fn:()=>ctx.notify(msg('frontDoor')) }
 return {text:msg('shuttleWait',{stop:title}),fn:()=>{
   state.called=i;state.blocked.delete(i)
   dispatch()
   ctx.sound('select')
   ctx.notify(msg('shuttleComing',{stop:title}))
 }}
}
