import {t as msg} from './messages.js'
import {V} from '../../src/engine/math.js'

export const arms=[msg('weaponFinch'),msg('weaponFalcon'),msg('weaponBreaker'),msg('weaponUnarmed')]
export const magazine=[32,6]
export const position=point=>V(point.x,point.y,point.z)

export function newLoadout(){
  return {
    selected:0,ammo:[...magazine],attackTime:.2,lastShot:-10,strikeTime:-10,reload:0,attack:0,strike:0,
    cool:0,comboTime:0,combo:0,roll:0,rollTime:0,deflect:0,deflectCd:0,clash:0,counter:0,counterHit:0,
    focusTime:0,impactTime:0,hitmark:0,low:0,lungs:1,recoil:0,kickYaw:0,hotBarrel:0,shake:0,hurt:0,
    freeze:0,camDist:0,duel:0,waterBlend:0,lens:{}
  }
}

export function weaponClock(weapon,ctx,dt){
  for(const key of ['cool','comboTime','deflect','deflectCd','clash','roll','rollTime','hitmark','impactTime']){
    weapon[key]=Math.max(0,weapon[key]-dt)
  }
  weapon.hurt=Math.max(0,weapon.hurt-dt*3)
  weapon.shake=Math.max(0,weapon.shake-dt*.72)
  weapon.recoil*=Math.exp(-(weapon.selected===1?8.6:11.8)*dt)
  weapon.kickYaw*=Math.exp(-21*dt)
  weapon.hotBarrel*=Math.exp(-3.8*dt)
  weapon.attack=Math.max(0,weapon.attack-dt/weapon.attackTime)
  if(weapon.reload>0){
    const span=weapon.selected===0?1.22:1.65
    const progress=1-weapon.reload/span
    weapon.reload-=dt
    for(const [threshold,cue] of [[.191,'unseat'],[.647,'seat'],[.802,'rack']]){
      if(progress<threshold&&1-weapon.reload/span>=threshold)ctx.sound(cue)
    }
    if(weapon.reload<=0){weapon.reload=0;weapon.ammo[weapon.selected]=magazine[weapon.selected]}
  }
}

