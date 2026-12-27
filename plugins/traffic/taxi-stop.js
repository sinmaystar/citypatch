import {closest} from '../../src/engine/survey/data.js'
import {clamp,extendLane,inJunction,lanePose,reservedLane} from './path.js'

const {abs,hypot,max,min}=Math
const stepReach=1.75
const left=[-1],either=[-1,1]
const sides=edge=>edge.f.flags&4?either:left

function kerbAt(v,position,edge,rx,rz,direction){
 const f=edge.f
 const authored=direction<0?v.road.kerb?.(position,f):undefined
 if(authored)return {...authored,offset:0}
 if(f.flags&2||v.road.expressway(f)||direction<0&&reservedLane(v.road,edge,v.hour()))return
 const centre=closest(f,position.x,position.z,f.h*f.h)
 if(!centre||centre.t<.001&&centre.i===2||centre.t>.999&&centre.i===f.pts.length-2)return
 const side=(position.x-centre.x)*rx+(position.z-centre.z)*rz
 const edgeWidth=f.h*.5-(direction*edge.step>0?(f.kerbShift??0):0)
 const stepOut=edgeWidth+.83
 return {
   x:centre.x+direction*rx*stepOut,z:centre.z+direction*rz*stepOut,
   offset:direction*(edgeWidth-v.width*.5-.43)-side
 }
}

function sidewalk(v,ctx,position,edge,rx,rz,direction){
 const kerb=kerbAt(v,position,edge,rx,rz,direction)
 if(!kerb)return
 const {x,z}=kerb
 const y=kerb.y??(ctx.terrain.ground??ctx.terrain.surface)(x,z,position.y+1.08)
 if(y<.14||abs(y-position.y)>.8||ctx.terrain.inside(x,z)||ctx.terrain.flooded?.(x,z,y)||v.road.treesNear(x,z,.48))return
 if(kerb.y==null){
   const cellX=Math.floor(x/64),cellZ=Math.floor(z/64)
   const roads=new Set()
   for(let i=cellX-1;i<=cellX+1;i++)for(let j=cellZ-1;j<=cellZ+1;j++){
     for(const f of v.road.waysInCell(i,j)??[])roads.add(f)
   }
   for(const f of roads){
     if(f===edge.f||f.type>19||!closest(f,x,z,(f.h*.5+.26)**2))continue
     if(abs(v.road.roadY(f,x,z)-y)<1.08)return
   }
 }
 return {...kerb,y}
}

export function taxiLanding(v,ctx){
 const preferred=v.halt?.side
 for(const direction of preferred?[preferred]:sides(v.current)){
   const q=sidewalk(v,ctx,v.p,v.current,v.rx,v.rz,direction)
   if(q&&hypot(q.x-v.p.x,q.z-v.p.z)<=v.width*.5+stepReach)return q
 }
}

export function atTaxiTerminus(v){
 if(!v.end||v.speed>=.19||v.backing||v.redLight||v.horizon?.entered||inJunction(v)||v.road.expressway(v.f))return false
 let car=v,remaining=v.end-v.arc
 if(remaining>28)return false
 // The back of a stopped queue can be several car lengths from the
 // road end. Confirm that its leader has reached the same terminus.
 while(remaining>car.length*.5+1.15){
   const lead=car.yieldTo
   if(!lead?.end||lead.edge!==v.edge||lead.speed>=.19||lead.end-lead.arc>=remaining)return false
   car=lead;remaining=car.end-car.arc
 }
 return true
}

export function terminalTaxiLanding(v,ctx,available){
 if(!atTaxiTerminus(v))return
 const side=v.width*.5+.64,front=v.length*.5+.61
 // At a dry dead end, the lane itself can be the only pedestrian
 // connection. Keep the car parked and stay within reach of the door.
 for(const [u,s] of [[-side,0],[side,0],[0,front],[0,-front]]){
   const x=v.p.x+v.rx*u+v.fx*s,z=v.p.z+v.rz*u+v.fz*s
   const y=(ctx.terrain.ground??ctx.terrain.surface)(x,z,v.p.y+.65)
   const point={x,y,z}
   if(y<.14||abs(y-v.p.y)>.62||ctx.terrain.flooded?.(x,z,y)||!available(point))continue
   const footprint={...point}
   if(ctx.physics.move?.(footprint,0,0,.35,1.76,.18)||hypot(footprint.x-x,footprint.z-z)>.02)continue
   return point
 }
}

function laneSample(v,s){
 const q=lanePose(v,s,{}),length=hypot(q.dx,q.dz)||1
 q.rx=-q.dz/length;q.rz=q.dx/length
 q.y=v.road.roadY(q.e.f,q.x,q.z)
 return q
}

// Alter just the future lane. Each end of the offset returns to the
// existing path with zero lateral slope. Clearance uses the same samples
// as it does for any other car, including the return after the stop.
function shiftedPath(v,ctx,begin,stop,end,offset){
 const path=v.path,blend=distance=>{
   const t=clamp(distance,0,1)
   return t*t*(3-2*t)
 }
 const out=[]
 let stopArc
 const append=(a,b,s)=>{
   const t=(s-a.s)/(b.s-a.s),d=offset*min(blend((s-begin)/(stop-3-begin)),blend((end-s)/(end-stop-3)))
   const x=a.x+(b.x-a.x)*t+d*a.rx,z=a.z+(b.z-a.z)*t+d*a.rz
   const last=out.at(-1)
   if(abs(d)>.001&&ctx.physics.hullBlocked({
     position:{x,y:v.road.roadY(a.out.f,x,z),z},yaw:Math.atan2(a.rz,a.rx),
     width:v.width,length:v.length,height:v.height
   }))return false
   const arc=last?last.s+hypot(x-last.x,z-last.z):a.s
   if(s===stop)stopArc=arc
   out.push({...a,x,z,s:arc,k:a.k+d})
   return true
 }
 let i=0
 // Preserve the cursor and all samples preceding the steering manoeuvre.
 while(i+1<path.length&&path[i+1].s<begin)out.push(path[i++])
 for(;i+1<path.length;i++){
   const a=path[i],b=path[i+1]
   if(a.s> end||b.s<begin){
     const last=out.at(-1)
     out.push({...a,s:last?last.s+hypot(a.x-last.x,a.z-last.z):a.s})
     continue
   }
   const samples=[a.s,...[begin,stop-3,stop,stop+3,end].filter(s=>s>a.s&&s<b.s)]
   for(let s=a.s+2;s<b.s;s+=2)samples.push(s)
   samples.sort((a,b)=>a-b)
   for(const s of new Set(samples))if(!append(a,b,s))return
 }
 const last=out.at(-1),tail=path.at(-1)
 out.push({...tail,s:last.s+hypot(tail.x-last.x,tail.z-last.z)})
 if(stopArc!=null)return {path:out,stopArc}
}

export function planTaxiStop(v,ctx,distance){
 const horizon=v.arc+distance+75
 if(!v.end&&v.path.at(-1).s<horizon+20)extendLane(v,distance+95)
 const last=v.path.at(-1).s,gate=v.crossingGate
 for(let s=v.arc+max(.1,distance);s<min(horizon,last-4);s+=2.5){
   if(gate&&s>gate.at-2.7&&s<gate.exit+3.5)continue
   const pose=laneSample(v,s)
   for(const direction of sides(pose.e)){
     const q=sidewalk(v,ctx,pose,pose.e,pose.rx,pose.rz,direction)
     if(!q)continue
     const reach=hypot(q.x-pose.x,q.z-pose.z)
     if(reach<=v.width*.5+stepReach)return {arc:s,side:direction}
     const delta=Math.sign(q.offset)*(reach-(v.width*.5+1.43))
     const run=max(4,abs(delta)*4+1,v.speed*.7)
     const begin=s-run-3,end=s+run+3
     if(begin<v.arc+4||end>last||gate&&begin<gate.exit+2&&end>gate.at-2)continue
     if([begin,s-3,s+3,end].some(at=>{
       const p=laneSample(v,at)
       return p.rx*pose.rx+p.rz*pose.rz<.84||p.e.f.flags&2
     }))continue
     const diverted=shiftedPath(v,ctx,begin,s,end,delta)
     if(!diverted)continue
     v.path=diverted.path
     if(v.end)v.end=v.path.at(-1).s
     return {arc:diverted.stopArc,side:direction}
   }
 }
}
