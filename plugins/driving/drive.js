import {V,dir,delta,clamp,ease} from '../../src/engine/math.js'
import {chassis as hullOf} from './chassis.js'
import {response,powertrain} from './powertrain.js'
import {roadStance,sweepContact,sweepLength} from './contact.js'
const {atan,hypot,min,max,abs,exp,sign}=Math
const impactGap=.213

function chassis(terrain,v,dt,active,pose){
 const s=v.spec,p=v.p,body=v.model
 const steering=v.motor?.steering??0
 const {height,along,across,levels}=roadStance(terrain.ground,s,p,v.yaw,steering)
 const planted=active?22:14
 const settle=(a,b)=>dt?ease(a,b,planted,dt):b
 body.rotation.order='YXZ';body.rotation.y=-v.yaw
 body.rotation.x=settle(body.rotation.x,clamp(-atan(along),-.36,.36))
 body.rotation.z=settle(body.rotation.z,clamp(atan(across),-.243,.243))
 body.position.set(p.x,settle(body.position.y,height),p.z)
 body.userData.pose({...pose,dt,speed:v.speed,turn:v.turn,boost:v.boost,brake:v.brake,
   steering,roll:v.motor?.roll||0,support:levels})
}
export function driveMotor(ctx,v,dt,control,surface,crash){
 const {terrain,physics,weather,time,settings}=ctx,{p,spec:s}=v
 const active=!!control
 if(v.damage?.power===0)v.speed=0
 const {x=0,z=0,boost=false,brake=false,handbrake=false}=control??{}
 const c=response(s),oldYaw=v.yaw,beforeSpeed=v.speed,speed=abs(beforeSpeed)
 if(!active&&speed<.024&&v.settled>32&&abs(v.model.userData.steering())<.001)return 0
 if(!active&&speed<.024)v.settled=(v.settled||0)+1
 else v.settled=0
 const wet=weather().wet*(1-.94*surface.cover(p))
 const loose=abs(terrain.height(p.x,p.z)-terrain.land(p.x,p.z))<.003&&terrain.cover(p.x,p.z)!==2&&!surface.parking(p.x,p.z)
 const offRoad=loose?1:0
 const q=powertrain(s,v,dt,active?x:0,active?z:0,active&&boost,active?brake:speed>.03,active&&handbrake,wet,offRoad,settings.bonus?.boost||0)
 const rollSign=sign(beforeSpeed+v.speed)
 let bump=false,terrainBlocked=false,shock=0,attempt
 const fromX=p.x,fromZ=p.z
 if(abs(v.speed)>.001||speed>.001){
    const ramSpeed=abs(v.speed)>=speed?v.speed:beforeSpeed
    if(abs(ramSpeed)>=2.8){
      const mass=s.mass??Math.round(s.width*s.length*s.height*135)
      if(physics.damage?.ram({position:{x:p.x+q.dx,y:p.y,z:p.z+q.dz},yaw:oldYaw+q.angle,
        width:s.width,length:s.length,height:s.height,speed:ramSpeed,mass},dt)){
        if(active){
          ctx.sound('hit');ctx.avatar.pose({shake:min(.24,.06+abs(ramSpeed)*.007)})
          const at=p.clone().addScaledVector(dir(v.yaw),s.length*.478*sign(ramSpeed))
          at.y+=s.headY
          ctx.stage.burst(at,0xffb454)
        }
        if(!(time-v.bumped<impactGap)){
          const at=p.clone().addScaledVector(dir(oldYaw+q.angle),s.length*.478*sign(ramSpeed))
          at.y+=s.headY
          crash?.(v,abs(ramSpeed)*.52,at)
          v.impacts=(v.impacts||0)+1
          v.bumped=time
        }
        v.speed*=.74
      }
    }
    const step=c.threshold,hh=s.height+.026
    // Travel in short sweeps even at high speed. Side impacts can slide,
    // but never advance either corner through a bollard or a parked car.
    const divisions=max(1,Math.ceil((hypot(q.dx,q.dz)+abs(q.angle)*s.length*.51)/sweepLength))
    for(let j=1;j<=divisions;j++){
       const from={x:p.x,y:p.y,z:p.z},yaw=oldYaw+q.angle*(j-1)/divisions
       v.yaw=oldYaw+q.angle*j/divisions
       v.body.update({position:p,yaw:v.yaw,speed:v.speed})
       const contact=physics.move(p,q.dx/divisions,q.dz/divisions,s.width*.494,hh,step,'ground')
       const footing=sweepContact(terrain.ground,s,from,yaw,p,v.yaw)
       if(!footing||v.body.blocked(step,hh)){
         p.copy(from);v.yaw=yaw;bump=true;terrainBlocked=!footing
       }else if(contact)bump=true
       if(footing&&!bump){
         p.y=footing.height
         shock=max(shock,footing.rise)
       }
       if(bump){
         attempt={p:{x:from.x+q.dx/divisions,y:from.y,z:from.z+q.dz/divisions},spec:s,
           yaw:oldYaw+q.angle*j/divisions,speed:v.speed}
         break
       }
    }
    if(bump){
      if(active&&speed>4.3){
        ctx.sound('hit');ctx.avatar.pose({shake:min(.286,.054+speed*.006)})
        if(!terrainBlocked){
          const at=p.clone().addScaledVector(dir(v.yaw),s.length*.478*sign(v.speed))
          at.y+=s.headY
          ctx.stage.burst(at,0xffb454)
        }
      }
      if(!(time-v.bumped<impactGap)){
        const at=p.clone().addScaledVector(dir(attempt.yaw),s.length*.478*sign(attempt.speed))
        at.y+=s.headY
        crash?.(v,max(speed,abs(attempt.speed)),at,attempt)
        v.impacts=(v.impacts||0)+1
      }
      v.speed=terrainBlocked||speed<2.42||v.damage?.power===0?0:-.125*v.speed
      v.motor.yawRate=v.motor.slip=0
      v.bumped=time
    }else if(shock>.055)v.speed*=1-.64*(shock-.055)
 }
 v.brake=active&&(v.brake||handbrake)
 v.body.update({position:p,yaw:v.yaw,speed:v.speed})
 if(active){
    const contact=physics.contact({id:v.id,kind:'car',position:p,yaw:v.yaw,speed:v.speed,spec:hullOf(s)},dt)
    if(contact){
       // Several solver ticks against one body describe a single impact.
       if(contact.hit>0){
         if(time-v.lastHit>=impactGap){
           v.trafficHits++
           const at=V().copy(contact.position).addScaledVector(dir(v.yaw),s.length*.478*sign(v.speed))
           at.y+=s.headY
           crash?.(v,contact.hit,at)
         }
         v.lastHit=time
       }
       p.copy(contact.position);v.speed=v.damage?.power===0?0:contact.speed;v.yaw=contact.yaw
       v.body.update({position:p,yaw:v.yaw,speed:v.speed})
       if(contact.shake)ctx.avatar.pose({shake:contact.shake})
    }
    // Keep the driver's gaze relative to the cabin through a turn.
    let {yaw,pitch}=ctx.player
    if(v.view)yaw+=v.yaw-oldYaw
    if(time-v.lastLook>(v.view?1.26:1.1)&&speed>(v.view?.79:.93)&&settings.follow){
      yaw+=delta(yaw,v.yaw)*(1-exp(-(v.view?5.23:6.48)*dt))
      pitch=ease(pitch,[-.226,-.153,-.09][v.view],v.view?2.63:2.35,dt)
    }
    if(speed>4&&(wet>.26||offRoad||v.motor.squeal>.183)){
      const r=dir(v.yaw+Math.PI/2),f=dir(v.yaw)
      for(const side of [-1,1]){
        const a=p.clone().addScaledVector(f,-s.rearZ).addScaledVector(r,side*s.track*.5)
        a.y+=.091
        const water=wet>.269
        const dust=f.clone().multiplyScalar(-speed*.159).addScaledVector(r,side*(water?1.194:.658))
        dust.y=water?.498:.696
        ctx.stage.plume(a,dust,water?0xbbc5c9:offRoad?0xe4c397:0xabb5b8,
           water?.229+.28*wet:.415,water?.37:.518,0,water?min(.153,speed*.004):offRoad?.106:.124)
      }
    }
    ctx.avatar.pose({position:p,yaw,pitch,face:v.yaw,velocity:{x:0,y:0,z:0}})
    const distance=Math.hypot(p.x-fromX,p.z-fromZ)
    v.mileage+=distance
    chassis(terrain,v,dt,true,{
      t:time,pedal:brake,wheelTravel:distance*rollSign,
      driver:{dashboard:control.dashboard,position:p,yaw:v.yaw,motor:v.motor},
      rain:Number.isFinite(terrain.soffit(p.x,p.z,p.y))?0:weather().rain,sound:ctx.sound
    })
    return distance
 }
 chassis(terrain,v,dt,false,{t:time,wheelTravel:Math.hypot(p.x-fromX,p.z-fromZ)*rollSign})
 return 0
}
