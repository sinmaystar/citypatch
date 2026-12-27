import {closest} from './survey/data.js'
import {t} from './messages.js'

const {hypot,min,max}=Math
export const formatDistance=m=>m>=1000?
  t.number(m/1000,{style:'unit',unit:'kilometer',minimumFractionDigits:2,maximumFractionDigits:2}):
  t.number(m,{style:'unit',unit:'meter',maximumFractionDigits:0})

export function routeSummary(path,goal){
 if(!path)return t('route.bearing',{name:goal.name})
 const walk=path.foot?path.length:(path.entry?.length??0)+(path.exit?.length??0)
 return [!path.foot&&t('route.drive',{distance:formatDistance(path.length)}),
   walk&&t('route.walk',{distance:formatDistance(walk)})].filter(Boolean).join('  ·  ')
}

export function routeInstruction(n){
 if(!n)return ''
 const action=n.bearing?'bearing':n.stop?'stop':n.turn>.4?'right':n.turn<-.4?'left':'straight'
 return t('route.instruction',{action:t('route.turn.'+action),distance:formatDistance(n.distance),name:n.name})
}

const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const nearby=(p,goal)=>gap(p,goal)<4
const levelTolerance=2
export const sameWaypointLevel=(p,goal)=>absLevel(p,goal)<=levelTolerance
export const waypointReached=(p,goal)=>nearby(p,goal)&&sameWaypointLevel(p,goal)
function absLevel(p,goal){return Math.abs((goal.y??p.y)-p.y)}
export function routeLevelHint(p,goal){
 if(!goal||!nearby(p,goal)||absLevel(p,goal)<=levelTolerance)return ''
 return t(goal.y>p.y?'route.above':'route.below',{distance:formatDistance(absLevel(p,goal))})
}
// A route can pass the same bridge, street or district twice. Prefer
// continuity around the last place the player was actually matched.
function position(route,p){
 const last=route.cursor
 if(last){
    const {pts}=route
    let best=null,d=route.foot?54:224
    for(let i=max(2,last.i-14);i<min(pts.length,last.i+32);i+=2){
       const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z
       const t=max(0,min(1,((p.x-x)*dx+(p.z-z)*dz)/max(.00001,dx*dx+dz*dz)))
       const d2=(x+t*dx-p.x)**2+(z+t*dz-p.z)**2
       const step=route.distance[i/2-1]+t*(route.distance[i/2]-route.distance[i/2-1])-last.s
       const value=d2+.001*step*step+max(0,-step-3)*.21
       if(value<d){best={i,t,d2,x:x+t*dx,z:z+t*dz};d=value}
    }
    if(best)return best
 }
 return closest(route,p.x,p.z,120*120)
}
function instruction(plan,route,q,goal){
 const i=q.i/2,{pts,names,distance,segments=names}=route
 const s=distance[i-1]*(1-q.t)+distance[i]*q.t
 q.s=s;route.cursor=q
 const here=segments[i]
 let end=i
 while(end+1<segments.length&&(segments[end+1]===here||!segments[end+1]))end++
 const angle=j=>Math.atan2(pts[j*2]-pts[j*2-2],pts[j*2-1]-pts[j*2+1])
 let turn=0
 if(end+1<names.length){
  const diff=angle(end+1)-angle(end)
  turn=Math.atan2(Math.sin(diff),Math.cos(diff))
 }
 const remaining=route.length-s
 const last=!segments[end+1]
 const stop=plan.exit&&plan.part==='road'&&last
 const foot=!!route.foot
 let name=names[end+1]||goal.name||t('route.pin')
 if(foot&&last&&plan.part==='entry')name=plan.start.f.name||t('route.pickup')
 if(stop)name=t('route.continueOnFoot',{distance:formatDistance(plan.exit.length)})
 return Object.freeze({name,distance:max(0,distance[end]-s),remaining,turn,foot,bearing:foot&&route.kinds?.[i]===0,stop:!!stop})
}

// This adapter owns the itinerary and its live progress. The atlas can draw
// the underlying walk/road/parking legs. The plugin API gets the current leg
// as immutable coordinates and one instruction, with no graph or game state.
export class RoadGuidance{
 #source
 #graph
 #route
 constructor(source){this.#source=source}
 prepare(){this.#graph??=this.#source.roads?.()}
 clear(){this.#route=undefined}
 get path(){return this.#route?.path}
 get next(){return this.#route?.next}
 get plan(){
   const leg=this.#route?.leg
   if(leg)return Object.freeze({mode:leg.foot?'walk':'road',points:Object.freeze(leg.pts),next:this.next})
 }
 #compute({goal,origin,mode,road,time},previous){
   const state={goal,mode,road,time,tick:time}
   if(mode==='unavailable'||!this.#source.valid?.(goal)||nearby(origin,goal))return state
   const last=previous?.path
   if(mode==='walk'&&previous?.mode==='road'&&previous.goal===goal&&last?.exit&&gap(origin,last.stop)<21){
     last.part='exit'
     return {...state,path:last,leg:last.exit}
   }
   const direct=mode==='walk'&&gap(origin,goal)<1350?this.#source.walk?.(origin,goal):null
   if(!direct&&!road)return state
   if(!direct)this.prepare()
   const path=direct??this.#graph?.route(origin,goal)
   if(!path)return state
   path.part=path.foot?'walk':mode==='road'?'road':'entry'
   return {...state,path,leg:path.part==='entry'?path.entry:path}
 }
 update(input){
   const {goal,origin,mode,road,time,airborne,reroute}=input
   if(!goal){this.clear();return}
   let state=this.#route
   if(!state||state.goal!==goal||state.mode!==mode||state.road!==road){
     state=this.#route=this.#compute(input,state)
   }
   if(!state.leg)return
   if(airborne&&mode==='walk'){state.next=undefined;return}
   if(state.tick>time)return
   state.tick=time+.32
   const q=position(state.leg,origin)
   if(q&&q.d2<=(state.leg.foot?22:51)**2){
     state.next=instruction(state.path,state.leg,q,goal)
   }else{
     state.next=undefined
     if(reroute&&time-state.time>5&&gap(origin,goal)>8)this.#route=this.#compute(input)
   }
 }
}
