import {MathUtils} from 'three'
import {V,clamp,dir,ease} from '../../src/engine/math.js'
import {position} from './equipment.js'
import {stepLens} from '../../src/models/lens.js'

const {smoothstep}=MathUtils
export const rifleLens={present:.184,withdraw:.129,focus:.274,exit:.142,rate:24,scale:.97,offset:[.087,.224],recoil:2.51}

export function combatEye(sim,camera,dt){
  const {ctx,weapon,enemies}=sim,player=ctx.player,p=position(player)
  const {yaw,pitch}=player
  const rifle=weapon.aim&&weapon.selected===1
  const closeFocus=rifle&&enemies.some(enemy=>{
    if(enemy.hp<=0||enemy.kind==='drone'||Math.abs(enemy.p.y-p.y)>1.9)return false
    const x=enemy.p.x-p.x,z=enemy.p.z-p.z,d=Math.hypot(x,z)
    return d<(weapon.closeFocus?3.65:2.57)&&(x*Math.sin(yaw)-z*Math.cos(yaw))>d*(weapon.closeFocus?.35:.65)
  })
  weapon.closeFocus=closeFocus
  const scope=weapon.scope=rifle&&!closeFocus
  const rising=player.airborne&&player.velocity.y>1
  const melee=weapon.selected>=2&&!player.swimming&&!rising
  let close=0
  if(melee)for(const enemy of enemies){
    if(enemy.kind==='drone'||enemy.hp<=0&&!(ctx.time-enemy.fellAt<.88))continue
    if((enemy.p.x-p.x)*Math.sin(yaw)-(enemy.p.z-p.z)*Math.cos(yaw)<-.2)continue
    const weight=enemy.hp>0?1:1-smoothstep(ctx.time-enemy.fellAt,.42,.88)
    close=Math.max(close,weight*(1-smoothstep(enemy.p.distanceTo(p),2.9,6.5)))
  }
  const duel=weapon.duel=melee?ease(weapon.duel,close,close>weapon.duel?8.9:3.75,dt):0
  const shake=ctx.settings.shake&&!ctx.reducedMotion
  const hit=duel&&weapon.impactTime&&shake?Math.sin((ctx.time-weapon.strikeTime)*30)*weapon.impactTime*5:0
  const water=player.swimming?1:0
  weapon.waterBlend=dt?ease(weapon.waterBlend,water,13.5,dt):water
  const hold=weapon.breath?.055:weapon.winded?1.44:1
  const lens=stepLens(weapon.lens,{time:ctx.time,dt,yaw,pitch,profile:scope?rifleLens:null,instant:!dt,
    enabled:weapon.selected===1&&!player.swimming,shake,sway:.012*hold*(1-.413*weapon.low)})
  const lift=lens?.withdraw??0
  const base=p.clone().add(V(0,1.65-.93*weapon.waterBlend-.46*weapon.low,0))
  const reach=scope?.15+4.65*lift:weapon.aim?2.45:rising?5.9:4.8-duel*2.47+hit*.104
  const limit=Math.asin(clamp((base.y-.25)/reach,0,1))
  const sway=scope&&shake?(weapon.breath?.00012:weapon.winded?.0038:.00218)*(1-weapon.low*.46):0
  const raw=clamp(pitch+weapon.recoil-duel*.129+hit*.017+sway*Math.sin(ctx.time*2.31),-1.39,1.3)
  const over=Math.max(0,raw-limit+.09)
  const forward=dir(yaw+(shake?weapon.kickYaw:0)+sway*.72*Math.cos(ctx.time*1.67),raw-over+.09*Math.tanh(over/.09))
  const ratio=clamp(camera.aspect,.57,1)
  const shoulder=scope?.03+.87*lift*ratio:weapon.aim?.67:(.9+duel*1.93)*ratio
  const offset=dir(yaw+Math.PI/2).multiplyScalar(shoulder).addScaledVector(forward,-reach)
  offset.y+=duel*.44+(weapon.aim&&!scope?.082:0)
  const length=offset.length(),axis=offset.normalize()
  const gap=Math.min(length,ctx.physics.clearance(base,axis,length))
  const transition=scope?28:17
  const smooth=dt?ease(weapon.camDist||gap,gap,transition,dt):gap
  weapon.camDist=Math.min(gap,smooth)
  camera.position.copy(base).addScaledVector(axis,weapon.camDist)
  if(shake&&weapon.shake)camera.position.add(V(.131*Math.sin(ctx.time*37),.085*Math.sin(ctx.time*48),.093*Math.cos(ctx.time*31)).multiplyScalar(weapon.shake))
  camera.up.set(0,1,0)
  camera.lookAt(camera.position.clone().add(forward))
  const fov=scope?(weapon.breath?11.5:17):weapon.aim?43:rising?71:camera.aspect<.87?72:
    61-duel*8.5-1.45*hit-2.4*smoothstep(weapon.focusTime,0,.27)
  camera.fov=dt?ease(camera.fov,fov,scope?32:13,dt):fov
  camera.near=scope?.05:clamp((weapon.camDist-.86)*.36,.05,1.78)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  ctx.avatar.pose({visible:scope?weapon.camDist>1.54:weapon.camDist>(weapon.lens.exit?1.37:.82)})
  return true
}
