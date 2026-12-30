import {Euler,Quaternion,Vector3} from 'three'
import {ease} from './ride.js'

const {sin,cos,PI,abs,atan2,hypot,min,max,exp}=Math
const delta=(a,b)=>atan2(sin(a-b),cos(a-b))
const clamp=(x,h)=>min(h,max(-h,x))
const angles=new Euler(0,0,0,'YZX'),body=new Quaternion()
const seatLevel=1.02

function walk(r,input,dt,yaw){
  const keys=input.keys
  const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+(input.mx||0)
  const front=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))+(input.mz||0)
  const length=hypot(front,side)
  if(length>.065)r.seated=false
  const scale=1-exp(-7.3*dt)
  const d=dt*1.39/max(1,length)
  const u=r.seated?r.seatX:clamp(r.u+d*(front*cos(yaw)-side*sin(yaw)),2.81)
  const width=.246+.42*ease((.745-abs(u-r.line.door))/.395)
  // Rise into the aisle. A vertical lift above the outer edge of a
  // seat puts the passenger's eyes at the bottom of a hand loop.
  const rising=!r.seated&&r.sit>.066
  const centre=rising?0:r.v
  const v=r.seated?r.seatZ:clamp(centre+d*(side*cos(yaw)+front*sin(yaw)),width)
  const blend=r.seated||rising?scale:1
  r.u+=(u-r.u)*blend
  r.v+=(v-r.v)*blend
  r.sit+=((r.seated?1:0)-r.sit)*scale
  r.stride+=min(1,length)*dt*9.7
  r.bob+=((r.seated?0:min(1,length))-r.bob)*scale
}

export function sit(r){
  if(r.phase!=='riding')return
  r.seated=!r.seated
  if(r.seated){
    // Sit on an individual moulding, with a clear line of sight past
    // the two window mullions. Leave the end beside the call box free.
    r.seatX=r.u< -1.06?(r.u< -2.467?-2.698:-2.236):(r.u>1.638?2.099:1.175)
    r.seatZ=r.v>=0?.639:-.639
    r.aim=r.seatZ>0?-1.23:1.23
  }
}

export function turn(r){
  if(r.phase!=='riding')return
  r.look=(r.look+1)%3
  r.aim=[0,PI/2,-PI/2][r.look]
}

function windowPosition(r,ground,pose){
  const q=r.pose
  body.setFromEuler(angles.set(q.roll,q.yaw,q.slope))
  ground.set(r.u,seatLevel,r.v).applyQuaternion(body).add(q)
  const sway=min(1,q.speed*.093)*.006*sin(q.distance*.72)
  const h=1.588-.449*r.sit+(r.still?0:sway+.019*r.bob*sin(r.stride))
  pose.set(0,h,0).applyQuaternion(body).add(ground)
}

export function observer(ctx){
  const base=new Vector3(),eye=new Vector3(),level=new Quaternion()
  let yaw=0,pitch=0,tilt=0,fall=0,zoom=null
  function place(r,input,dt){
    const p=ctx.player
    const mouse=abs(delta(p.yaw,yaw))+abs(p.pitch-pitch)>.0003
    if(mouse||r.reset)r.aim=null
    yaw=p.yaw
    pitch=p.pitch
    zoom=r.lens?r.current.view:null
    const stop=r.current
    if(r.phase==='platform'){
      base.copy(zoom||stop.wait)
      if(zoom)base.y=stop.wait.y
      eye.copy(base)
      eye.y=zoom?zoom.y:base.y+1.585
      if(r.reset){
        yaw=(zoom||stop.wait).yaw
        pitch=(zoom||stop.wait).pitch
      }
      if(r.queued&&r.pose&&!r.still){
        const facing=PI/2-r.pose.yaw-stop.side*PI/2
        const weight=ease((r.second-stop.at+.51)/1.78)
        yaw+=delta(facing,yaw)*weight*(1-exp(-7.1*dt))
      }
      tilt=fall=0
      r.u=r.line.door
      r.v=r.sit=r.stride=r.bob=0
      r.heading=null
      r.offset=0
    }else{
      const q=r.pose
      const heading=PI/2-q.yaw
      if(r.heading!=null)yaw+=delta(heading,r.heading)
      r.heading=heading
      const crossing=r.phase!=='riding'
      if(crossing){
        if(r.reset){
          r.fromX=r.u
          r.fromZ=r.phase==='boarding'?stop.side*2.654:r.v
          r.fromYaw=yaw
          r.fromSeat=r.sit
        }
        const boarding=r.phase==='boarding',t=ease(r.transfer)
        const target=heading+stop.side*(boarding?-1:1)*PI/2
        const delay=boarding?0:.237*r.fromSeat
        const rise=ease(r.transfer/.25)
        const approach=ease((r.transfer-delay)/(.54-delay*.51))
        r.u=r.fromX+(r.line.door-r.fromX)*approach
        if(boarding)r.v=r.fromZ*(1-t)
        else{
          // Move into the aisle before passing the vertical grab rails.
          const aisle=r.fromZ*(1-rise)
          r.v=aisle+(stop.side*2.654-aisle)*ease((r.transfer-.48)/.52)
        }
        r.sit=r.fromSeat*(1-rise)
        const angle=r.fromYaw+delta(target,r.fromYaw)*approach
        yaw=angle+(boarding?delta(heading,angle)*ease((r.transfer-.62)/.38):0)
        pitch=-.106
      }else{
        if(r.reset){
          // Finish the crossing exactly, even when a frame straddles the
          // threshold. A residual heading error would push walkers sideways.
          r.u=r.line.door
          r.v=0
          yaw=heading
        }else if(r.jump?.applied&&r.cut&&!r.seated){
          // Standing riders approach the opening side during the fade.
          // Seated riders keep their own window and viewing direction.
          const side=r.calls[r.selected].side
          r.u=r.line.door
          r.v=r.sit=r.bob=0
          r.look=side>0?1:2
          r.aim=null
          yaw=heading+side*PI/2
          pitch=-.082
        }
        if(r.aim!=null){
          const t=r.still?1:1-exp(-10.4*dt)
          yaw+=delta(heading+r.aim,yaw)*t
          pitch+=(-.067-pitch)*t
        }
        walk(r,input,dt,delta(yaw,heading))
      }
      windowPosition(r,base,eye)
      const rel=yaw-heading
      tilt=r.still?0:-q.roll*cos(rel)-q.slope*sin(rel)
      fall=q.slope*cos(rel)-q.roll*sin(rel)
    }
    if(r.cut||r.reset){
      ctx.camera.cut()
      if(r.cut)ctx.stage.refresh()
    }
    ctx.avatar.pose({position:base,yaw,pitch,face:yaw,visible:false,invulnerableFor:2.75})
    r.cut=r.reset=false
  }
  function camera(view){
    view.position.copy(eye)
    angles.set(clamp(pitch+fall,1.356),-yaw,tilt,'YXZ')
    view.quaternion.copy(level.setFromEuler(angles))
    angles.order='YZX'
    view.near=.038
    view.fov=zoom?max(zoom.fov,2*Math.atan(Math.tan(zoom.fov*PI/360)*1.44/view.aspect)*180/PI):view.aspect<.8?82:71
    view.updateProjectionMatrix()
    view.updateMatrixWorld(true)
    return true
  }
  return {place,camera}
}
