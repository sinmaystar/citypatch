import {driverOutfit} from '../plugins/driving/rig/driver.js'
// Observe the real fist and wrist in the moving panel's coordinates. The
// reach measurement uses the animated bones, and penetration is measured
// against vertices from the skinned grip (not an arbitrary hand sphere).
import * as T from 'three'
import assert from 'node:assert/strict'
import {garage,driverRig} from '../src/models/vehicles/fleet/cars.js'
import {doorCrossing} from '../plugins/driving/rig/door.js'
import {mountedActor} from './support/mounts.mjs'
import {makeActor} from '../src/models/actors/actors.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const {sin,cos,hypot,abs,max,min}=Math
const {smoothstep:S}=T.MathUtils
const n=a=>Math.round(a*1000)
const frame=a=>a.toArray().map(n)
const args=process.argv.slice(2)
const strict=args.includes('--strict'),trace=args.includes('--trace'),envelope=args.includes('--envelope')
const selected=args.filter(x=>!x.startsWith('--'))
const world=new T.Group(),hero=makeActor()
const {state:g,control,frame:pose}=mountedActor(world,hero)
const point=V(),second=V(),origin=V(),axis=V(),temp=V()
const total=[],sample=[]
function run(q,sign){
   assert.ok(q.pullAxis,q.id+' missing grab rail')
   const car=new T.Group(),seat=new T.Group()
   world.add(car);car.add(seat)
   const drive=driverRig(seat,q)
   let tick=0,j
   control.seat(seat,{...driverOutfit(seat.userData.rider),position:V(),speed:0,
     transition:doorCrossing(q,(_angle,_side,frame)=>{j=frame})})
   const rate=args.includes('--dense')?120:60,dt=1/rate
   function step(){
      drive(0,0,0,0,0,dt)
      pose(tick?dt:0,11.354+tick++*dt)
      return j
   }
   for(let i=0;i<37;i++)step()
   const hand=sign>0?1:0
   const mesh=hero.getObjectByName('City • shaded walkwear'),arm=hero.userData.paddles[hand]
   const {position,skinIndex,skinWeight,finish}=mesh.geometry.attributes
   const fingers=[]
   for(let i=0;i<position.count;i++)if(skinIndex.getY(i)===16+hand&&(skinWeight.getY(i)>.8||skinIndex.getX(i)>=18)&&finish.getX(i)===7)fingers.push(i)
   const axisAt=mesh.skeleton.bones[16+hand]
   assert.ok(fingers.length>721)
   control.unseat();g.p.set(sign*2.18,.049,0)
   let turn=0,reach=0,contact=Infinity,deep=0,nearest=0,duration=0,plate=0,shoulder=0
   let least=.1,early=0,angle=0,at=0,previous,outerMiss=0,outerTime=0,skin=0,edge=0,bar=.1,grab=0,wristPeak=0
   const grip=V(...q.pull),h=q.hinge
   const vector=V(...q.pullAxis).normalize()
   const sep=p=>{
      const x=sign*p.x-h[0],z=p.z-h[2]
      const c=cos(turn),s=sin(turn)
      return p.set(h[0]+x*c-z*s,p.y,h[2]+x*s+z*c).sub(grip)
   }
   for(let i=0;i<3.6*rate;i++){
      const j=step()
      if(!j||j.u<.025)break
      if(j.u>.945)continue
      turn=j.doorAngle
      const t=j.u
      const inner=t>.322
      const middle=t>=.485&&t<=(sign===1?.766:.751)
      const palm=sep(point.set(0,-.319,0).applyMatrix4(arm.matrixWorld))
      if(!inner){
         const error=palm.clone().add(grip).sub(V(...q.handle))
         const h=error.clone().sub(V(q.recessed?.0708:.001,0,0)).length()
         if(t>.116&&t<.153&&h>outerMiss){outerMiss=h;outerTime=t}
         if(envelope||strict){
            let closest=1,deepest=0
            const anchor=V(...q.handle)
            mesh.skeleton.update()
            for(const k of fingers){
               mesh.getVertexPosition(k,temp)
               sep(temp.applyMatrix4(mesh.matrixWorld)).add(grip).sub(anchor)
               if(temp.z<q.latch-q.handle[2]+.005){
                  const x=temp.x+(q.recessed?.008:.047)
                  deepest=max(deepest,min(-x,x+.141,q.latch-anchor.z-temp.z))
                  if(abs(temp.z)<.047)closest=min(closest,q.recessed?abs(temp.x):hypot(temp.x,temp.y))
               }
            }
            if(deepest>skin){skin=deepest;edge=t}
            if(closest<bar){bar=closest;grab=t}
            if(args.includes('--handle'))console.log(q.id,sign,n(t),frame(error).join(','),n(deepest),n(closest))
         }
         if(args.includes('--latch')){
            const v=axisAt.parent.parent.localToWorld(V(sign*.206,.511,0))
            const G=sep(v).add(grip).sub(V(...q.handle))
            const shoulder=V(G.x*cos(turn)+G.z*sin(turn),G.y,G.z*cos(turn)-G.x*sin(turn))
            console.log(q.id,sign,n(t),frame(error).join(','),n(h),n(turn),frame(shoulder).join(','),n(shoulder.length()))
         }
         if(!strict&&!args.includes('--axisAll'))continue
      }
      const wrist=sep(second.set(0,-.235,0).applyMatrix4(arm.matrixWorld))
      const tangent=sep(axis.set(0,0,.1).applyMatrix4(axisAt.matrixWorld)).sub(sep(origin.set(0,0,0).applyMatrix4(axisAt.matrixWorld))).normalize()
      if(middle){reach=max(reach,palm.length());duration++}
      if(args.includes('--measure')&&sign>0){
        const a=axisAt.parent.parent.localToWorld(V(.206,.511,0))
        const b=axisAt.parent.parent.localToWorld(V(0,0,0))
        sample.push({id:q.id,t,p:a.toArray(),trunk:b.toArray(),angle:turn,hinge:h,z:q.driverSeat[2],pull:q.pull,seatY:q.driverSeat[1],dimensions:[q.width,q.height,q.length]})
      }
      const now=axisAt.getWorldQuaternion(new T.Quaternion()).normalize()
      const flex=V(0,1,0).applyQuaternion(axisAt.quaternion)
      wristPeak=max(wristPeak,Math.acos(T.MathUtils.clamp(flex.y,-1,1)))
      if(args.includes('--palm')){
         console.log(q.id,sign,n(t),Math.round(Math.acos(flex.y)*57.2958),frame(flex).join(','),frame(palm).join(','))
      }
      if(previous){
         const speed=now.angleTo(previous)*rate
         if(speed>angle){angle=speed;at=t}
         if(args.includes('--spin')&&speed>14)console.log(q.id,sign,n(t),n(speed*.001),frame(palm).join(','),now.toArray().map(n).join(','))
      }
      previous=now
      let hits=0,nearestNow=1,worst=0
      const lo=V(1,1,1),hi=V(-1,-1,-1)
      if(middle||envelope||strict){
         mesh.skeleton.update()
         for(const k of fingers){
            mesh.getVertexPosition(k,temp)
            sep(temp.applyMatrix4(mesh.matrixWorld))
            lo.min(temp);hi.max(temp)
            const dz=temp.dot(vector)
            if(abs(dz)<.076){
               const r=Math.sqrt(max(0,temp.lengthSq()-dz*dz))
               nearestNow=min(nearestNow,r)
               if(r<.01825)hits++
            }
            worst=max(worst,temp.x)
         }
      }
      if(nearestNow<least){least=nearestNow;early=t}
      if(middle){
         contact=min(hits,contact);deep=max(deep,.0153-nearestNow);nearest=max(nearest,nearestNow)
         plate=max(plate,worst)
         shoulder=max(shoulder,1-abs(tangent.dot(vector)))
      }
      if(args.includes('--aim')){
         const o=axisAt.localToWorld(V(0,0,0))
         const dx=grip.x-h[0],dz=grip.z-h[2]
         const go=V(sign*(h[0]+dx*cos(turn)+dz*sin(turn)),grip.y,h[2]+dz*cos(turn)-dx*sin(turn))
         const cross=axisAt.worldToLocal(go.clone().add(V(sign*cos(turn),0,-sin(turn)))).sub(axisAt.worldToLocal(go.clone())).normalize()
         console.log(q.id,sign,n(t),frame(axisAt.worldToLocal(go.clone())).join(','),frame(cross).join(','),n(nearestNow),hits)
      }else if(args.includes('--axes')){
         const pure=V(sign*sin(turn)*vector.z,vector.y,cos(turn)*vector.z).normalize()
         const parent=axisAt.parent
         const v=parent.worldToLocal(pure.add(parent.getWorldPosition(V()))).normalize()
         const wrist=V(0,-1,0).transformDirection(parent.matrixWorld)
         const local=V(sign*faceX(wrist,turn,sign),wrist.y,sign*wrist.x*sin(turn)+wrist.z*cos(turn)).normalize()
         function faceX(p,a,s){return p.x*cos(a)-s*p.z*sin(a)}
         console.log(q.id,sign,n(t),n(Math.atan2(v.x,v.z)),n(-Math.asin(v.y)),frame(local).join(','))
      }else if(trace&&i%2===0)console.log(q.id,sign,n(t),n(turn),frame(palm).join(','),frame(tangent).join(','),frame(wrist).join(','),
            middle||envelope?[frame(lo).join(','),frame(hi).join(','),n(nearestNow),hits].join(' '):'')
   }
   world.remove(hero);world.remove(car)
   total.push({id:q.id,sign,duration,reach:n(reach),gap:n(nearest),contact,deep:n(deep),plate:n(plate),shoulder:n(shoulder),least:n(least),early:n(early),angle:n(angle*.001),at:n(at),outer:n(outerMiss),when:n(outerTime),skin:n(skin),edge:n(edge),bar:n(bar),grab:n(grab),flex:Math.round(wristPeak*57.2958)})
}
for(const q of garage)if(!selected.length||selected.includes(q.id))for(const sign of args.includes('--right')?[1]:[1,-1])run(q,sign)
if(args.includes('--json'))console.log(JSON.stringify(total));else if(args.includes('--measure'))console.log(JSON.stringify(sample));else  if(!args.includes('--axes'))console.table(total)
if(strict){
   assert.ok(total.length,'no door checks ran')
   for(const row of total){
      const q=garage.find(v=>v.id===row.id)
      assert.ok(row.duration>=19&&row.reach===0&&row.gap<=16&&row.deep<=2,JSON.stringify(row))
      assert.ok(row.contact>365&&row.plate<43&&row.least>=13&&row.shoulder<=1,JSON.stringify(row))
      assert.ok(row.outer<=1&&row.skin===0&&row.angle<53&&row.flex<57,JSON.stringify(row))
      assert.ok(q.recessed?row.bar<2:row.bar>=14&&row.bar<=16,JSON.stringify(row))
   }
}

