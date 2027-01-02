import {V,dir,ease,delta} from '../engine/math.js'
import {t} from '../engine/messages.js'
import {stepResponse} from '../engine/footwork.js'

function water(map,p){
  return map.level?.(p)??map.water(p.x,p.z)
}

function landing(g,swim,on){
  const impact=Math.min(g.touchdown||0,g.vel.y)
  g.touchdown=0
  if(!on||!g.air||impact>=-3.4)return
  g.audio.play(swim?'splash':'land')
  g.step=.15
  if(swim)g.fx.plumes.emit(g.p.clone(),V(0,2,0),0xdcfcff,1.05,.73,0,.69,6)
  else if(impact<-7)g.fx.plumes.emit(g.p.clone(),V(0,.39,0),0xdcc5ad,.75,.42,0,.29)
}

function jumpStep(g,on,jump,dt){
  g.hold=jump?(g.hold||0)+dt:0
  if(on&&!g.swim&&g.vel.y<=.1)g.edgeGrace=.085
  else g.edgeGrace=Math.max(0,(g.edgeGrace||0)-dt)
  g.jumpWait=jump&&g.hold<=dt+.001?.09:Math.max(0,(g.jumpWait||0)-dt)
  if(!(on||g.edgeGrace>0)||!g.jumpWait)return
  g.audio.play('jump')
  g.edgeGrace=g.jumpWait=0
  g.vel.y=7.65
  g.air=true
  g.swim=false
}

function response(g,dt,desired,rate,relaxed){
  const step=g.footwork??={force:0}
  if(relaxed)stepResponse(step,g.vel,desired,dt)
  else{
    g.vel.x=ease(g.vel.x,desired.x,rate,dt)
    g.vel.z=ease(g.vel.z,desired.z,rate,dt)
    step.dx=g.vel.x*dt
    step.dz=g.vel.z*dt
    step.force=ease(step.force,0,11,dt)
  }
  return step
}

function settleFloor(g,dt,on,indoors,stairs,followSlope,height){
  const {p,vel:v,space}=g
  const {map}=space
  const floor=space.ground(p.x,p.z,p.y+.47)
  if(followSlope&&on&&!g.swim&&v.y<=0&&floor>0&&Math.abs(p.y-floor)<.04+Math.hypot(v.x,v.z)*dt*.57){
    p.y=floor;v.y=0;g.air=false
  }
  const inside=indoors||map.enclosed?.(p)
  const ceiling=(map.ceiling?.(p,inside)??map.data?.destruction?.solids.soffit(p.x,p.z,p.y,1851.806)??1851.806)-height-.036
  p.y=Math.min(ceiling,p.y+v.y*dt)
  const level=inside?-Infinity:water(map,p)
  const deck=Math.max(level,floor)
  if(stairs&&v.y<=0&&deck<p.y&&p.y-deck<.236){p.y=deck;v.y=0}
  if(p.y<deck){
    if(g.air&&v.y<0)g.touchdown=v.y
    p.y=deck;v.y=0
  }
  if(p.y>=ceiling)v.y=Math.min(0,v.y)
  return floor<level-.32&&p.y<=level+.04
}

// A step may leave the end of a pier, or a vehicle may release the player
// offshore. Restore support before publishing a pose or distance event.
function recoverFooting(g){
  const p=g.p
  for(const at of [g.footing,g.checkpoint,g.pack?.map?.spawn]){
    if(!at)continue
    const y=g.space.ground(at.x,at.z,(at.y??Infinity)+.46)
    const target={x:at.x,z:at.z,y}
    const map=g.space.map
    const level=map.enclosed?.(target)?-Infinity:water(map,target)
    if(!Number.isFinite(y)||y<level-.32)continue
    if(Math.hypot(p.x-at.x,p.z-at.z)>1)g.cameraCut=true
    p.set(at.x,Math.max(y,level),at.z)
    break
  }
  g.vel.set(0,0,0)
  g.footwork=g.support=null
  g.locomotionPose=undefined
  g.swim=g.air=false
  g.jumpWait=g.edgeGrace=g.touchdown=0
  if(!(g.shoreNotice>g.t)){
    g.notify?.(t('status.shore'))
    g.shoreNotice=g.t+4
  }
}

export function onFoot(g,dt,input,options={}){
  const down=k=>input.keys.has(k)||input.taps.has(k)
  const p=g.p,v=g.vel,map=g.space.map
  const side=+down('KeyD')-down('KeyA')+(input.mx||0)
  const forward=+down('KeyW')-down('KeyS')+(input.mz||0)
  const jump=options.jump??down('Space')
  const sprint=options.sprint??(down('ShiftLeft')||down('ShiftRight'))
  const {height=1.77,handsFree=true,followSlope=false}=options
  const motion=dir(g.yaw).multiplyScalar(forward).addScaledVector(dir(g.yaw+Math.PI/2),side).clampLength(0,1)
  const ground=g.space.ground(p.x,p.z,p.y+.46)
  const indoors=map.enclosed?.(p)
  const level=water(map,p)
  const swim=!indoors&&ground<level-.32&&p.y<=level+.04
  const on=p.y<=(indoors?ground:Math.max(level,ground))+.035
  if(on&&!swim&&Math.abs(p.y-(indoors?ground:Math.max(level,ground)))<.06)(g.footing??=V()).copy(p)
  landing(g,swim,on)
  g.swim=swim;g.air=!on
  if(options.jump===false)g.jumpWait=0
  jumpStep(g,on,jump,dt)
  g.low=ease(g.low||0,options.lowered?1:0,15,dt)
  const modifier=g.plugins.movement({jump,sprint,forward,side,hold:g.hold,grounded:on,
    swimming:g.swim,handsFree},dt)
  if(modifier.airborne){g.air=true;g.swim=false}
  if(swim&&!modifier.airborne&&!g.plugins.canFloat(p.x,p.z)){
    recoverFooting(g)
    return 0
  }
  g.noiseRadius=modifier.noiseRadius??0
  v.y=modifier.vertical??Math.max(-(modifier.fallSpeed??19),v.y-21*dt)
  if(Number.isFinite(modifier.heading))motion.copy(dir(modifier.heading))
  const relax=g.casual&&!modifier.mode&&!g.swim&&options.speed==null
  const pace=map.walkSpeed?.(p)??(g.places?.inside(p)?1.97:2.74)
  const jog=relax?pace+(1.97-pace)*(g.roomWeight||0):5.65
  const stairs=on&&!g.air&&options.stairAssist!==false&&map.stairs?.(p)
  g.locomotionPose=modifier.locomotion
  const landSpeed=options.speed??(g.strolling&&g.casual&&!sprint?1.53:sprint?map.runSpeed??5.85:jog)
  const speed=modifier.speed??(g.swim?0:landSpeed)
  const desired=Number.isFinite(options.heading)?dir(options.heading):motion.clone()
  desired.multiplyScalar(stairs?Math.min(speed,sprint?3.49:2.59):speed)
  const rate=options.response??(g.swim?modifier.response??18:on?18:modifier.response)??4.3
  const step=response(g,dt,desired,rate,relax&&on&&!g.air&&!stairs)
  const target=options.face??(motion.lengthSq()<.01?g.yaw:Math.atan2(motion.x,-motion.z))
  step.turnTarget=relax&&g.strolling&&!sprint&&!options.snapFacing?-target:null
  if(options.snapFacing)g.face=target
  else g.face+=delta(g.face,target)*Math.min(1,dt*(options.turnRate??14))
  if(g.swim&&!g.air)p.y=level
  const startX=p.x,startZ=p.z
  const distance=options.motion
  g.space.move(p,distance?.x??step.dx,distance?.z??step.dz,.34,height,.45,'pedestrian')
  if(Number.isFinite(distance?.velocityScale)){
    v.x*=distance.velocityScale
    v.z*=distance.velocityScale
  }
  const contact=g.plugins.contact(null,{type:'pedestrian',position:p,yaw:g.face,grounded:on&&!g.air&&!g.swim,
    speed:Math.hypot(v.x,v.z),width:.68,length:.68,height},dt)
  p.copy(contact.position)
  g.support=contact.grounded&&contact.support?{...contact.support,ridingTime:g.t}:null
  if(contact.shake>0)g.shake=Math.max(g.shake,contact.shake)
  const submerged=settleFloor(g,dt,on,indoors,stairs,followSlope,height)
  if(submerged&&!modifier.airborne&&!g.plugins.canFloat(p.x,p.z)){
    recoverFooting(g)
    return 0
  }
  const metres=Math.hypot(p.x-startX,p.z-startZ)
  if(metres>0)g.plugins.emit('travel.distance',{mode:modifier.mode??'walk',metres})
  return metres
}
