import {guardSparks,displacedAir} from './effects.js'
import {firingPoint,guardPoint,strikeEdge} from './rig/contacts.js'
import {t as msg} from './messages.js'
import {recoilLens} from '../../src/models/lens.js'
import * as T from 'three'
import {makeOpponent} from './rig/index.js'
import {V,rnd,clamp,ease,bearing,dir,delta,dist} from '../../src/engine/math.js'
import {scaledDamage} from '../../src/engine/damage.js'
import {magazine,position} from './equipment.js'
import {makeStep,sweepHit,sweepScenery,sweepSegments} from './duel.js'
import {guardMotion,guardBump,heavyMove,dangerZone,lockTime,hearShot,knockdown} from './guards.js'

// HP, height, body radius, speed, attack distance, damage, bounty.
const stats={
  gunner:[82,1.92,.45,3.5,30,8,35],
  brute:[132,2.32,.59,5.4,2.5,15,55],
  drone:[54,.86,.69,17.8,25,7,35],
}
const windup={gunner:.39,drone:.43}
const xyz=({x,y,z})=>({x,y,z})
const chest=e=>e.p.clone().add(V(0,e.kind==='drone'?0:e.h*.62,0))
const playerCenter=sim=>position(sim.ctx.player).add(V(0,sim.ctx.player.swimming?.19:sim.ctx.player.seated?1.19:1.03,0))
const busy=sim=>sim.ctx.player.down>0||sim.weapon.roll>0||sim.ctx.player.seated||sim.ctx.player.swimming
const segment=(space,a,b)=>{
  const d=b.clone().sub(a),length=d.length()
  return length<.001 || space.trace(a,d.multiplyScalar(1/length),length)>=length-.01
}

export function spawn(sim,kind,p,home,id=String(++sim.nextEnemy)){
  const [hp,h,r,speed,range,dmg,coin]=stats[kind]
  // Reuse the model without moving other entries during a combat iteration.
  const slot=sim.enemies.findIndex(e=>e.kind===kind&&e.hp<=0)
  const model=slot>=0?sim.enemies[slot].model:makeOpponent(kind)
  if(!model.parent)sim.ctx.stage.add(model)
  const a=rnd(-3,3)
  model.position.copy(p)
  model.rotation.y=-a
  model.visible=true
  model.userData.falling=false
  if(model.userData.screenCover)model.userData.screenCover.opacity=1
  const e={id,model,kind,p:model.position,hp,max:hp,h,r,speed,range,dmg,coin,home,
    origin:p.clone(),a,hit:0,wind:0,cd:rnd(.65,1.6),alert:kind==='drone'?30:0,
    phase:rnd(0,7),attack:0,knock:V(),struck:-1,side:a>0?1:-1,combo:2,
    seen:kind==='drone'?position(sim.ctx.player):p.clone(),sightIn:0,sees:false}
  if(slot>=0)sim.enemies[slot]=e
  else sim.enemies.push(e)
  model.userData.pose({t:sim.ctx.time,dt:0})
  return e
}
export function weaponDamage(ctx,amount){
  return amount*(1+.3*(ctx.settings.bonus?.penetration??0))
}
export function impact(sim,e,amount,force,critical=false,point=null,style='round'){
  if(e.hp<=0)return false
  const pt=chest(e)
  const damage=Math.ceil(amount*(critical?1.75:1))
  e.hp-=damage
  e.hit=1
  e.checked=null
  e.hitAngle=bearing(e.p,position(sim.ctx.player))-e.a
  e.hitPower=clamp((.68+force*.059+(critical?.31:0)),.6,1.5)
  e.hitSide=point?clamp(((point.x-e.p.x)*Math.cos(e.a)+(point.z-e.p.z)*Math.sin(e.a))/e.r,-1,1):0
  e.hitHigh=point?clamp((point.y-e.p.y)/e.h,0,1):.6
  e.alert=7
  e.seen.copy(position(sim.ctx.player))
  e.sightIn=0
  if(force>0){
    e.knock.copy(dir(bearing(position(sim.ctx.player),e.p))).multiplyScalar(force)
    e.wind=0;e.attack=0;e.cd=.86;e.stagger=sim.ctx.time+(force>=8?.41:.285)
  }
  sim.reportDamage(pt,damage,critical,e)
  sim.weapon.hitmark=.19
  sim.weapon.killmark=e.hp<=0
  sim.weapon.critical=critical
  if(style==='round'&&(!(sim.weapon.nextClang>sim.ctx.time)||critical||e.hp<=0)){
    sim.weapon.nextClang=sim.ctx.time+.145
    sim.ctx.sound('armor',point||pt)
  }
  if(style==='round')sim.ctx.stage.burst(point||pt,critical?0xff4815:0xffb428,5,3.1,'armor')
  if(e.hp<=0){
    if(e.kind==='gunner'||e.kind==='brute'){
      // Remove from combat and score immediately. Let the view of the
      // actual finishing stroke survive instead of masking it with debris.
      e.fellAt=sim.ctx.time
      e.model.userData.falling=true
      e.wind=e.attack=0
      knockdown(sim.ctx.physics.trace,sim.ctx.terrain.ground,e)
      sim.ctx.stage.burst(pt,0x74e8ff,9,3.8,'metal')
    }else{
      sim.ctx.sound('boom',pt)
      sim.ctx.stage.burst(pt,0xff6c1e,34,6,'blast')
      e.model.visible=false
    }
    const next={...sim.progress,kills:sim.progress.kills+1}
    if(sim.ctx.save.award(e.coin,next))sim.progress.kills=next.kills
    else sim.ctx.notify(msg('missedSave'))
    sim.ctx.avatar.heal(9)
  }
  return true
}
export function hurt(sim,n,source){
  if(sim.ctx.player.down>0||sim.weapon.roll>0)return
  const hitBearing=source?bearing(position(sim.ctx.player),source):undefined
  if(sim.ctx.avatar.damage(Math.ceil(n*(sim.ctx.player.seated?.58:1)),{bearing:hitBearing,invulnerableFor:.26,shake:.095}))
    sim.noteDamage({bearing:hitBearing})
}

export function damaged(sim,{bearing}={}){
  sim.weapon.counter=sim.weapon.deflect=sim.weapon.clash=0
  sim.weapon.hitBearing=bearing
  sim.weapon.hurt=1
  sim.weapon.shake=.095
  sim.ctx.sound('hit')
}
function evasive(sim){
  return sim.weapon.roll>=.36&&!sim.weapon.evadeWon&&sim.weapon.evadeOrigin&&!sim.ctx.player.seated&&!sim.ctx.player.swimming
}
function canDeflect(sim,source,attacker){
  if(!(sim.weapon.deflect>.165)||sim.weapon.clash>0||busy(sim)||!sim.ctx.player.grounded)return false
  if(!attacker&&sim.weapon.selected!==2)return false
  return source&&Math.abs(delta(sim.ctx.player.face,bearing(position(sim.ctx.player),source)))<=1.0472
}
function deflect(sim,at,source,attacker){
  if(!canDeflect(sim,source,attacker))return false
  // A single frontal contact. No passive immunity to other attacks.
  sim.weapon.deflect=.11;sim.weapon.clash=.43;sim.weapon.freeze=.048;sim.weapon.counter=1.5;sim.weapon.counterHit=0
  sim.weapon.shake=.035
  if(attacker){
    attacker.cd=1.24;attacker.attack=attacker.wind=0;attacker.stagger=sim.ctx.time+.67
    attacker.hit=1;attacker.hitPower=1.4;attacker.hitAngle=0;attacker.hitHigh=.76;attacker.hitSide=.53
    attacker.knock.copy(dir(sim.ctx.player.face)).multiplyScalar(1.35)
  }else sim.ctx.stage.tracer(at,at.clone().addScaledVector(dir(sim.ctx.player.face+1.07,.63),3.97),0x87fff9,.019,.086)
  sim.effects.clash(at)
  guardSparks(sim.ctx.stage,at,true)
  sim.ctx.sound('deflect')
  return true
}
function parry(sim,point) {
  if(!evasive(sim))return
  sim.weapon.evadeWon=true
  sim.weapon.counter=1.5
  sim.weapon.counterHit=0
  sim.weapon.focusTime=.85;sim.weapon.freeze=.024
  sim.ctx.sound('dodge')
  displacedAir(sim.ctx.stage,point,true)
}
// Only a damaging player attack consumes the bonus. It does not stack
// with a headshot or apply to vehicle impacts.
function strike(sim,e,damage,force,head=false,point=null,style='round'){
  const counter=sim.weapon.counter>0
  if(!impact(sim,e,damage,force,counter||head,point,style))return false
  if(counter){
    sim.weapon.counter=0
    sim.weapon.counterHit=.38
    sim.ctx.sound('counter')
    guardSparks(sim.ctx.stage,point||chest(e),false)
  }
  return true
}
export function reload(sim){
  if(busy(sim)||sim.weapon.reload>0||sim.weapon.selected>1||sim.weapon.ammo[sim.weapon.selected]>=magazine[sim.weapon.selected])return
  sim.weapon.reload=sim.weapon.selected===0?1.22:1.65
  sim.ctx.sound('reload')
}

export function fire(sim){
  const i=sim.weapon.selected,scope=i===1
  if(busy(sim)||i>1||sim.weapon.reload>0||sim.weapon.cool>0)return
  if(sim.weapon.ammo[i]<=0){reload(sim);return}
  sim.weapon.ammo[i]--
  sim.weapon.cool=scope?1.02:.086
  sim.weapon.attack=1;sim.weapon.attackTime=scope?.5:.13;sim.weapon.strike=i
  // The ray uses the sight picture before this impulse. Horizontal motion
  // settles faster. The next shot keeps the small residual from this one.
  sim.weapon.shotChain=sim.ctx.time-sim.weapon.lastShot<.21?(sim.weapon.shotChain||0)+1:0
  sim.weapon.lastShot=sim.ctx.time
  if(scope&&sim.weapon.scope)recoilLens(sim.weapon.lens,sim.ctx.time,sim.ctx.settings.shake,sim.weapon.gunSide)
  sim.weapon.hotBarrel=Math.min(1,(sim.weapon.hotBarrel||0)+(scope?.66:.22))
  const sign=[1,-.58,.47,1,-.32,-.53,-.84,.13][sim.weapon.shotChain%8]
  sim.weapon.recoil=Math.min(.057,sim.weapon.recoil+(scope?.042:.009+.004*sim.weapon.hotBarrel))
  sim.weapon.kickYaw=(sim.weapon.kickYaw||0)+sign*(scope?.0043:.0028)*(sim.weapon.aim?.78:1)
  sim.weapon.gunSide=sign
  sim.weapon.shake=Math.max(sim.weapon.shake||0,scope?.032:.012)
  sim.ctx.sound(scope?'sniper':'fire',null,0,null,{warm:sim.weapon.hotBarrel,lead:sim.weapon.shotChain===0})
  sim.ctx.events.emit('combat.shot')
  sim.disturbance={...xyz(sim.ctx.player),radius:33,until:sim.ctx.time+.07}
  sim.ctx.events.emit('world.disturbance',sim.disturbance)
  const {physics}=sim.ctx,world=physics.damage
  const shot={kind:scope?'rifle':'bullet',damage:weaponDamage(sim.ctx,scope?143:22),force:scope?8:0}
  const spread=(sim.weapon.aim?(scope?.0001:.004):scope?.013:.014)*(sim.ctx.player.airborne&&sim.ctx.player.velocity.y>1?1.75:1)
  const d=sim.ctx.camera.view.getWorldDirection(V()).add(V(rnd(-spread,spread),rnd(-spread,spread),rnd(-spread,spread))).normalize()
  const eye=sim.ctx.camera.view.getWorldPosition(V())
  const shoulder=position(sim.ctx.player).add(V(0,1.385-.46*(sim.weapon.low||0),0))
  sim.ctx.avatar.pose({face:sim.ctx.player.yaw})
  const muzzle=firingPoint(sim,d)
  if(scope&&sim.weapon.scope){
    // Through the optic the rifle is shouldered directly below the eye.
    // The third-person grip is farther to the right. Keeping it in zoom
    // could hit a nearby post even when the reticle was clear of it.
    // While the camera is travelling into the glass, project the
    // muzzle into that same image plane. Never trace from behind the
    // shoulder on the first few frames of a quick shot.
    const offset=sim.weapon.lens.active?.withdraw?Math.max(0,sim.weapon.camDist-.15):0
    const reach=clamp(muzzle.sub(eye).dot(d),.73+offset,1.68+offset)
    muzzle.copy(eye).addScaledVector(d,reach)
      .addScaledVector(V(0,1,0).applyQuaternion(sim.ctx.camera.view.quaternion),-.09)
  }
  // Keep the reticle line. Only the barrel sweep can hit something closer than the muzzle.
  const behind=Math.max(0,Math.max(shoulder.dot(d),muzzle.dot(d))-eye.dot(d))
  const o=eye.addScaledVector(d,behind)
  const ray=new T.Ray(o,d)
  const range=(scope?620:115)-behind
  let limit=physics.trace(o,d,range),target=null,crit=false
  if(d.y<0&&o.y>0)limit=Math.min(limit,-o.y/d.y)
  const point=V(),hitSphere=new T.Sphere()
  for(const e of sim.enemies){
    if(e.hp<=0)continue
    const drone=e.kind==='drone'
    const extra=Math.min(scope&&sim.weapon.aim?.075:.24,dist(e.p,position(sim.ctx.player))*(sim.ctx.touch?.012:.0039))
    for(const h of drone?[0]:[.88,.59,.27]){
      const head=h===.88
      hitSphere.center.copy(e.p)
      hitSphere.center.y+=h*e.h
      hitSphere.radius=(head?e.r*.71:e.r)+extra
      if(!ray.intersectSphere(hitSphere,point))continue
      const n=o.distanceTo(point)
      if(n<limit){limit=n;target=e;crit=head}
    }
  }
  const objective=sim.station?.ray(o,d,limit)
  if(objective){target=objective.target;limit=objective.distance}
  let external
  for(const candidate of sim.ctx.events.collect('targets.trace',{origin:xyz(o),direction:xyz(d),range:limit})){
    if(typeof candidate.id!=='string'||!Number.isFinite(candidate.distance)||candidate.distance<0||candidate.distance>=limit)continue
    target=external=candidate
    limit=candidate.distance
  }
  const sightContact=world?.trace(o,d,limit)
  if(sightContact&&sightContact.distance<limit){target=sightContact;limit=sightContact.distance}
  const sighted=target
  const b=ray.at(limit,V())
  let a=muzzle,landed=limit<range,worldHit
  // A long rifle can project through a thin obstacle even when the sight is clear.
  const barrel=muzzle.clone().sub(shoulder),len=barrel.length()
  const stop=physics.trace(shoulder,barrel.normalize(),len)
  const barrelContact=world?.trace(shoulder,barrel,stop)
  if(barrelContact&&barrelContact.distance<stop){
    a=shoulder;b.copy(barrelContact.position)
    worldHit=barrelContact;target=null;landed=true
  }else if(stop<len-.005){
    a=shoulder
    b.copy(a).addScaledVector(barrel,stop)
    target=null;landed=true
  }else{
    const v=b.clone().sub(a),l=v.length()
    const span=target&&target===sightContact?l+.009:l
    const cover=physics.trace(a,v.normalize(),span)
    const contact=world?.trace(a,v,cover)
    if(contact&&contact.distance<cover){
      b.copy(contact.position);worldHit=contact;target=null;landed=true
    }else if(cover<l-.005){b.copy(a).addScaledVector(v,cover);target=null;landed=true}
    else if(target===sightContact)target=null
  }
  world?.alert({kind:shot.kind,position:a,radius:scope?47:33})
  sim.effects.report(sim.weapon,sim.ctx.player,muzzle,d,scope,a===muzzle)
  if(sim.weapon.scope&&sighted&&!target&&(!worldHit||sighted!==sightContact||worldHit.id!==sightContact.id))
    sim.ctx.notify?.(msg('muzzleBlocked'))
  // In the magnified view a full-width tracer obscures the target.
  if(sim.weapon.scope){
    const length=a.distanceTo(b)
    if(length>6)sim.ctx.stage.tracer(a.clone().lerp(b,5/length),b,0xbcf9ff,.006,.061)
  }else{
    sim.ctx.stage.tracer(a,b,scope?0x87ffff:0xffde70,scope?.039:.021)
    if(a===muzzle)sim.ctx.stage.burst(a,0xff8c19,4,1.3,'flash')
  }
  const distance=shoulder.distanceTo(b)
  if(!target&&!worldHit&&landed){
   const {kind,normal}=sim.ctx.physics.impact?.(b)||{kind:b.y<=.13?'water':'stone'}
   const sea=kind==='water'
   const handled=!sea&&world?.strike?.({...shot,position:b,direction:V().subVectors(b,a),distance})
   if(!handled&&normal&&kind!=='stone')sim.effects?.dent?.(b,normal,kind,scope)
   sim.ctx.stage.burst(b,sea?0x92faff:kind==='metal'?0xffcd65:0xff965a,scope?10:5,2.8,kind)
   sim.ctx.sound(sea?'surface':kind==='metal'?'armor':kind==='wood'?'wood':'grit',b)
  }
  if(worldHit){
    const result=worldHit.hit({...shot,distance})
    if(result){
      sim.reportHit?.(result.effect)
      const head=worldHit.part==='head'
      sim.weapon.hitmark=.19;sim.weapon.killmark=result.killed;sim.weapon.critical=head
      sim.ctx.sound(result.killed?'confirmDown':head?'confirmCrit':scope?'confirmHeavy':'confirm')
    }
  }else if(target&&target===external){
    const confirmed=sim.ctx.events.query('targets.hit',{
      id:target.id,distance:limit,damage:shot.damage,position:xyz(b),direction:xyz(d),critical:!!target.critical
    })
    if(confirmed){
      sim.weapon.hitmark=.214
      sim.weapon.killmark=sim.weapon.critical=false
    }
    target=null
  }else if(target&&target===objective?.target){sim.station.damage(target,scaledDamage(shot.kind,shot.damage,distance));target=null}
  else if(target&&strike(sim,target,scaledDamage(shot.kind,shot.damage,distance),shot.force,crit,b)){
   sim.ctx.sound(target.hp<=0?'confirmDown':sim.weapon.critical?'confirmCrit':scope?'confirmHeavy':'confirm')
  }
  hearShot(sim.enemies,sim.ctx.physics.trace,sim.ctx.time,a,b,scope,target,landed)
  if(sim.weapon.ammo[i]===0)reload(sim)
}

function meleeTarget(sim,e,from,yaw,range,arc){
  if(e.hp<=0 || Math.abs(chest(e).y-from.y)>1.55)return false
  if(dist(e.p,position(sim.ctx.player))>range+e.r||Math.abs(delta(yaw,bearing(position(sim.ctx.player),e.p)))>arc)return false
  return segment(sim.ctx.physics,from,chest(e))
}
export function melee(sim,kick=false){
  if(busy(sim)||(!kick&&sim.weapon.selected!==2&&sim.weapon.selected!==3))return
  if(sim.weapon.cool>0){
    // A tap in recovery may queue one follow-up. Long press uses the same path.
    if(sim.weapon.cool<=.12&&sim.weapon.meleeSwing)sim.weapon.meleeSwing.next=kick
    return
  }
  const blade=!kick&&sim.weapon.selected===2
  sim.weapon.reload=0
  sim.weapon.combo=kick?2:sim.weapon.comboTime>0?(sim.weapon.combo+1)%3:0
  sim.weapon.singleKick=kick;sim.weapon.comboTime=.82
  sim.weapon.cool=sim.weapon.combo===2?.48:blade?.318:.245
  sim.weapon.strike=blade?2:3
  sim.weapon.attack=1
  sim.weapon.attackTime=sim.weapon.cool
  const from=playerCenter(sim)
  let aim=sim.ctx.player.yaw,best=Infinity,target=null
  for(const e of sim.enemies){
    if(!meleeTarget(sim,e,from,sim.ctx.player.yaw,blade?2.64:sim.weapon.combo===2?1.96:1.79,.83))continue
    const a=bearing(position(sim.ctx.player),e.p)
    const offset=delta(sim.ctx.player.yaw,a)
    const score=dist(e.p,position(sim.ctx.player))+Math.abs(offset)*2.3
    if(score<best){aim=sim.ctx.player.yaw+clamp(offset,-.68,.68);best=score;target=e}
  }
  sim.ctx.avatar.pose({face:aim})
  const step=target&&!!sim.ctx.player.grounded?makeStep(position(sim.ctx.player),target,blade,sim.weapon.combo===2,aim):null
  sim.weapon.meleeSwing={aim,yaw:sim.ctx.player.yaw,weapon:sim.weapon.selected,blade,combo:sim.weapon.combo,hit:new Set(),sounded:false,step}
  if(blade)sim.ctx.sound('blade')
}
function contact(sim){
  const s=sim.weapon.meleeSwing
  if(!s)return
  if(busy(sim)||sim.weapon.selected!==s.weapon||sim.weapon.strike!== (s.blade?2:3)){
    sim.weapon.meleeSwing=null
    return
  }
  if(sim.weapon.attack<=0){
    sim.weapon.meleeSwing=null
    if(s.next!==undefined&&sim.weapon.cool<=0)melee(sim,s.next)
    return
  }
  if(s.rebound)return
  const finisher=s.combo===2
  // Use the pose's clock so a hit stop cannot advance the damage window.
  const progress=1-sim.weapon.attack
  if(progress<.09||progress>.66)return
  const edge=strikeEdge(sim.ctx.avatar,sim.articulation,{weapon:sim.weapon.strike,attack:sim.weapon.attack,combo:s.combo,strikeStep:s.step})
  if(!edge)return
  const previous=s.edge
  s.edge=edge
  if(progress<(finisher?.393:.347))return
  if(!s.sounded){
    if(!s.blade)sim.ctx.sound('swing')
    s.sounded=true
  }
  const origin=playerCenter(sim)
  const damage=weaponDamage(sim.ctx,(s.blade?57:38)*(finisher?1.6:1)),force=finisher?19:s.blade?2.45:1.52
  const {physics}=sim.ctx,world=physics.damage
  function confirm(point,critical=false){
    sim.weapon.impactTime=finisher||critical?.24:.17
    sim.weapon.strikeTime=sim.ctx.time;sim.weapon.hitSign=s.combo===1?-1:1
    sim.effects.strike(sim.ctx.player.face,point,s.blade,s.combo)
    sim.weapon.freeze=finisher||critical?.064:s.blade?.037:.03
    sim.ctx.sound(s.blade?finisher?'cleave':'slice':finisher?'boot':'punch',point)
  }
  if(world)for(const [a,b] of sweepSegments(previous,edge,s.blade)){
    const d=b.clone().sub(a),len=d.length()
    if(len<.001)continue
    const clear=physics.trace(a,d.normalize(),len,false)
    const hit=world.trace(a,d,clear,s.blade?.068:.124)
    if(!hit||hit.distance>=clear||s.hit.has(hit.id)||!segment(physics,origin,hit.position))continue
    s.hit.add(hit.id)
    const result=hit.hit({kind:'melee',damage,force})
    if(result){
      sim.reportHit?.(result.effect)
      sim.weapon.hitmark=.19;sim.weapon.killmark=result.killed;sim.weapon.critical=false
      confirm(hit.position)
    }
  }
  if(!s.hit.size&&!s.sceneryHit){
    const hit=sweepScenery(origin,previous,edge,physics.trace,s.blade)
    if(hit){
      const {a,len,position:p,direction:d,distance}=hit
      const kind=physics.impact?.(p)?.kind||'stone'
      const meleeDamage=finisher?(s.blade?28:24):(s.blade?20:16)
      const meleeForce=finisher?5:s.blade?3:2.2
      s.sceneryHit=true
      const handled=kind!=='water'&&world?.strike?.({
        kind:'melee',position:p,direction:d,distance,damage:meleeDamage,force:meleeForce
      })
      if(s.blade){
        const blocked=!handled||physics.trace(a,d,len,false)<len-.009
        if(blocked){
          // A wall ends this stroke. Use the remaining recovery to retract the blade.
          s.rebound=progress;s.step=null;sim.weapon.freeze=.032;sim.weapon.shake=.037
          sim.ctx.stage.burst(p,kind==='wood'?0xd6a960:0xffdf95,6,3.15,kind)
          sim.ctx.sound(kind==='metal'?'armor':kind==='wood'?'wood':'grit',p)
          return
        }
      }else if(!handled){
        sim.ctx.stage.burst(p,kind==='wood'?0xd6a960:0xffdf95,4,2.2,kind)
        sim.ctx.sound(kind==='metal'?'armor':kind==='wood'?'wood':'grit',p)
      }
    }
  }
  const range=s.blade?2.05:finisher?1.41:1.28
  const arc=s.blade?1.04:finisher?.81:.667
  for(const e of sim.enemies){
    if(s.hit.has(e)||Math.abs(delta(s.yaw,bearing(position(sim.ctx.player),e.p)))>1.32)continue
    if(!meleeTarget(sim,e,origin,s.aim,range,arc))continue
    const point=sweepHit(previous,edge,e,s.blade)
    if(!point||!segment(sim.ctx.physics,origin,point))continue
    s.hit.add(e)
    if(strike(sim,e,damage,force,false,point,s.blade?'cut':'blunt'))confirm(point,sim.weapon.critical)
  }
}

function heavyHit(sim,e,pt){
  const {reach,arc}=heavyMove(e),from=chest(e)
  return dist(e.p,pt)<reach&&Math.abs(from.y-pt.y)<1.03&&Math.abs(delta(e.a,bearing(e.p,pt)))<arc&&segment(sim.ctx.physics,from,pt)
}
function intercept(sim,e,goal,shoot){
  if(!canDeflect(sim,e.p,e)||!heavyHit(sim,e,goal))return
  const weight=shoot?1:T.MathUtils.smoothstep(.123-e.wind,0,.08)*T.MathUtils.smoothstep(.345-sim.weapon.deflect,0,.045)
  const point=guardPoint(sim.ctx.avatar,sim.articulation,sim.weapon.selected===2,shoot)
  if(!point)return
  // Bring the pad in along the locked punch direction. Only close the
  // final gap as the active frame arrives, even on a long forward step.
  if(!shoot)point.addScaledVector(dir(e.a),-Math.min(.22,3.2*e.wind))
  return {point,weight,distance:dist(position(sim.ctx.player),e.p),blade:sim.weapon.selected===2}
}
function enemyShot(sim,e,goal,block){
  const brute=e.kind==='brute'
  const from=chest(e)
  if(brute){
    if(block||heavyHit(sim,e,goal)){
      if(block&&deflect(sim,block.point,e.p,e)){
        if(e.combo!==2)e.checked={...block,at:sim.ctx.time}
        return
      }
      parry(sim,goal);hurt(sim,e.dmg,e.p)
    }
    else if(evasive(sim)){
      const start=sim.weapon.evadeOrigin.clone().add(V(0,1.03,0))
      if(heavyHit(sim,e,start))parry(sim,start)
    }
    displacedAir(sim.ctx.stage,from.clone().addScaledVector(dir(e.a),1.32),false)
    return
  }
  if(!segment(sim.ctx.physics,from,goal))return
  const muzzle=e.model.userData.muzzle.getWorldPosition(V())
  if(!segment(sim.ctx.physics,from,muzzle)||!segment(sim.ctx.physics,muzzle,goal))return
  const drone=e.kind==='drone',speed=drone?34:23
  const d=goal.clone().sub(muzzle)
  const v=d.normalize().multiplyScalar(speed)
  sim.shots.push({p:muzzle.clone(),source:muzzle,v,ttl:drone?1.6:Math.max(1.6,muzzle.distanceTo(goal)/speed+.18),dmg:e.dmg})
  sim.ctx.stage.burst(muzzle,0xff4f29,3,1.7,'flash')
  sim.ctx.sound('enemy',muzzle)
}

function entryDistance(v,o,center,radius){
  const dx=center.x-o.x,dy=center.y-o.y,dz=center.z-o.z
  const along=dx*v.x+dy*v.y+dz*v.z
  const disc=radius*radius-dx*dx-dy*dy-dz*dz+along*along
  if(disc<0)return Infinity
  const root=Math.sqrt(disc)
  return along+root<0?Infinity:Math.max(0,along-root)
}
function projectiles(sim,dt,goal){
  const radius=sim.ctx.player.seated?1.52:.74
  const v=V(),end=V()
  for(let i=sim.shots.length-1;i>=0;i--){
    const s=sim.shots[i],o=s.p
    const length=s.v.length()*dt
    v.copy(s.v).normalize()
    const wall=sim.ctx.physics.trace(o,v,length)
    // Continuous intersection in travel order, including entry at t = 0.
    let near=entryDistance(v,o,goal,radius)
    if(evasive(sim)){
      // A sidestep is valid even when the bullet reaches the vacated
      // position one or two frames after the pilot has left it.
      const start=sim.weapon.evadeOrigin.clone().add(V(0,1.03,0))
      near=Math.min(near,entryDistance(v,o,start,radius))
    }
    const travel=Math.min(near,wall)
    const contact=sim.ctx.physics.damage?.trace(o,v,travel)
    const struck=near<=wall&&near<=length
    const done=contact||struck||wall<length||(s.ttl-=dt)<=0
    end.copy(o).addScaledVector(v,contact?.distance??travel)
    sim.ctx.stage.tracer(end,o.clone().addScaledVector(s.v,-.036),0xff4733,.067,.055)
    o.copy(end)
    if(done){
      sim.shots.splice(i,1)
      if(contact)contact.hit({kind:'bullet',damage:s.dmg,distance:s.source?.distanceTo(end)})
      else if(struck&&!deflect(sim,end,s.source||end)){parry(sim,end);hurt(sim,s.dmg,s.source)}
      else if(wall<length){
        const surface=sim.ctx.physics.impact?.(o)||{kind:o.y<=.13?'water':'stone'}
        const sea=surface.kind==='water'
        const distance=s.source?s.source.distanceTo(o):wall
        const handled=!sea&&sim.ctx.physics.damage?.strike?.({
          kind:'bullet',position:o,direction:v,distance,damage:Math.max(14,s.dmg*1.75),force:0
        })
        if(!handled&&surface.normal&&surface.kind!=='stone')sim.effects?.dent?.(o,surface.normal,surface.kind,false)
        sim.ctx.stage.burst(o,sea?0x92faff:surface.kind==='metal'?0xffcd65:0xff5035,5,4,surface.kind)
      }
      if(sim.ctx.player.down>0)return
    }
  }
}

function collapse(sim,e,dt){
  const fall=clamp((sim.ctx.time-e.fellAt)/.76,0,1)
  if(fall===1){
    e.model.visible=e.model.userData.falling=false
    return
  }
  if(e.knock.lengthSq()>.01){
    const last=e.p.clone()
    sim.ctx.physics.move(e.p,e.knock.x*dt,e.knock.z*dt,e.r*.9,e.h,.44)
    const y=sim.ctx.terrain.ground(e.p.x,e.p.z,e.p.y+.46)
    if(y<-.1||y<last.y-.48)e.p.copy(last)
    else e.p.y=y
    e.knock.multiplyScalar(Math.exp(-9*dt))
  }
  const mat=e.model.userData.screenCover
  if(mat)mat.opacity=Math.min(mat.opacity,1-T.MathUtils.smoothstep(fall,.71,1))
  if(fall>=.56&&!e.fallSound){
    e.fallSound=true
    sim.ctx.sound('fall',e.p.clone())
  }
  const hitAngle=e.hitAngle+e.fallBias*T.MathUtils.smoothstep(fall,0,.43)
  e.model.userData.pose({t:sim.ctx.time+e.phase,dt,fall,hit:Math.max(0,1-fall*4.7),hitPower:e.hitPower,hitHigh:e.hitHigh,hitSide:e.hitSide,hitAngle})
}

export function simulate(sim,dt){
  if(sim.ctx.player.down>0||sim.ctx.player.seated||sim.ctx.player.swimming){
    sim.weapon.counter=sim.weapon.counterHit=sim.weapon.focusTime=sim.weapon.clash=sim.weapon.deflect=0
    sim.weapon.evadeOrigin=null
  }
  if(sim.ctx.player.down>0){sim.weapon.meleeSwing=null;return}
  if(sim.weapon.roll<=0){sim.weapon.evadeWon=false;sim.weapon.evadeOrigin=null}
  if(!sim.weapon.evadeWon)sim.weapon.counter=Math.max(0,(sim.weapon.counter||0)-dt)
  sim.weapon.counterHit=Math.max(0,(sim.weapon.counterHit||0)-dt)
  if(sim.ctx.focus.owns)contact(sim)
  const goal=playerCenter(sim)
  // A verified near miss slows threats, never the aiming or roll clock.
  const active=sim.weapon.focusTime||0
  sim.weapon.focusTime=Math.max(0,active-dt)
  if(active>0)dt*=1-.75*T.MathUtils.smoothstep(active,0,.31)
  if(sim.freeFlight)sim.shots.length=0
  else projectiles(sim,dt,goal)
  if(sim.ctx.player.down>0)return
  for(const e of sim.enemies){
    if(e.hp<=0){
      if(e.model.userData.falling)collapse(sim,e,dt)
      continue
    }
    const p=e.p,d=dist(p,position(sim.ctx.player)),drone=e.kind==='drone',brute=e.kind==='brute'
    if(drone&&d>75){
      // Escaping a pursuer is a valid outcome. It never warps back to the player.
      e.hp=0
      e.model.visible=false
      continue
    }
    if(d>78&&!drone&&!e.alert){
      continue
    }
    e.hit=Math.max(0,e.hit-5*dt)
    e.attack=Math.max(0,e.attack-dt/(brute?.46:.255))
    const watching=e.watchUntil>sim.ctx.time
    const acquisition=drone?65:brute?(watching?32:19):watching?51:30
    e.sightIn-=dt
    if(sim.freeFlight){
      e.sees=false
      e.alert=e.watchUntil=e.sightIn=e.wind=e.attack=0
    }else if(d>acquisition)e.sees=false
    else if(e.sightIn<=0){
      // The long-range alert makes them look in the direction of the
      // shot. A flank outside that cone still has to be discovered.
      const scanning=watching&&d>(brute?19:30)
      e.sees=(!scanning||Math.abs(delta(e.a,bearing(p,position(sim.ctx.player))))<.94)&&segment(sim.ctx.physics,chest(e),goal)
      if(e.sees)e.seen.copy(position(sim.ctx.player))
      e.sightIn=rnd(.084,.14)
    }
    if(e.sees)e.alert=5.7
    else e.alert=Math.max(0,e.alert-dt)
    const near=e.alert>0
    const target=near?e.seen:e.origin
    const distance=dist(target,p)
    const angle=distance>.08?bearing(p,target):e.a
    const committed=brute&&(e.wind>0&&e.wind<=lockTime||e.attack>.48)
    if(!committed)e.a+=delta(e.a,angle)*Math.min(1,dt*8.6)
    e.model.rotation.y=-e.a
    const distant=watching&&e.kind==='gunner'&&d>e.range
    const inRange=e.sees&&d<=(distant?46:e.range)&&(!brute||Math.abs(goal.y-p.y-1.32)<1.1)
    let v
    if(drone){
      const f=inRange?(d<6?-.62:d>15?.36:0):distance>1?1:0
      const slide=e.sees?Math.sin(sim.ctx.time*1.42+e.phase)*.72:0
      v=dir(angle).multiplyScalar(f).addScaledVector(dir(angle+Math.PI/2),slide).multiplyScalar(e.speed)
    }else v=guardMotion(sim.enemies,sim.ctx.time,e,target,angle,distance,inRange,dt)
    if(drone&&e.wind>0)v.multiplyScalar(.18)
    v.add(e.knock)
    e.knock.multiplyScalar(Math.exp(-7*dt))
    const before=p.clone()
    if(drone){
      p.addScaledVector(v,dt)
      const y=Math.max(sim.ctx.terrain.ground(p.x,p.z)+2.7,target.y+3.8+Math.cos(sim.ctx.time*2+e.phase))
      p.y=ease(p.y,y,3,dt)
    }else{
      sim.ctx.physics.move(p,v.x*dt,v.z*dt,e.r*.9,e.h,.44)
      // Don't let an advancing guard occupy the hero's body. Avoid
      // pushing the player or preventing a vehicle impact or a roll.
      if(!sim.ctx.player.seated&&!sim.weapon.roll&&Math.abs(p.y-position(sim.ctx.player).y)<1.56){
        const gap=dist(position(sim.ctx.player),p),clearance=e.r+.48
        if(gap<clearance){
          const apart=dir(bearing(position(sim.ctx.player),p)).multiplyScalar(Math.min(clearance-gap,dt*9))
          sim.ctx.physics.move(p,apart.x,apart.z,e.r*.9,e.h,.44)
        }
      }
      const y=sim.ctx.terrain.ground(p.x,p.z,p.y+.46)
      if(y<-.1||y<p.y-1.25)p.copy(before)
      else p.y=y
      guardBump(sim.ctx.physics.move,sim.ctx.terrain.ground,sim.ctx.time,e,before,target,inRange,v,dt)
    }
    if(e.hp<=0)continue
    e.cd-=dt
    let shoot=false
    if(e.wind>0){
      e.wind=Math.max(0,e.wind-dt)
      if(!e.sees&&(!brute||e.wind>lockTime)){e.wind=0;e.cd=.22}
      else if(e.wind===0){
        shoot=true
        e.attack=1
        e.cd=brute?heavyMove(e).cooldown:rnd(1.1,2.03)
      }
    }else if(inRange&&e.cd<=0&&!(e.breakUntil>sim.ctx.time)&&Math.abs(delta(e.a,angle))<.35){
      if(brute){e.combo=e.combo===2?0:2;e.lunge=null}
      e.wind=e.duration=brute?heavyMove(e).wind:distant?.67:windup[e.kind]
      if(!brute){
        const from=chest(e)
        if(segment(sim.ctx.physics,from,goal))sim.ctx.stage.tracer(from,from.clone().lerp(goal,.82),0xffb651,.014,e.duration*.88)
      }
    }
    const step=p.clone().sub(before).multiplyScalar(1/Math.max(dt,.001))
    const moveX=step.x*Math.cos(e.a)+step.z*Math.sin(e.a)
    const moveZ=-step.x*Math.sin(e.a)+step.z*Math.cos(e.a)
    let block=brute&&(shoot||e.combo!==2&&e.wind>0&&e.wind<.123)?intercept(sim,e,goal,shoot):null
    if(e.checked){
      // Let the bent elbow take the shock before the glove pulls away.
      // This is pose-only. The attack itself was cancelled on contact.
      const release=T.MathUtils.smoothstep(sim.ctx.time-e.checked.at,0,.093)
      if(release===1||e.wind>0||shoot)e.checked=null
      else block={...e.checked,weight:1-release,release}
    }
    e.model.userData.pose({
      t:sim.ctx.time+e.phase,dt,weapon:brute?3:0,speed:Math.hypot(moveX,moveZ),moveX,moveZ,
      aim:near,attack:e.attack,combo:e.combo,hit:e.hit,hitAngle:e.hitAngle,hitPower:e.hitPower,hitHigh:e.hitHigh,hitSide:e.hitSide,
      pitch:Math.atan2(target.y-p.y+1-(drone?0:e.h*.68),Math.max(distance,.1)),
      lunge:e.lunge,windRemaining:e.wind,intercept:block,
      danger:brute&&e.wind>0?dangerZone(e,dist(p,target)):null,
      wind:e.wind>0?.1+.9*(1-e.wind/(e.duration||windup[e.kind]||heavyMove(e).wind)):0
    })
    if(shoot)enemyShot(sim,e,goal,block)
    if(sim.ctx.player.down>0)return
  }
}
