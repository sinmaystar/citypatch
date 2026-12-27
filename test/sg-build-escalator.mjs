import {singaporeSurface} from '../cities/singapore/surface.js'
// Exercise the pedestrian controller itself as well as both mesh pools.
import assert from 'node:assert/strict'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {airportPoint as w,terminalPoint as p,JEWEL} from '../cities/singapore/places/resort/jewel.js'
import {Space} from '../src/engine/space.js'
import {onFoot} from '../src/client/on-foot.js'
import {liftMotion} from './support/lift-motion.mjs'
const root=new T.Group(),adjust=buildIcons(root,sg)
const e=JEWEL.escalators,D=e.step*e.count
const chain=root.getObjectByName('Jewel / running escalator steps')
const space=new Space(singaporeSurface(sg))
const {abs,max,min}=Math
let total=0,jump=0,sag=0,highest=0,ticks=0
function place({x,dir,level},lane,sign,margin,dt,time=0){
 const x0=x+lane*dir*e.lane
 const start=dir>0?e.lowerEnd:e.upperEnd
 const z0=start+dir*(sign>0?-margin:D+margin)
 const bottom=JEWEL.slabs[level].y,top=JEWEL.slabs[level+1].y
 const [X,Z]=w(x0,z0)
 const yaw=JEWEL.yaw+(dir*sign===1?Math.PI:0)
 const g={sg,space,p:new T.Vector3(X,sign>0?bottom:top,Z),vel:new T.Vector3(),save:{},air:false,roll:0,
   hold:0,rollTime:0,step:0,aim:false,face:yaw,yaw,t:time,
   audio:{play(key){if(key==='jump'||key==='stroke')throw Error(key)}}}
 const progress=()=>{
    const [x,z]=p(g.p.x,g.p.z)
    return [x-x0,(z-start)*dir]
 }
 function frame(side=0,move=0,sprint=false){
    const last=g.p.y
    g.t+=dt
    g.plugins??=liftMotion(g)
    onFoot(g,dt,{taps:new Set(),keys:new Set(),mx:side,mz:move},{sprint:sprint})
    assert(!g.air&&!g.swim,'Left tread at '+progress()+' on Y='+g.p.y)
    jump=max(jump,abs(g.p.y-last));assert(jump<.432,'jump '+jump)
    const [x,z]=progress(),foot=sg.ground(g.p.x,g.p.z,g.p.y+.46)
    sag=max(sag,abs(g.p.y-foot))
    assert(sag<.022,'lost contact '+sag)
    const clearance=(sg.jewelCeiling(g.p.x,g.p.z,g.p.y)??123)-g.p.y
    assert(clearance>1.88,'ceiling '+clearance)
    highest=max(highest,abs(x))
    total++
    return [x,z]
 }
 function mesh(){
   adjust(g.p,g.t)
   const [x,u]=p(g.p.x,g.p.z),m=new T.Matrix4()
   let nearest=10,dy=1,centre=0
   for(let i=0;i<chain.count;i++){
     chain.getMatrixAt(i,m)
     const [X,Y,Z]=m.elements.slice(12,15)
     if(abs(x-X)>.583||abs(u-Z)>=nearest)continue
     nearest=abs(u-Z);dy=abs(Y-g.p.y);centre=Z
   }
   assert(nearest<.179&&dy<.0011,'tread vs ground '+[nearest,dy])
   const step=g.support
   if(step?.ridingTime===g.t){
     const seat=u-step.centreX*Math.sin(JEWEL.yaw)+step.centreZ*Math.cos(JEWEL.yaw)
     assert(abs(seat-centre)<.001,'sole vs step centre '+[seat,centre])
   }
   ticks++
 }
 return {g,frame,progress,mesh,aim:sign>0?top:bottom}
}
for(const ref of e.banks){
   const {g,frame,aim,progress}=place(ref,1,1,-.118,1/60)
   g.plugins=liftMotion(g,false)
   const origin=g.p.clone()
   for(let j=0;j<90;j++)frame()
   assert.equal(g.support,null)
   assert(g.p.distanceTo(origin)<1e-6,'An unpowered tread moved a stationary player')
   for(let j=0;j<390&&progress()[1]<D+.76;j++)frame(0,1)
   assert(progress()[1]>D+.68&&abs(aim-g.p.y)<.001,'Unpowered steps are not walkable')
   g.plugins.dispose()
}
for(const ref of e.banks)for(const side of [-1,1]){
 for(const fps of [30,60,120]){
    const dt=1/fps
    const {frame,g,aim,progress,mesh}=place(ref,side,side,-.118,dt,10.478+fps*.032)
    for(let j=0;j<30*fps;j++){
       const y=g.p.y
       frame()
       if(j%13===1)mesh()
       assert(abs(y-g.p.y)<.0111,'abrupt rise '+(y-g.p.y))
    }
    assert(abs(aim-g.p.y)<.001,'standing ended at '+progress()+', '+g.p.y)
    const [x,z]=progress()
    assert(abs(z-(side>0?D:0))<.003&&abs(x)<.004,'comb plate exit '+progress())
    for(let j=0;j<fps*.249;j++)frame(0,1)
    assert(side>0?progress()[1]>D+.78:progress()[1]<-.78,'step off end '+progress())
 }
 for(const s of [-1,1])for(const sprint of [false,true]){
    const {frame,g,aim,progress}=place(ref,side,s,.827,1/60,36.652)
    for(let j=0;j<196;j++){
       const [x,u]=frame(0,1,sprint)
       assert(abs(x)<.002,'straight travel drift '+[x,u])
       if(s>0?u>D+.94:u<-.94)break
    }
    assert(abs(aim-g.p.y)<.001,'reverse ended at '+progress()+', '+g.p.y+' target='+aim)
 }
 for(const s of [-1,1]){
    const {frame,g,progress}=place(ref,side,side,-.661,1/60,.411)
    for(let j=0;j<62;j++)frame(0,1)
    for(let j=0;j<74;j++){
       const [x,u]=frame(s,0)
       assert(abs(x)<.426,'crossed into adjacent lane '+[x,u])
    }
    const [x]=progress()
    assert(abs(x)>.257,'did not reach running handrail')
 }
 console.log(ref.level?'B1 / L1':'B2 / B1',side>0?'up':'down','OK')
}
console.log({total,ticks,highest,jump,sag})

