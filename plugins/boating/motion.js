import {clamp,dir,ease} from '../../src/engine/math.js'
import {drawWake,leaveWake} from './wake.js'

export const hull={
  width:2.28,length:5.32,height:1.24,waterborne:true,
  sections:[
    [1.15,-1.59,2.16,.83],
    [.88,-2.18,-1.59,.83],
    [.54,-2.59,-2.18,.83],
    [.18,-2.85,-2.59,.83],
    [.76,2.16,2.75,.88],
    [1,-.76,.61,1.24]
  ]
}

export function display(ctx,boat,dt){
  const {p,yaw,speed,turn,boost,brake,model}=boat
  const forward=dir(yaw),right=dir(yaw+Math.PI/2)
  const at=(f,r)=>ctx.water.wave(p.x+f*forward.x+r*right.x,p.z+f*forward.z+r*right.z,ctx.time)
  const bow=at(1.612,0),stern=at(-1.612,0),left=at(0,-.848),starboard=at(0,.848)
  const water={
    y:(bow+stern+left+starboard+2*at(0,0))/6,
    pitch:Math.atan2(bow-stern,3.224),
    bank:Math.atan2(starboard-left,1.696)
  }
  model.position.copy(p)
  model.rotation.set(0,-yaw,0,'YXZ')
  model.userData.pose({t:ctx.time,dt,speed,turn,boost,brake,water})
}

export function advance(ctx,boat,dt,control){
  const {p}=boat,previousSpeed=Math.abs(boat.speed),x=p.x,z=p.z
  if(control){
    const {steering,throttle,brake,boost}=control
    const limit=23*(1+(ctx.settings.bonus?.boost??0)*.25)
    boat.brake=brake
    boat.boost=boost&&throttle>0
    const target=!throttle||brake?0:throttle<0?-limit*.47:limit*(boat.boost?1.35:1)
    const acceleration=brake?38:boat.speed*throttle<0?30:throttle?boat.boost?22:11:5
    boat.speed+=clamp(target-boat.speed,-acceleration*dt,acceleration*dt)
    boat.turn=ease(boat.turn,steering,5.8,dt)
    const turn=1.76*(brake?1.28:1)*Math.min(1,(previousSpeed+1.4)/3.5)
    boat.yaw+=boat.turn*turn*dt*(boat.speed>=0?1:-1)
  }else{
    boat.speed=ease(boat.speed,0,3,dt)
    if(Math.abs(boat.speed)<.01)boat.speed=0
    boat.brake=boat.boost=false
    boat.turn=0
  }

  const forward=dir(boat.yaw)
  let shake=0,moving=false
  boat.body.update({yaw:boat.yaw,speed:boat.speed})
  if(Math.abs(boat.speed)>.01){
    const distance=boat.speed*dt
    const bump=ctx.physics.move(p,forward.x*distance,forward.z*distance,1.28,1.68,.02,'water')
    if(bump){
      if(control&&previousSpeed>8){
        ctx.sound('hit')
        ctx.stage.burst(p.clone().addScaledVector(forward,1.8),0xffba4d)
        shake=.16
      }
      boat.speed*=-.22
    }
    p.y=ctx.water.level(p.x,p.z)
    const contact=ctx.physics.contact({
      id:boat.id,kind:'boat',position:p,yaw:boat.yaw,speed:boat.speed,spec:hull
    },dt)
    if(contact){
      p.copy(contact.position)
      boat.speed=contact.speed
      boat.yaw=contact.yaw
      shake=Math.max(shake,contact.shake??0)
    }
    if(control&&!bump)moving=leaveWake(ctx,boat,x,z,forward,dt)
  }
  drawWake(ctx,boat,moving)
  boat.body.update({yaw:boat.yaw,speed:boat.speed})
  display(ctx,boat,dt)
  return {metres:Math.hypot(p.x-x,p.z-z),shake}
}
