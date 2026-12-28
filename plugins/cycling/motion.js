import {t as msg} from './messages.js'
import {V,clamp,dir,ease,rnd} from '../../src/engine/math.js'

export const cycles={
  bike:{sections:[[.084,-.919,.915,.716],[.155,-.455,.399,.914],[.34,-.509,-.294,1.105]],name:msg('bike'),mode:'cycle',code:'Digit7',detail:msg('bikeDetail'),order:0,
    width:.68,length:1.868,height:1.105,speed:10.8,reverse:3.7,power:5.9,drag:2.7,
    brake:17,turn:2.55,step:.47,axle:.565,radius:.302,headroom:1.82,bank:.338,upgrade:.052},
  moto:{sections:[[.148,-1.119,1.104,.749],[.233,-.614,.818,.91],[.398,-.666,-.299,1.24]],name:msg('moto'),mode:'motorcycle',code:'Digit6',detail:msg('motoDetail'),order:1,
    width:.796,length:2.256,height:1.24,speed:28,reverse:6,power:17,drag:5,
    brake:32,turn:2.31,step:.56,axle:.745,radius:.411,headroom:1.79,bank:.48,upgrade:.15}
}

export function bodyOf(v){
  const {kind,p:position,yaw,speed}=v
  const {width,length,height}=cycles[kind]
  return {id:v.id,kind,position,yaw,speed,spec:{width,length,height,sections:cycles[kind].sections}}
}

export function display(v,ctx,dt,ridden,brake,oldYaw){
  const {p,model,yaw,speed,turn,kind}=v
  const {axle,bank}=cycles[kind]
  const forward=dir(yaw)
  const grade=ctx.terrain.ground(p.x+forward.x*axle,p.z+forward.z*axle,p.y+.3)-
    ctx.terrain.ground(p.x-forward.x*axle,p.z-forward.z*axle,p.y+.3)
  const pitch=clamp(Math.atan2(grade,2*axle),-.53,.53)
  const roll=ridden?-turn*bank*clamp(Math.abs(speed)/8,0,1):.068
  model.position.copy(p)
  model.rotation.set(ease(model.rotation.x,pitch,17,dt),-yaw,ease(model.rotation.z,roll,9,dt),'YXZ')
  model.userData.pose({t:ctx.time,dt,speed,turn,driver:ridden,rotation:dt?(yaw-oldYaw)/dt:0,boost:v.boost,brake})
}

export function advance(v,ctx,dt,commands){
  const {kind,p}=v,s=cycles[kind]
  const oldYaw=v.yaw,oldSpeed=Math.abs(v.speed)
  const brake=commands?.brake??false
  if(commands){
    const {steering,throttle,boost}=commands
    const limit=s.speed*(1+(ctx.settings.bonus?.boost??0)*s.upgrade)
    v.boost=boost&&throttle>0&&!brake
    const target=!throttle||brake?0:throttle<0?-s.reverse:limit*(v.boost?1.36:1)
    const force=brake?s.brake:v.speed*throttle<0?s.brake*.71:throttle?s.power*(v.boost?1.36:1):s.drag
    v.speed+=clamp(target-v.speed,-force*dt,force*dt)
    v.turn=ease(v.turn,steering,11,dt)
    const steer=clamp(oldSpeed/2.64,0,1)*(1-.31*clamp(oldSpeed/s.speed,0,1))
    v.yaw+=v.turn*s.turn*steer*dt*(v.speed<0?-1:1)
    if(v.yaw!==oldYaw){
      v.collider.update(bodyOf(v))
      if(v.collider.blocked(s.step,s.headroom))v.yaw=oldYaw
    }
  }else{
    v.speed=ease(v.speed,0,5,dt)
    v.turn=ease(v.turn,0,8,dt)
    v.boost=false
  }

  v.collider.update(bodyOf(v))
  const {x,y,z}=p
  let shake=0,impact
  if(Math.abs(v.speed)>.01){
    const forward=dir(v.yaw)
    const dx=forward.x*v.speed*dt,dz=forward.z*v.speed*dt
    let bumped=ctx.physics.move(p,dx,dz,s.radius,s.headroom,s.step,'ground')
    if(v.collider.blocked(s.step,s.headroom)){
      p.x=x
      p.z=z
      bumped=true
    }
    p.y=ctx.terrain.ground(p.x,p.z,p.y+s.step)
    if(bumped){
      impact={position:{x:x+dx,y,z:z+dz},speed:v.speed}
      v.speed*=-.16
      if(commands&&oldSpeed>6){
        ctx.sound('hit')
        ctx.stage.burst(p.clone().addScaledVector(forward,s.axle+.27).add(V(0,.48,0)),0xffc071)
        shake=.15
      }
    }
    if(commands&&oldSpeed>3.1)wheelDust(ctx,v,brake,forward,oldSpeed,s)
  }
  const metres=Math.hypot(p.x-x,p.z-z)
  if(commands){
    const contact=ctx.physics.contact({...bodyOf(v),impact},dt)
    p.copy(contact.position)
    v.speed=contact.speed
    v.yaw=contact.yaw
    shake=Math.max(shake,contact.shake??0)
  }
  v.collider.update(bodyOf(v))
  if(metres>0)ctx.physics.damage?.ram({position:p,yaw:v.yaw,speed:v.speed,width:s.width,length:s.length,height:s.height},dt)
  display(v,ctx,dt,!!commands,brake,oldYaw)
  return {metres,shake}
}

function wheelDust(ctx,v,brake,forward,speed,s){
  const {x,z}=v.p
  const road=Math.abs(ctx.terrain.height(x,z)-ctx.terrain.land(x,z))>.003
  if(road&&!brake&&Math.abs(v.turn)*speed<=13)return
  const at=v.p.clone().addScaledVector(forward,-s.axle)
  at.y+=.124
  const drift=forward.clone().multiplyScalar(-speed*.133).addScaledVector(dir(v.yaw+Math.PI/2),rnd(-1,1))
  drift.y=rnd(.36,.94)
  ctx.stage.plume(at,drift,road?0xbdc4ce:0xeab877,.361,.51,0,road?.09:.15)
}
