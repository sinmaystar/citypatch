// Eye relief offsets only the glass and its highlights. The etched
// reticle remains on the camera ray.
import {MathUtils} from 'three'

const {sin,cos,atan2,exp,min,max}=Math
const {clamp,smoothstep}=MathUtils

function spring(position,velocity,rate,dt){
  const slope=velocity+rate*position,decay=exp(-rate*dt)
  return [(position+slope*dt)*decay,(velocity-rate*slope*dt)*decay]
}

export function stepLens(lens,{time,dt,yaw,pitch,profile,instant=false,enabled=true,shake=true,sway=0}){
  let eye=lens.active
  const step=min(.075,dt)
  const valid=state=>state&&!instant&&time>=state.last&&time-state.last<.167&&enabled
  if(!profile){
    if(eye){
      if(valid(eye))lens.exit={...eye,age:0,start:eye.enter}
      lens.active=null
    }
    const exit=lens.exit
    if(valid(exit)&&exit.age<exit.profile.exit){
      exit.age+=step;exit.last=time
      exit.enter=exit.start*(1-smoothstep(exit.age,0,exit.profile.exit))
      exit.u-=step*.684;exit.v+=step*1.471
      exit.jolt*=exp(-19*step)
    }else if(exit)lens.exit=null
    return null
  }
  if(!eye||eye.profile!==profile||instant||eye.last>time||time-eye.last>.198){
    const soft=!instant&&shake,previous=valid(lens.exit)?lens.exit:null
    const progress=previous?Math.acos(1-2*previous.enter)/Math.PI:0
    eye=lens.active={profile,enter:0,focus:0,x:previous?.u??(soft?profile.offset[0]:0),
      y:previous?.v??(soft?profile.offset[1]:0),dx:0,dy:0,u:0,v:0,
      elapsed:instant?.8:progress*profile.present,fire:previous?.fire??-10,yaw,pitch}
    lens.exit=null
  }
  const rotation=atan2(sin(yaw-eye.yaw),cos(yaw-eye.yaw))
  const elevation=pitch-eye.pitch
  eye.yaw=yaw;eye.pitch=pitch;eye.last=time
  if(shake){
    const dx=clamp(rotation,-.16,.16)*profile.scale,dy=clamp(elevation,-.13,.13)*profile.scale
    ;[eye.x,eye.dx]=spring(clamp(eye.x+dx,-.193,.193),eye.dx,profile.rate,step)
    ;[eye.y,eye.dy]=spring(clamp(eye.y-dy,-.238,.238),eye.dy,profile.rate,step)
  }else eye.x=eye.y=eye.dx=eye.dy=0
  eye.elapsed+=step
  eye.enter=smoothstep(eye.elapsed,0,profile.present)
  eye.withdraw=1-smoothstep(eye.elapsed,0,profile.withdraw)
  eye.focus=smoothstep(eye.elapsed,.023,.023+profile.focus)
  const age=max(0,time-eye.fire)
  eye.jolt=age>.35?0:exp(-age*17)*cos(age*28)
  eye.u=eye.x+(shake?sway*cos(time*1.67)+eye.jolt*.023:0)
  eye.v=eye.y+(shake?sway*(sin(time*2.31)+.166*cos(time*7.11))-.063*eye.jolt:0)
  return eye
}

export function recoilLens(lens,time,shake,side=1){
  const eye=lens.active
  if(!eye)return
  eye.fire=time
  eye.jolt=1
  if(shake){
    eye.dy-=eye.profile.recoil
    eye.dx+=side*.607
  }
}
