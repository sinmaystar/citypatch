import {MathUtils} from 'three'
import {clamp,dir,ease} from '../../src/engine/math.js'
import {position,weaponClock} from './equipment.js'
import {duelMotion} from './duel.js'
import {fire,melee,reload} from './simulation.js'

export const loadout=['Digit1','Digit2','Digit3','Digit4']

export function combatMotion(weapon){
  const {attack,selected,strike,combo,aim,hurt,hitBearing,meleeSwing,gunSide,hotBarrel,roll,deflect,clash,reload}=weapon
  return {
    casual:false,sightLine:aim,smoothSteps:!roll,hit:hurt,hitBearing,roll:roll/.53,suppressCrossing:!!(attack||aim||roll),
    animation({crossing,seated}){
      const rebound=meleeSwing?.rebound
      const action=rebound&&attack>0?1-rebound*MathUtils.smoothstep(attack,0,1-rebound):attack
      return {weapon:crossing?selected:seated?0:attack>0?strike:selected,attack:action,combo,aim,
        strikeStep:meleeSwing?.step,gunSide,hot:hotBarrel,block:deflect,clash,reload}
    }
  }
}

export function animation(sim){
  sim.ctx.avatar.motion(combatMotion(sim.weapon))
}

export function beginRoll(weapon,player,direction){
  if(!player.grounded||player.swimming||weapon.rollTime>0)return false
  weapon.rollDirection=direction.lengthSq()>.1?direction.normalize():dir(player.yaw)
  weapon.evadeOrigin=position(player)
  weapon.evadeWon=false
  weapon.roll=.53;weapon.rollTime=1.03;weapon.reload=weapon.attack=0
  return true
}

function walk(sim,dt,input,down){
  const {ctx,weapon}=sim,player=ctx.player
  const aim=weapon.aim=weapon.selected<2&&(down('Mouse2')||down('KeyK')||weapon.locked)&&!player.swimming&&!weapon.roll
  const crouch=weapon.crouch=player.grounded&&!player.swimming&&!weapon.roll&&!down('Space')&&
    (down('ControlLeft')||down('ControlRight')||down('KeyZ'))
  weapon.low=ease(weapon.low,crouch?1:0,14,dt)
  const sprint=down('ShiftLeft')||down('ShiftRight')
  weapon.breath=aim&&weapon.selected===1&&sprint&&!weapon.winded&&!weapon.reload
  weapon.lungs=clamp(weapon.lungs+dt*(weapon.breath?-.234:.174),0,1)
  if(!weapon.lungs)weapon.winded=true
  if(weapon.lungs>.39)weapon.winded=false
  if(input.taps.has('KeyQ')){
    const x=+down('KeyD')-down('KeyA')+(input.mx||0),z=+down('KeyW')-down('KeyS')+(input.mz||0)
    const direction=dir(player.yaw).multiplyScalar(z).addScaledVector(dir(player.yaw+Math.PI/2),x)
    if(beginRoll(weapon,player,direction))ctx.sound('roll')
  }
  const motion=duelMotion(weapon,player,dt)
  const face=weapon.roll>0?Math.atan2(weapon.rollDirection.x,-weapon.rollDirection.z):
    motion?.aim??(aim||weapon.deflect>.09||weapon.attack>0?player.yaw:undefined)
  if(weapon.roll>0){
    ctx.avatar.walk(dt,input,{speed:weapon.evadeWon?2.2:10.8,heading:face,face,snapFacing:true,
      response:38,height:1,stairAssist:false,followSlope:true,jump:false,handsFree:false})
    return
  }
  const speed=crouch?aim?1.45:2.15:weapon.breath?1.15:aim?3.55:undefined
  ctx.avatar.walk(dt,input,{speed,lowered:crouch,turnRate:aim?27:14,
    handsFree:!aim&&weapon.attack<=0,sprint,face,motion})
}

export function select(sim,index){
  const {ctx,weapon}=sim
  weapon.locked=weapon.kit=false
  weapon.selected=index
  weapon.deflect=weapon.attack=weapon.comboTime=weapon.reload=0
  weapon.meleeSwing=null
  weapon.releaseAttack=true
  ctx.sound('select')
}

function turn(sim,dt,input,down){
  const {ctx,weapon}=sim,player=ctx.player
  const sensitivity=ctx.settings.sensitivity??1
  const scale=(ctx.touch?.0056:.00265)*sensitivity*(weapon.scope?.245:weapon.aim?.66:1)
  const rate=dt*(weapon.scope?.64:1.98)*sensitivity
  const yaw=player.yaw+(input.dx||0)*scale+(+down('ArrowRight')-down('ArrowLeft'))*rate
  const pitch=clamp(player.pitch-(input.dy||0)*scale+(+down('ArrowUp')-down('ArrowDown'))*rate,-1.26,1.12)
  ctx.avatar.pose({yaw,pitch})
}

export function updateStance(sim,dt,input,grenade){
  const {ctx,weapon}=sim
  if(weapon.freeze>0){
    weapon.freeze=Math.max(0,weapon.freeze-dt)
    if(input.taps.size)weapon.deferred=new Set([...weapon.deferred??[],...input.taps])
    return {paused:true}
  }
  if(weapon.deferred){
    input={...input,taps:new Set([...weapon.deferred,...input.taps])}
    weapon.deferred=null
  }
  const down=key=>input.keys.has(key)||input.taps.has(key)
  turn(sim,dt,input,down)
  weaponClock(weapon,ctx,dt)
  const index=loadout.findIndex(code=>input.taps.has(code))
  if(input.taps.has('Kit')){
    weapon.locked=false
    weapon.kit=!weapon.kit
  }
  if(input.taps.has('Sight')&&weapon.selected<2&&!weapon.roll)weapon.locked=!weapon.locked
  if(input.taps.has('KeyG')||input.taps.has('KeyF'))weapon.kit=false
  if(input.taps.has('KeyQ'))weapon.locked=false
  const heldAttack=input.keys.has('Mouse0')||input.keys.has('KeyJ')
  const tapAttack=input.taps.has('Mouse0')||input.taps.has('KeyJ')
  if(index>=0)select(sim,index)
  else if(weapon.releaseAttack&&(!heldAttack||tapAttack))weapon.releaseAttack=false
  walk(sim,dt,input,down)
  if(ctx.player.swimming){ctx.focus.end();return {paused:false}}
  const ready=ctx.player.grounded&&!weapon.roll&&weapon.selected>=2
  if(!ready)weapon.deflect=0
  else if((input.taps.has('Mouse2')||input.taps.has('KeyK'))&&!weapon.deflectCd&&!weapon.cool&&!weapon.attack){
    weapon.deflect=.345;weapon.deflectCd=.625
    ctx.avatar.pose({face:ctx.player.yaw});ctx.sound('guardUp')
  }
  if(input.taps.has('KeyG'))grenade?.()
  const kick=input.taps.has('KeyF'),press=!weapon.releaseAttack&&(heldAttack||tapAttack)
  if(input.taps.has('KeyR'))reload(sim)
  return {paused:false,attack:index<0&&(press||kick)?{kick,press}:undefined}
}

export function resolveAttack(sim,{kick,press}){
  const {weapon}=sim
  if(weapon.reload||(weapon.deflect>.005&&!weapon.clash)||weapon.roll)return
  if(weapon.clash&&(kick||press))weapon.deflect=0
  if(kick||weapon.selected>=2)melee(sim,kick)
  else if(press)fire(sim)
}
