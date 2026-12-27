import {V,dir,clamp} from '../../src/engine/math.js'
import {newBolt,aimPoint} from './airfx.js'

// A single readable threat at a time. Travel time belongs to the telegraph;
// each step sweeps the intervening segment, including the diversion to a flare.
export class Incoming {
 constructor(ctx,sound=ctx.sound){this.ctx=ctx;this.sound=sound}
 reset(){
  if(this.bolt){this.bolt.model.visible=false;this.bolt.trail.reset()}
  this.active=false;this.diverted=false;this.owner=null;this.decoy=null
 }
 launch(from,flight){
  const ctx=this.ctx
  this.bolt??=newBolt(ctx)
  this.reset()
  const b=this.bolt
  this.owner=from;this.active=true;this.elapsed=0;this.life=flight;this.sounded=false
  this.origin=from.model.localToWorld(V(from.s*2.13,1.24,-1.55))
  b.p.copy(this.origin)
  b.model.visible=true
  this.bow=dir(from.yaw).multiplyScalar(7.5);this.bow.y=6.2
  this.sound('remoteLaunch',this.origin)
 }
 divert(v,cloud){
  if(!this.active||this.diverted)return
  this.diverted=true;this.owner=null
  this.decoy=cloud?.[this.bolt.p.clone().sub(v.p).dot(dir(v.yaw+Math.PI/2))>0?1:0]
  this.origin=this.bolt.p.clone();this.elapsed=0
  this.life=clamp(this.origin.distanceTo(v.p)/108,.245,.795)
  this.bow.copy(this.bolt.d).multiplyScalar(this.life*6);this.bow.y+=1.41
  this.escape=v.p.clone().addScaledVector(dir(v.yaw+Math.PI/2),11).add(V(0,2,0))
 }
 finish(flash=false){
  this.active=false;this.bolt.model.visible=false
  if(flash){
   const at=this.bolt.p
   this.ctx.stage.burst(at,0xffc590,12,4,'metal')
   this.ctx.stage.plume(at,V(.2,1,.1),0xffc368,2.1,.18,4,.89)
   this.sound('interdict',at)
  }
 }
 step(v,dt){
  const b=this.bolt,ctx=this.ctx
  if(!this.active){
   if(b?.trail.mesh.visible)b.trail.tick(ctx,b.p.clone(),0,.73,.66)
   return
  }
  this.elapsed+=dt
  const u=clamp(this.elapsed/this.life,0,1)
  const aim=this.diverted?(this.decoy?.p||this.escape):aimPoint({p:v.p,model:v.model,flying:true})
  const next=this.origin.clone().lerp(aim,u).addScaledVector(this.bow,Math.sin(u*Math.PI))
  // Anticipate a small amount of aircraft travel. Let it die away on closing.
  if(!this.diverted)next.addScaledVector(dir(v.yaw,v.tilt),v.speed*u*(1-u)*.74)
  const delta=next.clone().sub(b.p),d=delta.length()
  if(d>.0001){
   b.d.copy(delta).normalize()
   const wall=ctx.physics.trace(b.p,b.d,d)
   if(wall<d-.002){
    b.p.addScaledVector(b.d,wall)
    this.finish(true)
    return 'occluded'
   }
  }
  b.p.copy(next);b.model.visible=b.p.distanceToSquared(ctx.camera.view.position)>7
  b.model.quaternion.setFromUnitVectors(V(0,0,-1),b.d)
  const hot=b.model.userData.exhaust
  hot.scale.y=1.53+.18*Math.sin(ctx.time*62);hot.material.uniforms.clock.value=ctx.time
  const tail=b.p.clone().addScaledVector(b.d,-.93)
  b.trail.tick(ctx,tail,.56,.73,.66)
  ctx.stage.plume(tail,b.d.clone().multiplyScalar(5),0xff5b29,.99,.051,4,.95)
  if(!this.diverted&&this.life-this.elapsed<.58&&!this.sounded){
   this.sounded=true;this.sound('rushBy',b.p,0,b.d.clone().multiplyScalar(d/dt))
  }
  if(u>=1){this.finish(this.diverted);return this.diverted?'diverted':'arrived'}
 }
}

// Use an exact world marker when the missile is visible. Behind the
// camera, orient the broken arc by its bearing relative to our nose.
export function incomingHUD(b,v,w,h,ctx,world,line){
 const threat=b.threat
 if(!threat?.active||threat.diverted||!b.warning)return
 const p=threat.bolt.p,[x,y,on]=world(p)
 const f=clamp(1-b.incoming/1.83,0,1)
 ctx.save()
 ctx.shadowColor='#420c04';ctx.shadowBlur=3.5
 const tint='#ff6846'
 if(on&&x>24&&x<w-24&&y>80&&y<h-74){
  const r=6+6*f
  for(const s of [-1,1]){
   line(x+s*r,y,x+2*s,y-r+2,tint,2.3)
   line(x+s*r,y,x+2*s,y+r-2,tint,2.3)
  }
 }else{
  const d=p.clone().sub(v.p)
  const angle=Math.atan2(d.dot(dir(v.yaw+Math.PI/2)),d.dot(dir(v.yaw)))
  const r=Math.min(w,h)*.18
  ctx.translate(w*.5,h*.5);ctx.rotate(angle)
  ctx.strokeStyle=tint;ctx.lineWidth=3
  ctx.beginPath();ctx.arc(0,0,r,-1.83,-1.31);ctx.stroke()
  line(-7,-r-5,0,-r-12,tint,2.6);line(7,-r-5,0,-r-12,tint,2.6)
 }
 ctx.restore()
}
