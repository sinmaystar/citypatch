import {driverOutfit} from '../plugins/driving/rig/driver.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import {garage,driverRig} from '../src/models/vehicles/fleet/cars.js'
import {doorCrossing} from '../plugins/driving/rig/door.js'
import {mountedActor} from './support/mounts.mjs'
import {makeActor} from '../src/models/actors/actors.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const add=(parent,child=new T.Group())=>{parent.add(child);return child}
const {abs,sin,cos,min,max,hypot}=Math
const origin=new T.Group(),hero=makeActor(),{headJoint:head,paddles}=hero.userData
const [lf,rf,lb,rb]=paddles,hips=head.parent.parent
let t=0,total=0
const {state:g,control,frame:pose}=mountedActor(origin,hero)
const vec=n=>n.toArray().map(x=>+x.toFixed(4))
const source=V(),lock=V(),a=V()
const detail=process.argv.includes('--trace')
const metrics={}
function sample(q,side,entry,reverse,hz,instant){
   const car=add(origin),seat=add(car)
   let angle=0,swings=0,mark=null,idx=0,j
   driverRig(seat,q)()
   const rider={...driverOutfit(seat.userData.rider),position:V(),speed:0,
      transition:doorCrossing(q,(k,d=1,frame)=>{angle=k*d;j=frame})}
   const command=()=>{
      control.seat(seat,rider)
      control.pose({position:V(),face:0})
   }
   const leave=d=>{
      control.unseat()
      control.pose({position:V(d*2.011,.013,.012),face:-.047})
   }
   function checkpoint(k,d){
      if(!metrics[k]||metrics[k].v<d)metrics[k]={v:d,i:idx,id:q.id,side,entry,reverse,hz,instant}
   }
   function frame(dt){
      pose(dt,t)
      t+=dt
      const H=head.getWorldPosition(V()),P=hips.getWorldPosition(V())
      const LF=lf.localToWorld(V(0,-.319,0)),RF=rf.localToWorld(V(0,-.319,0))
      const BL=lb.getWorldPosition(V()),BR=rb.getWorldPosition(V())
      const d=1/hz
      const current={H,P,LF,RF,BL,BR}
      if(detail&&j&&idx%2===0)console.log(idx,j.u.toFixed(2),j.shift.toFixed(2),angle.toFixed(2),JSON.stringify(Object.fromEntries(Object.entries(current).map(([k,o])=>[k,vec(o)]))))
      if(mark&&dt){
         for(const [k,m] of Object.entries(current)){
            checkpoint(k,m.distanceTo(mark[k])/d)
            assert.ok(Number.isFinite(m.lengthSq()))
         }
         if(j){
            if(abs(angle)>1)swings++
            const hinge=q.hinge,theta=abs(angle)
            function proximity(p,k,r,l){
               const x=j.doorSide*p.x-hinge[0],z=p.z-hinge[2]
               const v=hinge[2]+x*sin(theta)+z*cos(theta)
               const u=hinge[0]+x*cos(theta)-z*sin(theta)
               const dx=abs(u-q.width*.5+l)
               const dz=max(0,v-q.latch,hinge[2]-v)
               const dy=max(0,p.y-q.height+.034,q.floor-p.y)
               if(theta>.32)checkpoint(k,r-hypot(dx,dy,dz))
            }
            proximity(H,'glass',.132,.103)
            const patella=(j.doorSide>0?rb:lb).parent.getWorldPosition(V())
            proximity(patella,'panel',.138,.075)
            if(!reverse&&abs(angle)>.01)assert.equal(Math.sign(angle),side)
            if(abs(H.x)<q.width*.5-.051){
               checkpoint('roof',H.y+.138-q.height)
               if(j.u<.706)checkpoint('roofLanding',H.y+.138-q.height)
            }
            if(j.u>.462&&j.u<.92&&abs(P.x)<q.width*.5+.072)checkpoint('seat',q.driverSeat[1]-P.y)
            if(j.u>.25&&j.u<.474){
               const outside=j.doorSide>0?BR:BL
               checkpoint('support',outside.y)
               if(j.u>.362)checkpoint('standing',outside.y)
               if(j.u>.295)checkpoint('aloft',Math.min(BL.y,BR.y))
            }
            for(const boot of [lb,rb]){
                const knee=boot.parent
                const thigh=knee.parent
                const shinV=knee.getWorldPosition(V())
                const shin=boot.getWorldPosition(V()).sub(shinV)
                const femur=thigh.getWorldPosition(V()).sub(shinV)
                if(j.u<.74)checkpoint('legFold',-shin.angleTo(femur)*180/Math.PI)
            }
            if(abs(H.x)<q.width*.5-.083&&j.shift<1&&j.shift>0)checkpoint('travelling',H.y+.138-q.height)
            if(j.shift>0&&j.shift<1){
                checkpoint('steering',.159+q.wheelRadius-H.distanceTo(a.fromArray(q.wheel)))
                if(abs(P.x)<.183)checkpoint('console',q.driverSeat[1]+.335-P.y)
                for(const foot of [BL,BR]){
                   if(abs(foot.x)<.149)checkpoint('toe',q.driverSeat[1]+.289-foot.y)
                }
            }
            if(abs(P.x)>q.width*.5-.152&&abs(P.x)<q.width*.5+.145){
                checkpoint('sill',.766-abs(angle))
                checkpoint('pillar',P.z+.127-q.latch)
            }
         }
      }
      mark=current
      return !!j
   }
   if(entry)leave(side)
   else command()
   frame(0)
   if(entry)command()
   else leave(side)
   let active=true
   for(idx=0;idx<hz*6.331;idx++){
      if(reverse&&idx===Math.round(hz*instant)){
         if(entry)leave(-side)
         else command()
      }
      const live=frame(1/hz)
      total++
      if(!live&&idx>2&&(!reverse||idx>hz*instant)){active=false;break}
   }
   assert.ok(!active)
   if(!reverse)assert.ok(swings>hz*.18)
   assert.ok(abs(angle)<.00001)
   assert.ok(hero.scale.distanceTo(a.set(1,1,1))<.00001)
   if(g.mount)assert.ok(hero.position.length()<.00002)
   else assert.ok(hero.position.distanceTo(g.p)<.00002)
   leave(side);frame(0)
   origin.remove(car)
}
for(const q of garage){
   if(detail&&q.id!==process.argv.at(-1))continue
   for(const side of [-1,1]){
      for(const entry of [false,true]){
         if(detail&&(side>0||entry))continue
         for(const hz of process.env.CITYPATCH_STRICT_REGRESSION==='1'||process.argv.includes('--strict')?[23,30,40,60,90,120]:[60])sample(q,side,entry,false,hz)
         if(detail||!['altis','alphard','huracan','ioniq5'].includes(q.id))continue
         for(const hz of [30,60,120])for(const instant of [.19,.394,.561,.732,1.006,1.164,1.31,1.716,1.918])sample(q,side,entry,true,hz,instant)
      }
   }
}
if(!detail){
  for(const k of ['roof','travelling','steering','console','toe','sill','pillar','glass','panel','seat'])
    assert.ok(metrics[k].v<=0,k+' intersection '+JSON.stringify(metrics[k]))
  assert.ok(metrics.legFold.v<=-45,'approach knee flexion exceeds 135 degrees')
  assert.ok(metrics.standing.v<=.118&&metrics.aloft.v<=.127,'a step left both feet unsupported')
}
console.log('motion frames',total)
for(const [k,r] of Object.entries(metrics))console.log(k,r.v.toFixed(4),r.id,r.i,r.side,r.entry?'in':'out',r.reverse,r.hz,r.instant||0)

