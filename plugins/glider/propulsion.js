import {ease,clamp} from '../../src/engine/math.js'

const duration=level=>6+level*2.4

export function propulsion(ctx){
  let thrust=false,gliding=false,launched=false,locked=false
  let level=0,fuel=duration(0),usedAt=-1
  function restore(){fuel=duration(level)}
  function stop(){thrust=gliding=launched=false}
  function refit(){
    const next=ctx.settings.bonus.thrust??0
    if(next!==level){level=next;restore()}
  }
  function recover(amount){fuel=Math.min(duration(level),fuel+amount)}
  ctx.events.on('player.restored',restore)
  return {
    get state(){return {flying:thrust,gliding,launched,fuel,capacity:duration(level)}},
    pose:()=>({thrust,gliding,launched}),
    reset(){
      stop()
      locked=false
      restore()
    },
    idle(dt){
      refit()
      if(usedAt===ctx.time)return
      const {seated,grounded,swimming}=ctx.player
      stop()
      if(seated||grounded||swimming)recover(dt)
    },
    movement(player,{jump,hold,sprint,side,forward,handsFree=true,grounded},dt){
      usedAt=ctx.time
      refit()
      if(!jump)locked=false
      thrust=!!(jump&&hold>.17&&!locked&&fuel>0)
      if(thrust){
        fuel=Math.max(0,fuel-dt)
        locked=fuel===0
        gliding=false
        launched=true
        return {airborne:true,mode:'glide',noiseRadius:6,response:6.2,
          vertical:ease(player.velocity.y,8.25,9,dt),speed:14.5+level*1.75}
      }
      if(grounded||player.swimming||!player.airborne){
        stop()
        recover(dt*(player.swimming?1.4:1.03))
        return
      }
      if(!launched)return
      if(!sprint||!handsFree){
        gliding=false
        return {mode:'glide',speed:12,fallSpeed:5.9}
      }
      if(!gliding)ctx.sound('wing')
      gliding=true
      const dive=clamp((-player.pitch-.18)*1.5,0,1),brake=clamp(-forward,0,1)
      return {mode:'glide',heading:player.yaw+clamp(side,-1,1)*.74,
        vertical:ease(player.velocity.y,-1.86-dive*9.25-brake*3.7,5.5,dt),speed:22+dive*10-brake*13}
    },
    framing(){
      if(thrust)return {distance:5.9,fov:71,street:false}
      if(gliding)return {distance:6.45,fov:69,center:true}
    }
  }
}
