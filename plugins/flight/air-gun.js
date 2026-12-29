import {V,dir,clamp} from '../../src/engine/math.js'
import {scaledDamage} from '../../src/engine/damage.js'
import {aimPoint} from './airfx.js'

const speed=235,range=150
const tracks=new WeakMap()

// Keep the centre of the rendered airframe for contact tests. Estimate
// translation independently so a barrel roll cannot throw the cue around.
function observe(e,dt,time){
 let t=tracks.get(e)
 if(t?.time===time)return t
 const point=aimPoint(e)
 if(!t){
   t={origin:V(),velocity:V(),point}
   tracks.set(e,t)
 }
 const continuous=dt>0&&Math.abs(time-t.time-dt)<.0001&&t.origin.distanceTo(e.p)<dt*58
 if(continuous)t.velocity.subVectors(e.p,t.origin).multiplyScalar(1/dt)
 else if(e.flying)t.velocity.copy(dir(e.yaw)).multiplyScalar(e.speed)
 else t.velocity.set(0,0,0)
 t.previous=continuous?t.point:point
 t.point=point;t.time=time;t.origin.copy(e.p)
 return t
}

// Both barrels converge on one world-space point. The intercept assumes
// constant velocity for this shot only. The flight path never homes.
function lead(b,v,dt){
 const e=b.target
 if(!e||e.hp<=0)return null
 const t=observe(e,dt,b.ctx.time)
 const muzzle=v.model.localToWorld(V(0,1.49,-2.82))
 const delta=t.point.clone().sub(muzzle)
 const a=speed*speed-t.velocity.lengthSq(),p=delta.dot(t.velocity)
 const time=(p+Math.sqrt(p*p+a*delta.lengthSq()))/a
 if(!(time>0&&time*speed<=range))return null
 const point=t.point.clone().addScaledVector(t.velocity,time)
 const axis=dir(v.yaw,v.tilt)
 const cone=e.flying?.976+.018*clamp((time*speed-36)/92,0,1):.978
 const unit=delta.subVectors(point,muzzle).normalize()
 const assist=unit.dot(axis)>cone&&b.ctx.physics.trace(muzzle,unit,time*speed)>=time*speed-.01
 return {target:e,point,assist}
}

export function newRound(b,origin,axis){
 const aim=b.gunLead
 const assisted=aim?.assist&&aim.target===b.target
 const d=assisted?aim.point.clone().sub(origin).normalize():axis
 return {p:origin.clone(),d,life:range,ground:assisted&&!b.target.flying?b.target:null}
}

// Sweep in the target's moving frame, scaled to a unit ellipsoid. Solve
// for first entry, not the closest approach after the round has passed.
function entry(r,e,step){
 const t=tracks.get(e)
 if(r.p.distanceToSquared(t.previous)>(step+9)**2)return Infinity
 const start=r.p.clone().sub(t.previous)
 const move=t.previous.clone().sub(t.point).addScaledVector(r.d,step)
 if(e.flying){
   const inverse=e.model.quaternion.clone().invert()
   start.applyQuaternion(inverse).multiply(airframe)
   move.applyQuaternion(inverse).multiply(airframe)
 }else{
   const s=1/(e.r+.29)
   start.multiplyScalar(s);move.multiplyScalar(s)
 }
 const c=start.lengthSq()-1
 if(c<=0)return 0
 const p=start.dot(move),d=move.lengthSq()
 const disc=p*p-d*c
 return p<0&&disc>=0?(-p-Math.sqrt(disc))/d:Infinity
}
const airframe=V(1/3.28,1/1.67,1/4.23)

export function updateRounds(b,v,dt){
 if(dt<=0)return
 const ctx=b.ctx
 for(const e of b.foes)if(e.hp>0)observe(e,dt,ctx.time)
 const step=speed*dt
 for(let i=b.rounds.length-1;i>=0;i--){
   const r=b.rounds[i],from=r.p.clone()
   const span=Math.min(step,r.life),clear=ctx.physics.trace(from,r.d,span)
   const blocked=clear<span
   let first=clear/step,hit=null
   const check=e=>{
     if(e.hp<=0)return
     const u=entry(r,e,step)
     if(u>first)return
     // Even a wing extending through a thin wall must not take a hit
     // through the wall. Check the short path into the aircraft too.
     const t=tracks.get(e),at=from.clone().addScaledVector(r.d,u*step)
     const inside=t.previous.clone().lerp(t.point,u).sub(at)
     const len=inside.length()
     if(len>.001&&ctx.physics.trace(at,inside.normalize(),len)<len-.001)return
     first=u;hit=e
   }
   for(const e of b.foes)check(e)
   if(r.ground?.hp>0){observe(r.ground,dt,ctx.time);check(r.ground)}
   const contact=ctx.physics.damage?.trace(from,r.d,first*step)
   if(contact)first=contact.distance/step
   const distance=step*first
   r.p.addScaledVector(r.d,distance);r.life-=distance
   // Keep a readable bright tip at long range. The tapered streak is
   // confined to the travelled segment, including the last blocked frame.
   const width=Math.min(.24,.053+.00168*ctx.camera.view.position.distanceTo(r.p))
   ctx.stage.tracer(from,r.p,0xffcf69,width,dt+.036)
   if(!contact&&!hit&&!blocked)ctx.stage.plume(r.p,V(),0xffb849,width*5.3,dt+.016,4,1)
   if(contact||hit||blocked||r.life<=.001){
     const travel=range-r.life
     if(contact){
       const result=contact.hit({kind:'cannon',damage:14,force:4,distance:travel})
       if(result){b.hitmark=.21;b.killmark=result.killed}
     }else if(hit)b.strike(hit,scaledDamage('cannon',14,travel),r.p)
     else if(blocked){
       if(r.p.y<ctx.water.level(r.p.x,r.p.z)+.21)ctx.stage.burst(r.p,0xcaf3ff,5,3,'water')
       else{
         ctx.stage.burst(r.p,0xf6b96a,4,3,ctx.physics.impact(r.p).kind)
         ctx.physics.damage?.strike?.({kind:'cannon',damage:14,force:4,position:r.p,direction:r.d,distance:travel})
       }
     }
     b.rounds.splice(i,1)
   }
 }
 b.gunLead=lead(b,v,dt)
}
