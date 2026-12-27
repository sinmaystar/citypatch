const {sin,cos,atan2,abs,min,max,exp,PI}=Math
const wrap=angle=>atan2(sin(angle),cos(angle))
const limit=(value,lo,hi)=>min(hi,max(lo,value))
const lift=(point,height)=>({x:point.x,y:point.y+height,z:point.z})
const standEye=(point,fov)=>({...lift(point,1.65),fov})
const mix=(from,to,f)=>from+(to-from)*f
const lookKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']

export function create(ctx){
  const {t}=ctx
  const {seats}=ctx.layers['seated-views']
  let guest

  function moveEye(to,duration){
    if(ctx.reducedMotion){
      guest.eye=to
      guest.motion=null
    }else guest.motion={from:guest.eye,to,duration,elapsed:0}
  }

  function enter(seat){
    const player=ctx.player
    const {x,y,z}=seat.position
    const walkFov=ctx.camera.view.fov
    guest={seat,walkFov,eye:standEye(player,walkFov),view:seat.initialView??0,aim:true}
    moveEye({x:x+.116*sin(seat.yaw),y:y+seat.height+.786,z:z-.116*cos(seat.yaw),fov:67.21},.54)
    ctx.avatar.settle()
    ctx.avatar.pose({position:seat.position,visible:false,shake:0,face:seat.yaw})
    ctx.notify(t(ctx.touch?'seatedTouch':'seatedKeyboard'))
  }

  function stand(){
    if(guest.rising)return
    guest.rising=true
    moveEye(standEye(guest.seat.stand,guest.walkFov),.43)
    if(!guest.motion)ctx.focus.end()
  }

  function exit(){
    if(!guest)return
    ctx.avatar.pose({position:guest.seat.stand,face:ctx.player.yaw})
    ctx.notify('')
    guest=null
  }

  function near(){
    if(guest)return {text:t('standFromBench'),fn:stand}
    if(!ctx.available)return
    const {x,y,z,airborne,swimming}=ctx.player
    if(airborne||swimming)return
    let best=Infinity,seat
    for(const candidate of seats){
      const {stand,position,reach=1.15}=candidate
      if(abs(y-stand.y)>.67)continue
      const front=(x-position.x)*(stand.x-position.x)+(z-position.z)*(stand.z-position.z)
      if(front<0)continue
      const distance=(stand.x-x)**2+(stand.z-z)**2
      if(distance<best&&distance<=reach**2){best=distance;seat=candidate}
    }
    if(seat)return {text:t('sit'),fn:()=>ctx.focus.start(seat)}
  }

  function update(dt,input){
    const v=guest
    if(v.motion){
      const {from,to,duration}=v.motion
      const u=min(1,(v.motion.elapsed+=dt)/duration)
      const f=u*u*(3-2*u)
      v.eye={
        x:mix(from.x,to.x,f),y:mix(from.y,to.y,f),z:mix(from.z,to.z,f),fov:mix(from.fov,to.fov,f)
      }
      if(u===1)v.motion=null
    }
    if(v.rising&&!v.motion){ctx.focus.end();return}
    const {seat}=v
    if(!v.rising&&input.taps.has('Space')){
      v.view=(v.view+1)%seat.views.length
      v.aim=true
    }
    if(input.dx||input.dy||lookKeys.some(code=>input.keys.has(code)||input.taps.has(code)))v.aim=false
    const {yaw,pitch}=ctx.player
    let gaze=wrap(yaw-seat.yaw),elevation=pitch
    if(v.aim&&!v.rising){
      const target=seat.views[v.view]
      const step=ctx.reducedMotion?1:1-exp(-5.85*dt)
      const turn=ctx.reducedMotion?Infinity:3.2*dt
      const tilt=ctx.reducedMotion?Infinity:1.7*dt
      gaze+=limit(wrap(target.yaw-gaze)*step,-turn,turn)
      elevation+=limit((target.pitch-pitch)*step,-tilt,tilt)
    }
    const headTurn=v.motion&&!v.rising?PI:1.788
    ctx.avatar.pose({yaw:seat.yaw+limit(gaze,-headTurn,headTurn),pitch:limit(elevation,-.728,1.12)})
  }

  function eye(camera){
    const {x,y,z,fov}=guest.eye
    camera.position.set(x,y,z)
    camera.rotation.set(ctx.player.pitch,-ctx.player.yaw,0,'YXZ')
    camera.fov=fov
    camera.near=.041
    return true
  }

  return {
    steer:false,keys:t('keys'),buttons:{KeyE:t('stand'),Space:t('view')},
    near,enter,exit,update,eye,
    status:()=>guest.aim?t('viewNumber',{
      number:t.number(guest.view+1),count:t.number(guest.seat.views.length)
    }):t('freeLook'),
    get state(){return {seated:!!guest,view:guest?.view}}
  }
}
