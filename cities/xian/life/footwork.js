import {MathUtils} from 'three'
import {gait,gaitFoot,footprint,groundPatch,rollSole} from '../../../src/models/actors/rig-gait.js'

const {abs,cos,sin,sqrt,min,max,PI}=Math
const {clamp,smoothstep}=MathUtils
const sole=.089,heel=.065,toe=-.187
const closing=.2

// Stop before the speed-based gait releases its planted patch. The foot
// in the air lands first, then the other takes a short closing step.
function stop(state){
  const {step,feet}=state
  const [a,b]=feet
  const first=a.lift===b.lift?(a.z>b.z?a:b):(a.lift>b.lift?a:b)
  state.stop=0
  state.stopPulse=step.pulse
  state.stopRun=step.run
  state.stopAmplitude=step.amplitude
  for(const f of feet){
    f.delay=f===first?0:closing
    f.restX=f.wx
    f.restZ=f.wz
    f.restYaw=f.wy
    f.restLift=f.swingLift
    f.restRoll=f.roll
    f.previous=f.dx=undefined
  }
}

export function cadence(state,person,elapsed,speed){
  const {step,feet,width,phase}=state
  const previous=state.speed
  state.speed=speed
  if(speed<.38*width&&speed<previous&&state.stop==null&&step.pulse>.02)stop(state)
  if(state.stop!=null){
    state.stop+=elapsed*(1+speed/width)
    if(state.stop<2*closing){
      const amount=1-smoothstep(state.stop,0,closing)
      step.pulse=state.stopPulse*amount
      step.run=state.stopRun*amount
      step.amplitude=state.stopAmplitude*amount
      return phase
    }
  }
  const rise=(step.pulse??0)+elapsed*5
  gait(step,speed,0,width,true)
  if(step.pulse>rise){
    const start=rise/step.pulse
    step.pulse=rise
    step.run*=start
    step.amplitude*=start
    step.span*=start
  }
  const cycle=person.phase??0
  if(state.stop!=null||previous===0&&speed>0){
    // Restart with the trailing foot midway through its swing, so
    // the loaded leg can release before full extension.
    state.offset=(feet[0].z>feet[1].z?.5:0)+.348-cycle
    for(const f of feet)f.locked=true
    state.stop=undefined
  }else if(state.child&&phase!=null&&previous>0){
    // Shorter legs turn over faster when matching an adult's pace.
    return (phase+step.hz*elapsed)%1
  }
  return (cycle+(state.offset??0)+1)%1
}

function closeStance(f,state,person,stagger){
  const {stop,width}=state
  const {x,z,yaw}=person
  const u=clamp((stop-f.delay)/closing,0,1),v=smoothstep(u,0,1)
  const a=clamp(f.restYaw+yaw,-.34,.34)
  const c=cos(yaw),s=sin(yaw)
  const X=((f.restX-x)*c+(f.restZ-z)*s)/width
  const Z=(-(f.restX-x)*s+(f.restZ-z)*c)/width
  const dx=.092*f.side-X,dz=f.side*stagger-Z
  const weight=smoothstep(dx*dx+dz*dz,0,.07**2)
  f.lift=f.restLift*(1-smoothstep(stop,0,closing))+.031*weight*sin(PI*u)**2
  f.roll=f.restRoll*(1-v)
  f.flying=0
  footprint(f,X+dx*v,Z+dz*v,a*(1-v)-.115*f.side*v,x,z,-yaw,width,width,false)
}

// Turn in short alternating steps. The foot in motion aims half a
// step ahead of the hips so its partner can catch up on the next beat.
function pivot(state,yaw,dt){
  const {feet}=state
  const turn=yaw-(state.heading??yaw)
  state.heading=yaw
  if(state.turnFoot&&state.speed>0&&state.stop==null&&state.step.pulse<.16){
    const fading=max(0,1-23*dt)
    for(const f of feet){f.rise*=fading;f.spin*=fading}
    return true
  }
  if(state.speed>0||state.stop!=null||dt>.2){
    state.turnFoot=undefined
    return false
  }
  if(!state.turnFoot){
    if(abs(turn)<.45*dt||!dt)return false
    for(const f of feet)f.heading=yaw-turn
    state.turnFoot=turn>0?1:-1
    state.transfer=0
  }
  const duration=.16
  state.transfer+=dt/duration
  const u=min(1,state.transfer)
  const lead=clamp(duration*.5*turn/max(.001,dt),-.31,.31)
  for(const f of feet){
    const moving=state.turnFoot===f.side
    const travel=moving?smoothstep(u,0,1):0
    f.spin=clamp((yaw-f.heading)*(1-travel)-lead*travel,-.44,.44)
    f.rise=moving?.028*sin(u*PI)**2:0
    if(moving&&u===1)f.heading=yaw+lead
  }
  if(u===1){
    state.transfer=0
    state.turnFoot=feet.every(f=>abs(f.heading-yaw)<.075)?undefined:-state.turnFoot
  }
  return true
}

function turnFoot(f,width,person,stagger){
  const c=cos(f.spin),s=sin(f.spin)
  const x=max(.088,.096*c+stagger*s)
  f.lift=f.rise
  f.roll=f.flying=0
  footprint(f,x*f.side,(stagger*c-.096*s)*f.side,f.spin-.115*f.side,
    person.x,person.z,-person.yaw,width,width,false)
}

// The route can shift sideways at 1.42 m/s around another person.
// Carry the next footfall outward without changing the collision path.
function sidestep(state,person,elapsed){
  const {x,z,yaw}=person
  const dx=x-(state.trackX??x),dz=z-(state.trackZ??z)
  state.trackX=x
  state.trackZ=z
  if(person.carried&&state.stop!=null){
    for(const f of state.feet){f.restX+=dx;f.restZ+=dz}
  }
  const side=elapsed>0&&elapsed<.2?(dx*cos(yaw)+dz*sin(yaw))/(1.42*elapsed):0
  const previous=state.side??0
  return state.side=previous+min(1,elapsed*11)*(clamp(side,-1,1)-previous)
}

// A rapid change of direction can pull a planted shoe across its
// partner. Limit the heel and toe together, including the shadow patch.
function support(f,shift,width,heading){
  const angle=clamp(f.yaw,-.34,.34)
  const s=sin(angle)*f.side
  const lo=.054-min(toe*s,heel*s)
  const hi=.216+.081*abs(shift)
  const x=f.side*clamp(f.x*f.side,lo,hi)
  if(angle===f.yaw&&x===f.x)return
  const dx=(x-f.x)*width
  f.wx+=cos(heading)*dx
  f.wz+=sin(heading)*dx
  f.x=x
  f.yaw=angle
  f.wy=angle-heading
  if(f.stance){
    f.plantedX=f.wx
    f.plantedZ=f.wz
    f.plantedY=f.wy
  }
}

// Project the rolled heel and toe onto the ground. On a riser they
// can be on different levels, with the heel already clear of the lip.
function stepEdge(f,person,state,dt){
  const {width,height,step,speed}=state
  const pivot=f.roll<0?toe:heel,c=cos(f.roll)
  const back=(pivot+(heel-pivot)*c)*width,front=(pivot+(toe-pivot)*c)*width
  groundPatch(f,back,front,person.y,person.floorAt)
  if(!f.grade&&(abs(f.height)>.047||f.level!=null&&abs(person.y-f.level)>.047)){
    const sx=sin(f.wy),sz=cos(f.wy)
    const rear=person.floorAt(f.wx+sx*back,f.wz+sz*back)-person.y
    const fore=person.floorAt(f.wx+sx*front,f.wz+sz*front)-person.y
    if(abs(rear)<.245&&abs(fore)<.245){
      const rise=(heel-toe)*sin(f.roll)*height
      f.height=max(rear+min(0,rise),fore-max(0,rise))
    }
  }
  // During the swing, probe the next landing for a higher tread.
  // Lower onto a drop gradually even if the route changed level at once.
  const support=person.y+f.height
  let target=support
  if(f.flying>.021&&step.hz>.1){
    const time=(1-f.flying)*(1-f.duration)/step.hz
    const landing=min(.55*width,max(0,speed*time+width*(.91*step.span+f.z)))
    const z=toe*width-landing
    const y=person.floorAt(f.wx+z*sin(f.wy),f.wz+z*cos(f.wy))
    const difference=y-support-z*f.grade
    if(difference>.055&&difference<.281&&abs(y-person.y)<.245)target=support+difference
  }
  const last=f.level??support
  const fall=.94+max(0,last-support-.078)*9
  const next=clamp(target,last-fall*dt,last+1.7*dt)
  f.level=next-support>.38?support:max(support,next)
  f.lift+=(f.level-support)/height
}

export function walkingFeet(person,state,sway,waist,twist,elapsed){
  const {height,width,step,phase}=state
  let limit=Infinity
  const stagger=.027+.035*cos(state.rhythm)
  const turning=pivot(state,person.yaw,elapsed)
  const shift=sidestep(state,person,elapsed)*step.pulse
  for(const foot of state.feet){
    const side=foot.side
    if(state.stop!=null)closeStance(foot,state,person,stagger)
    else if(turning)turnFoot(foot,width,person,stagger)
    else{
      gaitFoot(foot,step,phase)
      // Keep the toe pivot until the tread clears the ground. On a
      // rapid slowdown the stride can shorten even during toe-off.
      if(foot.locked&&foot.lastLift<=.002&&foot.flying>0&&foot.flying<.27)foot.stance=true
      const wide=clamp(.103*abs(shift)+.382*side*shift*foot.reach,0,.218)
      footprint(foot,side*(.092-.024*step.pulse+wide),-foot.reach+side*stagger*(1-step.pulse),
        -side*(.115-.065*step.pulse)-.243*shift,person.x,person.z,-person.yaw,width,width,step.pulse>.24)
    }
    // Keep the toe from sweeping back through the riser at push-off.
    if(person.floorAt&&foot.flying>0&&foot.flying<.38&&foot.plantedX!=null){
      const c=cos(foot.wy),s=sin(foot.wy)
      const drag=(foot.wx-foot.plantedX)*s+(foot.wz-foot.plantedZ)*c
      if(drag>0&&drag<.118){
        foot.wx-=s*drag
        foot.wz-=c*drag
        foot.x-=sin(foot.yaw)*drag/width
        foot.z-=cos(foot.yaw)*drag/width
      }
    }
    if(turning||foot.locked||state.stop!=null)support(foot,shift,width,person.yaw)
    foot.swingLift=foot.lift
    if(person.floorAt)stepEdge(foot,person,state,elapsed)
    else{foot.height=foot.grade=0;foot.level=undefined}
    foot.grade*=width/height
    foot.height/=height
    rollSole(foot,sole,heel,toe)
    foot.hipX=sway+side*.084*cos(twist)
    foot.hipZ=-side*.084*sin(twist)
    const d2=(foot.hipX-foot.x)**2+(foot.hipZ-foot.z)**2
    limit=min(limit,foot.y+sqrt(max(.05,.835**2-d2)))
  }
  if(person.floorAt&&state.waistY!=null){
    const centre=(state.waistY-person.y)/height
    if(abs(centre-waist)<.29)waist=clamp(waist,centre-1.17*elapsed,centre+1.17*elapsed)
  }
  // Soften the transition to full leg extension as the heel takes weight.
  const radius=.009+.011*step.pulse
  waist=min(waist,limit)-max(0,radius-abs(waist-limit))**2/(4*radius)
  state.waistY=person.y+height*waist
  return waist
}
