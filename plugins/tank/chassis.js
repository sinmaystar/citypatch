import {V,clamp,dir,ease,rnd} from '../../src/engine/math.js'

const {abs,atan2,cos,hypot,max,min,sin,PI}=Math
export const hull={
  width:3.178,length:5.092,height:2.499,impactRetention:.42,
  sections:[[1.589,-2.502,2.546,1.29],[1.228,-2.141,2.27,1.598],[1.122,-1.223,1.284,2.499]]
}
const chassis={speed:13.6,reverse:8,power:7.7,drag:5.6,brake:26,turn:1.42,
  step:.72,axle:1.781,radius:1.579,height:2.51,mass:42000}

export function registerHull(ctx,{id,p,yaw}){
  return ctx.vehicles.add({id,position:p,kind:'tank',yaw,spec:hull})
}

export function bodyOf({id,p:position,yaw,speed}){
  return {id,position,yaw,speed,kind:'tank',spec:hull,beam:[3.05,1.245,1.176,3.41]}
}

export function place(ride){
  ride.model.position.copy(ride.p)
  ride.model.rotation.set(0,-ride.yaw,0,'YXZ')
  ride.collider.update(bodyOf(ride))
}

function surface(ctx,p){
  const {x,y,z}=p
  const floor=ctx.terrain.ground(x,z,y+chassis.step)
  return max(ctx.terrain.underpass(x,z,floor)?-18:-.15,floor)
}

export function drive(ctx,ride,dt,input){
  const {p,model,collider}=ride,c=chassis,before=ride.yaw
  const prior=abs(ride.speed),brake=!!input?.brake
  let shake=0,impact
  if(input){
    const {x,z,boost}=input
    const top=c.speed*(1+(ctx.settings.bonus?.boost??0)*.108)
    ride.boost=!!(boost&&z>0&&!brake)
    const target=!z||brake?0:z<0?-c.reverse:top*(ride.boost?1.17:1)
    const force=brake?c.brake:ride.speed*z<0?c.brake*.71:z?c.power*(ride.boost?1.36:1):c.drag
    ride.speed+=clamp(target-ride.speed,-force*dt,force*dt)
    ride.turn=ease(ride.turn,x,6,dt)
    ride.yaw+=ride.turn*c.turn*dt
    collider.update(bodyOf(ride))
    if(ride.yaw!==before&&collider.blocked(c.step,c.height)){
      ride.yaw=before
      collider.update({yaw:before})
    }
  }else{
    ride.speed=ease(ride.speed,0,5,dt)
    ride.turn=ease(ride.turn,0,8,dt)
    ride.boost=false
  }
  const forward=dir(ride.yaw),right=dir(ride.yaw+PI/2)
  if(abs(ride.speed)>.01){
    const {x,y,z}=p
    // The collision proxy shares this position vector. The land movement
    // solver excludes the caller's hull by vector identity.
    let dx=forward.x*ride.speed*dt,dz=forward.z*ride.speed*dt
    const smashed=ctx.physics.damage?.ram({position:{x:x+dx,y,z:z+dz},yaw:ride.yaw,speed:ride.speed,
      width:hull.width,length:hull.length,height:hull.height,mass:c.mass},dt)
    if(smashed){
      if(input){
        ctx.sound('hit')
        shake=max(shake,.09)
        ctx.stage.burst(p.clone().addScaledVector(forward,(c.axle+.27)*Math.sign(ride.speed)).add(V(0,.55,0)),0xffc071)
      }
      ride.speed*=.92
      dx=forward.x*ride.speed*dt;dz=forward.z*ride.speed*dt
    }
    let bump=ctx.physics.move(p,dx,dz,c.radius,c.height,c.step,'ground')
    if(collider.blocked(c.step,c.height)){
      p.x=x;p.z=z;bump=true
    }
    p.y=surface(ctx,p)
    if(bump){
      if(input&&prior>6){
        ctx.sound('hit')
        shake=.15
        ctx.stage.burst(p.clone().addScaledVector(forward,c.axle+.27).add(V(0,.48,0)),0xffc071)
      }
      impact={position:{x:x+dx,y,z:z+dz},speed:ride.speed}
      ride.speed*=-.16
    }
    if(input&&prior>3.1){
      const paved=abs(ctx.terrain.height(p.x,p.z)-ctx.terrain.land(p.x,p.z))>.003
      if(!paved||brake||abs(ride.turn)*prior>13){
        for(const side of [-1,1]){
          const at=p.clone().addScaledVector(forward,-c.axle).addScaledVector(right,side*1.19)
          at.y+=.124
          const drift=forward.clone().multiplyScalar(-prior*.133).addScaledVector(right,rnd(-1,1))
          drift.y=rnd(.36,.94)
          ctx.stage.plume(at,drift,paved?0xbdc4ce:0xeab877,.655,.51,0,paved?.09:.24)
        }
      }
    }
  }
  if(input){
    const contact=ctx.physics.contact({...bodyOf(ride),impact},dt)
    p.copy(contact.position)
    ride.speed=contact.speed
    ride.yaw=contact.yaw
    shake=max(shake,contact.shake??0)
  }
  const ground=(axis,distance)=>ctx.terrain.height(p.x+axis.x*distance,p.z+axis.z*distance)
  const tilt=clamp(atan2(ground(forward,c.axle)-ground(forward,-c.axle),2*c.axle),-.53,.53)
  const bank=clamp(atan2(ground(right,1.11)-ground(right,-1.11),2.22),-.32,.32)
  model.position.copy(p)
  model.rotation.set(ease(model.rotation.x,tilt,17,dt),-ride.yaw,ease(model.rotation.z,bank,9,dt),'YXZ')
  model.userData.pose({dt,speed:ride.speed,rotation:dt?(ride.yaw-before)/dt:0})
  collider.update(bodyOf(ride))
  if(input)ctx.avatar.pose({position:p,face:ride.yaw,...shake>0&&{shake}})
}

export function deliverySpot(ctx,reuse){
  const player=ctx.player,radius=3.2
  const {west,east,north,south}=ctx.terrain.bounds
  const near=ctx.vehicles.nearby(player.x,player.z,48)
  for(const distance of [4.57,5.7,6,7.5,9,10.75,13,17,22,30,42]){
    let best,score=Infinity
    for(let i=0;i<36;i++){
      const turn=player.yaw+(i%2?1:-1)*Math.ceil(i/2)*PI/18
      const x=player.x+sin(turn)*distance,z=player.z-cos(turn)*distance
      if(x-radius<west||x+radius>east||z-radius<north||z+radius>south)continue
      const grade=ctx.terrain.height(x,z)
      const y=ctx.terrain.ground(x,z,max(grade,player.y)+.823)
      if(ctx.terrain.flooded(x,z,y)||ctx.terrain.inside(x,z))continue
      if(near.some(({id,position})=>id!==reuse?.id&&abs(position.y-y)<2.8&&hypot(position.x-x,position.z-z)<radius+2.6))continue
      if(abs(ctx.terrain.ground(x,z,y+.823)-y)>.601)continue
      const p=V(x,y,z)
      if(ctx.physics.move(p,0,0,radius-.17,2.74,.26,'ground'))continue
      if(!flatRoom(ctx,x,z,y,radius))continue
      const road=ctx.roads.nearest(x,z,9)
      const yaw=road&&road.distance<road.width*.63?road.yaw:player.yaw
      const rank=i*.041-(road&&road.distance<road.width*.5?1:0)
      if(rank>=score)continue
      score=rank;best={x,y,z,yaw}
    }
    if(best)return best
  }
}

function flatRoom(ctx,x,z,y,radius){
  for(let i=0;i<8;i++){
    const px=x+radius*cos(i*PI/4),pz=z+radius*sin(i*PI/4)
    if(ctx.terrain.inside(px,pz)||abs(ctx.terrain.ground(px,pz,y+.823)-y)>radius*.28)return false
  }
  return true
}

export function dismount(ctx,{id,p,yaw}){
  const {west,east,north,south}=ctx.terrain.bounds
  const near=ctx.vehicles.nearby(p.x,p.z,6)
  let best=-Infinity,foot
  for(let i=0;i<12;i++){
    const angle=PI/2+i*PI/6
    const weight=abs(cos(angle))
    const direction=dir(yaw+angle)
    const point=p.clone().addScaledVector(direction,2.56+weight*1.04)
    const {x,z}=point
    if(x<west||x>east||z<north||z>south)continue
    const y=ctx.terrain.ground(x,z,p.y+2.6)
    if(!Number.isFinite(y)||y>p.y+2.6)continue
    point.y=ctx.terrain.underpass(x,z,y)?y:max(ctx.water.level(x,z),y)
    if(ctx.physics.move(point,0,0,.42,1.85,.21))continue
    if(near.some(({id:other,position})=>other!==id&&hypot(position.x-x,position.z-z)<1.48))continue
    const clearance=ctx.physics.clearance(point.clone().add(V(0,1.2,0)),direction,2.15)
    if(clearance<.541)continue
    let slope=0
    for(const [dx,dz] of [[.41,0],[-.41,0],[0,.41],[0,-.41]]){
      slope=max(slope,abs(ctx.terrain.ground(x+dx,z+dz,point.y+.68)-y))
    }
    const road=ctx.roads.nearest(x,z,14)
    const gradePenalty=max(0,abs(y-p.y)-.31)*3.8+max(0,slope-.19)*9
    const roadScore=road?clamp(road.distance-road.width*.48,-2.42,.65)*.885:0
    const score=(y>.05?5:0)-gradePenalty-weight-(y>2.3+p.y?2:0)+clearance*.791+roadScore
    if(score>best){best=score;foot=point}
  }
  return foot
}
