import {t as msg} from './messages.js'
import {ordnance} from './ordnance.js'
import {Incoming} from './intercept.js'
import {newRound,updateRounds} from './air-gun.js'
import {makeInterceptor} from './models/interceptor.js'
import {V,clamp,dir,dist,delta,ease,bearing,rnd} from '../../src/engine/math.js'
import {newBolt,animateBolt,aimPoint,Wake,vapor,countermeasures,dispense,shield} from './airfx.js'

const alive=e=>e.hp>0
const front=(p,v)=>v.clone().sub(p).normalize()
function clear(physics,p,q){
 const d=q.clone().sub(p),len=d.length()
 return physics.trace(p,d.normalize(),len)>len-.16
}
export class Squadron{
 constructor(ctx,progress,{hint,sound,shake,debris}){
  this.ctx=ctx;this.progress=progress;this.hint=hint;this.sound=sound;this.shake=shake;this.debris=debris
  this.bombs=ordnance(ctx,debris,sound)
  this.threat=new Incoming(ctx,sound)
  this.ground=new Map()
  this.foes=[];this.rounds=[];this.bolts=[];this.lines=[new Wake(ctx.stage),new Wake(ctx.stage)]
  this.reset()
 }
 reset(){
  this.wave=this.score=0;this.result=null
  for(const l of this.lines)l.reset()
  this.disarm()
 }
 disarm(){
  this.bombs.reset()
  this.debris.clear()
  this.shake(0)
  this.threat.reset()
  this.ground.clear()
  this.hitmark=0;this.killmark=false
  for(const f of this.foes){f.hp=0;f.model.visible=false}
  for(const b of this.bolts){b.active=b.model.visible=false;b.trail.reset();b.target=null}
  for(const f of this.pyro||[]){f.time=Infinity;f.line.reset()}
  for(const f of this.foes)for(const l of f.lines)l.reset()
  this.rounds.length=0
  this.gunLead=null
  Object.assign(this,{armed:false,delay:0,fire:0,lock:0,cool:0,flare:0,refill:0,acquire:0,target:null,seeking:false,queue:0,pending:0,incoming:0,warning:null,safe:0,gunTemp:0,stall:0,bonus:0})
 }
 toggle(v){
  if(this.armed){this.reset();this.hint(msg('patrolOff'))}
  else{
   this.armed=true;this.result=null
   if(v.mode!=='park')this.start(v)
   this.hint(msg('patrolOn'))
  }
  this.sound('select')
 }
 start(v){
  this.wave=1;this.score=0;this.begin=this.ctx.time;this.payout=0;this.clean=true;this.spawn(v,1)
 }
 spawn(v,wave){
  const ctx=this.ctx,count=wave===2?2:1
  for(let i=0;i<count;i++){
   if(!this.foes[i]){
    const model=makeInterceptor(1)
    ctx.stage.add(model)
    this.foes.push({model,p:model.position,flying:true,guard:shield(model),variant:1,lines:[new Wake(ctx.stage),new Wake(ctx.stage)]})
   }
   const f=this.foes[i],ace=wave===3,s= i===0?1:-1
   f.p.copy(v.p).addScaledVector(dir(v.yaw+s*(wave===1?.092:wave===2?.62:.83)),wave===1?78:101)
   f.p.y=ace?41:wave===1?28:31+i*13
   f.p.y=Math.max(f.p.y,ctx.terrain.ground(f.p.x,f.p.z)+14,v.p.y+6)
   Object.assign(f,{max:ace?240:100,hp:ace?240:100,yaw:wave===1?v.yaw:bearing(f.p,v.p),speed:ace?28:wave===1?17:21,bank:0,tilt:0,age:0,cd:wave===1?4.6:2.5+i*2.9,ace,s,i,hit:0,pass:0})
   f.screen=ace?1:0;f.flash=f.roll=0;f.breakAway=0;f.second=false;f.reversal=0;f.lift=0;f.cross=0
   f.model.visible=true;this.pose(f,0)
  }
  if(wave===3)this.hint(ctx.touch?msg('shieldTouch'):msg('shieldKeys'),3.55)
  this.delay=0
 }
 pose(f,dt){
  f.guard.visible=f.screen>0
  f.guard.material.uniforms.strength.value=f.flash=Math.max(0,f.flash-3.5*dt)
  f.guard.material.uniforms.clock.value=this.ctx.time
  f.roll=Math.max(0,f.roll-dt)
  const roll=f.roll>0?Math.PI*(Math.cos(Math.PI*f.roll/1.16)-1):0
  f.model.rotation.set(f.tilt,-f.yaw,-f.bank+roll,'YXZ')
  f.model.userData.pose({t:this.ctx.time,dt,speed:f.speed,throttle:.68,gear:0,bank:f.bank,pitch:f.tilt,boost:f.ace&&f.pass>0,missiles:4,canopy:0})
 }
 ai(f,v,dt){
  const ctx=this.ctx,p=f.p,d=dist(p,v.p),outside=d>176
  f.age+=dt;f.cd-=dt;f.pass-=dt
  const gap=p.distanceTo(v.p)
  if(d<36&&f.pass< -1){f.pass=1.75;f.breakAway=f.s}
  if(d>=59)f.breakAway=0
  const intro=this.wave===1&&f.age<4.35
  let yaw=intro?v.yaw+.21*Math.sin(f.age*.74):outside?bearing(p,v.p)+f.s*.29:f.pass>0?f.yaw+f.s*.19:bearing(p,v.p)+f.s*(d>105?.14:1.13)
  // The leader breaks across the nose and reverses after the second
  // shield. Banking to keep sight of it matters during the recovery.
  const breakTurn=f.ace&&f.second&&f.reversal>0&&!outside
  if(breakTurn)yaw=bearing(p,v.p)-f.s*1.97
  if(f.reversal>0)f.reversal-=dt
  const a=breakTurn?2.08:f.ace?1.16:.78,turn=clamp(delta(f.yaw,yaw)*2,-a,a)
  f.yaw+=dt*turn;f.bank=ease(f.bank,clamp(.85*turn,-1.09,1.09),5,dt)
  const y=Math.max(v.p.y+4,ctx.terrain.ground(p.x,p.z)+7.4,(f.ace?40:31)+f.i*9+Math.sin(f.age*.77+f.i)*6.5)
  // On a merge one aircraft commits to an overpass or an underpass.
  // Choose once on approach, and keep that side until clear of the player.
  if(d<51&&!f.cross)f.cross=v.p.y<44&&(p.y>=v.p.y-3||v.p.y<24)?1:-1
  if(d>63)f.cross=0
  const safety=v.p.y+(f.cross||1)*Math.min(15,Math.max(0,(41-d)*.61))
  const avoid=f.cross>0?Math.max(y,safety):f.cross<0?Math.min(y,safety):y
  const dy=clamp((Math.max(avoid,Math.min(y,20))-p.y)*3.95,-20,23)
  f.tilt=ease(f.tilt,clamp(dy/f.speed,-.57,.57),6,dt)
  // Over open water a pilot at cruise used to outrun both wingmen forever.
  // Close the gap on the pursuit leg. Boost still lets the player escape.
  const intercept=clamp((d-101)/47,0,1)*Math.max(0,43-f.speed)
  const escape=breakTurn?19:f.pass>0&&gap<45?9:intercept
  p.addScaledVector(dir(f.yaw),(f.speed+escape)*dt);p.y+=dy*dt
  if(d<13&&f.cross){
   const clearance=Math.sqrt(169-d*d)
   if((p.y-v.p.y)*f.cross<clearance)p.y=v.p.y+clearance*f.cross
  }
  p.y=Math.max(ctx.terrain.ground(p.x,p.z)+6.8,p.y)
  this.pose(f,dt)
  vapor(ctx,f,f.lines)
  if(d<29&&ctx.time>f.hit&&f.age>1.7){
   f.hit=ctx.time+4
   const rel=dir(f.yaw).multiplyScalar(f.speed+escape).addScaledVector(dir(v.yaw,v.tilt),-v.speed)
   this.sound('pass',p,0,rel)
  }
  if(v.mode!=='fly'||d>(f.ace?156:129)||this.warning||this.safe>0||intro)return
  if(f.cd<0&&this.flare<=dt&&clear(ctx.physics,aimPoint(f),v.p)){
    f.cd=f.ace?4.53:6.95
    this.warning=f;this.incoming=f.ace?2.11:1.83
    this.threat.launch(f,this.incoming)
    this.sound('radar')
  }
 }
 warningStep(v,dt){
  const ctx=this.ctx,f=this.warning
  this.safe=Math.max(0,this.safe-dt)
  const evade=v.boost&&Math.abs(v.bank)>.66
  if(f&&this.incoming<=dt+.000001&&evade)this.threat.divert(v)
  const result=this.threat.step(v,dt)
  if(!f)return
  if(result==='occluded'&&!evade){
   this.warning=null;this.incoming=0;this.safe=1.88;this.hint(msg('interceptBlocked'),1.14);return
  }
  this.incoming-=dt
  if(this.incoming<=.000001||!alive(f)){
   if(alive(f)&&!evade){
    const hit=v.p.clone().add(V(0,1.6,0))
    this.sound('interdict',hit)
    this.clean=false
    ctx.stage.burst(hit,0xff4d39,21,7,'metal')
    ctx.avatar.damage(Math.ceil((f.ace?47:34)*.58),{bearing:bearing(v.p,f.p)})
    if(ctx.focus.owns){ctx.avatar.pose({invulnerableFor:.26});this.shake(.095);this.sound('hit')}
   }else if(alive(f)){
    if(f.screen&&evade)this.shatter(f)
    else this.hint(msg('interceptAvoided'))
   }
   this.warning=null;this.safe=1.88;this.incoming=0
  }
 }
 canFollow(v,e){
  return !!e&&e.p.distanceTo(v.p)>23&&(this.wave===1||Math.abs(delta(v.yaw,bearing(v.p,e.p)))<(this.wave===2?.49:.459))
 }
 tracked(v){
  if(!this.armed)return
  if(this.target?.flying&&alive(this.target))return this.target
  let priority=-Infinity,found
  for(const f of this.foes){
   if(!alive(f))continue
   const rank=Math.cos(delta(v.yaw,bearing(v.p,f.p)))-dist(v.p,f.p)*.0017
   if(rank>priority){priority=rank;found=f}
  }
  return found
 }
 select(v,dt){
  const ctx=this.ctx,o=aimPoint({p:v.p,flying:true,model:v.model}),axis=dir(v.yaw,v.tilt)
  let best=-2,selected=null
  const consider=e=>{
    if(!alive(e)||e.kind==='boss')return
    const point=aimPoint(e),d=o.distanceTo(point)
    if(d>(e.flying?175:110)||d<3)return
    const dot=front(o,point).dot(axis)
    if(dot<(e.flying?this.wave===2?.89:this.wave===3?.914:.821:.949))return
    const score=(e.flying?1:0)+dot-d*.00075+(e===this.target?.16:0)
    if(score>best&&clear(ctx.physics,o,point)){best=score;selected=e}
  }
  this.foes.forEach(consider)
  const nearby=ctx.events.query('combat.targets',{origin:{...o},range:110})??[]
  for(const row of this.ground.values())row.hp=0
  for(const {id,position,aim,health,kind,radius,maxHealth} of nearby){
   let target=this.ground.get(id)
   if(!target){
    target={id,p:V(),aim:V(),flying:false}
    this.ground.set(id,target)
   }
   target.p.copy(position);target.aim.copy(aim??position)
   Object.assign(target,{hp:health,max:maxHealth??health,kind,r:radius??.9})
   consider(target)
  }
  for(const [id,target] of this.ground)if(!alive(target))this.ground.delete(id)
  if(this.target!==selected){this.lock=0;this.target=selected}
  if(selected&&this.lock<1){
   this.lock=Math.min(1,this.lock+dt*(selected.flying?2.14:1.69))
   if(this.lock===1&&this.cool<.46)this.sound('acquired')
  }
 }
 strike(e,n,contact){
  if(!this.armed||!alive(e))return
  const ctx=this.ctx
  if(!e.flying){
   ctx.events.emit('combat.hit',{id:e.id,damage:n,force:9,position:{...(contact??aimPoint(e))}})
   return
  }
  if(e.screen>0){
   // A timed counter opens the shield. Ordinary shots only produce sparks.
   ctx.stage.burst(contact||aimPoint(e),0xffc255,6,5,'metal');e.flash=.75
   if(n>=42)this.sound('jam')
   return
  }
  if(e.ace&&!e.second&&e.hp-n<=e.max*.5){
    e.second=true;e.screen=1;e.flash=1;e.hp=e.max*.5;e.cd=2.4
    e.pass=1.62;e.roll=1.16;e.reversal=1.93
    this.sound('rearm')
    this.hint(ctx.touch?msg('shieldResetTouch'):msg('shieldResetKeys'),2.55)
    return
  }
  e.hp=Math.max(0,e.hp-n)
  this.hitmark=.21;this.killmark=!e.hp
  if(e.hp){
   ctx.stage.burst(contact||aimPoint(e),0xffb52b,12,7,'armor')
   if(n>40)this.sound('boom',e.p)
  }else{
   e.model.visible=false;this.sound('breakup',aimPoint(e));this.debris.burst(aimPoint(e),e)
   if(this.warning===e){this.warning=null;this.incoming=0;if(this.threat.active)this.threat.finish(true)}
   this.score++
   // Each novice bounty pays once, even if the airspace is reset mid-wave.
   // Repeat patrols pay on completion, with medals for clean runs.
   const first=!this.progress.sorties
   const time=Math.round((ctx.time-this.begin)*10)/10
   const personalBest=time<(this.progress.bestSeconds||Infinity)
   this.bonus=e.ace?(first?420:110+(this.clean?70:0)+(personalBest?80:0)):
     first&&this.score>this.progress.paidKills?85:0
   const cleared=!this.foes.some(alive)
   const next={...this.progress,kills:this.progress.kills+1,paidKills:Math.max(this.progress.paidKills,this.score)}
   if(cleared&&this.wave===3){
     next.sorties++
     next.bestSeconds=Math.min(next.bestSeconds||Infinity,time)
   }
   if(this.bonus?ctx.save.award(this.bonus,next):ctx.save.write(next))Object.assign(this.progress,next)
   else this.bonus=0
   this.payout+=this.bonus
   this.hint(msg(this.bonus?'downedReward':'downed',{target:msg(e.ace?'redWingLeader':'interceptor'),amount:this.bonus}),1.45)
   if(this.target===e){this.lock=0;this.target=null}
   if(cleared){
    if(this.wave===3){
     this.wave=4;this.armed=false
     this.result={text:msg('patrolResult',{time:msg.number(time,{minimumFractionDigits:1,maximumFractionDigits:1}),amount:this.payout}),until:ctx.time+4.3}
     this.hint(this.result.text,4.3)
     this.sound('patrolWin')
    }else this.delay=2.85
   }
  }
 }
 missile(v){
  const ctx=this.ctx
  let b=this.bolts.find(b=>!b.active&&!b.trail.mesh.visible)
  if(!b){b=newBolt(ctx);this.bolts.push(b)}
  b.active=b.model.visible=true;b.age=0;b.target=this.target;b.speed=v.speed+13
  const mount=v.model.userData.hardpoints[--v.missiles]
  mount.getWorldPosition(b.p);b.d.copy(dir(v.yaw,v.tilt-.099))
  ctx.stage.plume(b.p,V(0,-.47,0),0xdde3ea,.66,.26,0,.36)
  this.cool=.87;this.lock=0;this.queue=0;this.shake(.065);this.sound('launch',b.p)
 }
 shatter(e){
  e.screen=0;e.guard.visible=false;e.roll=1.16;this.safe=2.94
  const ctx=this.ctx
  this.sound('counter');ctx.stage.burst(aimPoint(e),0xffd462,42,12,'blast')
  this.hint(msg('shieldBroke'),1.5)
 }
 gun(v){
  const ctx=this.ctx,s=this.barrel=this.barrel===1?-1:1
  const o=v.model.localToWorld(V(.83*s,1.49,-2.82)),a=dir(v.yaw,v.tilt)
  this.rounds.push(newRound(this,o,a))
  ctx.physics.damage?.alert({kind:'cannon',position:o,radius:42})
  ctx.stage.plume(o,a.clone().multiplyScalar(v.speed),0xffd687,1.16,.054,4,1)
  ctx.stage.plume(o,a.clone().multiplyScalar(6),0xbdbbb2,.35,.24,0,.35)
  this.sound('cannon',o);this.shake(.042)
  this.fire=.093;this.gunTemp=Math.min(1,this.gunTemp+.067)
  if(this.gunTemp>=1){this.stall=1.62;this.sound('overheat');this.hint(msg('cannonCooling'),1.42)}
 }
 step(dt,v,held,tap){
  const ctx=this.ctx
  if(v.mode==='park'||v.mode==='home'||v.mode==='landing')return
  vapor(ctx,v,this.lines)
  if(!this.armed)return
  for(const f of this.foes)if(alive(f))this.ai(f,v,dt);else for(const l of f.lines)if(l.mesh.visible)l.tick(ctx,f.p.clone(),0)
  if(v.mode!=='fly')return
  if(ctx.config.ordnance&&(tap('KeyG')||tap('KeyB'))&&this.bombs.release(v))this.hint(msg('payloadReleased'),.711)
  this.bombs.update(dt,held('KeyG')||held('KeyB'))
  if(this.delay>0&&(this.delay-=dt)<=0)this.spawn(v,++this.wave)
  for(const k of ['fire','cool','flare','stall','queue','pending'])this[k]=Math.max(0,this[k]-dt)
  if(this.fire<=0)this.gunTemp=Math.max(0,this.gunTemp-dt*(this.stall?.655:.47))
  if(v.missiles<4&&(this.refill+=dt)>=4.4){v.missiles++;this.refill=0}
  if(tap('KeyQ')&&this.flare<=.2)this.pending=.22
  if(this.pending>0&&!this.flare){
   this.pending=0
   countermeasures(ctx,this,this.sound)
   this.threat.divert(v,this.pyro)
   this.flare=4.3;this.safe=2.25
   if(this.warning?.screen)this.shatter(this.warning)
   else if(this.warning)this.hint(msg('flareWorked'))
   this.warning=null;this.incoming=0
  }
  dispense(ctx,v,this,dt)
  this.warningStep(v,dt)
  if(!ctx.focus.owns)return
  this.select(v,dt)
  this.seeking=held('Mouse2')||held('KeyK')
  if(this.seeking)this.queue=.6
  if(this.queue>0&&this.lock>=1&&!this.cool&&v.missiles&&!this.target.screen&&!this.bolts.some(b=>b.active&&b.target===this.target&&this.target.hp<=105))this.missile(v)
  for(const b of this.bolts)if(animateBolt(ctx,b,dt)){
    if(!b.target.flying||b.target.hp>105&&!b.target.screen)ctx.stage.burst(aimPoint(b.target),0xffb320,26,8)
    this.strike(b.target,105)
    if(!this.armed)return this.disarm()
  }
  // New rounds start at the current muzzle, after advancing the previous interval.
  updateRounds(this,v,dt)
  if(!this.armed)return this.disarm()
  if((held('KeyJ')||held('Mouse0'))&&!this.fire&&!this.stall)this.gun(v)
 }
}
