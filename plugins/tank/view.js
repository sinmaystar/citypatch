import {MathUtils} from 'three'
import {V,clamp,delta,dir,ease} from '../../src/engine/math.js'
import {stepLens,recoilLens} from '../../src/models/lens.js'

const {sin,cos,atan2,hypot,abs,min,max,PI}=Math
const {smoothstep,lerp}=MathUtils

function clampFloor(ctx,p){
  if(ctx.terrain.underpass(p.x,p.z,p.y))return
  p.y=max(p.y,ctx.water.level(p.x,p.z)+.19,ctx.terrain.land(p.x,p.z)+.37)
}
export const gunnerLens={present:.223,withdraw:.187,focus:.319,exit:.122,rate:28,scale:.47,offset:[0,.049],recoil:3.74}

export function chase(ctx,ride){
  const lens={},vertical=V(0,1,0)
  const from=ctx.camera.view
  const look=from.getWorldDirection(V())
  const target=from.position.clone().addScaledVector(look,clamp(from.position.distanceTo(ride.p),.24,19))
  const shift=from.position.clone().sub(target)
  let transfer=from.position.distanceToSquared(ride.p)<28**2?{target,shift,age:0}:null
  let boom,recoil=0,shake=0
  const shaking=()=>ctx.settings.shake&&!ctx.reducedMotion

  function eye(camera,dt,zoom){
    const {yaw,pitch}=ctx.player,p=ride.p
    const helmet=stepLens(lens,{time:ctx.time,dt,yaw,pitch,profile:zoom?gunnerLens:null,
      instant:!dt,shake:shaking(),sway:.004+abs(ride.speed)*.00049})
    const lift=helmet?.withdraw??0,withdraw=lens.exit?.enter??0
    const base=p.clone().add(V(0,zoom?3.49-.65*lift:2.84+1.37*withdraw,0))
    const reach=zoom?.211+8.869*lift:9.08
    const cover=ctx.terrain.shelter(p.x,p.z,p.y)
    const limit=Math.asin(clamp((base.y+.61)/reach,0,1))
    const raw=clamp(pitch+recoil,-1.39,1.3),over=max(0,raw-limit+.09)
    let tilt=raw-over+.09*Math.tanh(over/.09)
    if(cover>0&&tilt<-.054)tilt+=cover*(-.064-tilt)*.877
    const direction=dir(yaw,tilt)
    const offset=direction.clone().multiplyScalar(-reach)
    offset.y+=.86-.616*cover
    const length=offset.length()
    offset.normalize()
    let allowed=ctx.physics.clearance(base,offset,length)
    const right=dir(yaw+PI/2)
    for(let d=.46;d<allowed+.21;d+=.21){
      const span=min(d,allowed)
      const x=base.x+offset.x*span,z=base.z+offset.z*span,y=base.y+offset.y*span
      const floor=max(ctx.terrain.land(x,z),ctx.terrain.land(x+right.x*.34,z+right.z*.34),
        ctx.terrain.land(x-right.x*.34,z-right.z*.34))
      if(y-floor<.383){allowed=max(.15,span-.34);break}
    }
    boom=dt?min(allowed,ease(boom??allowed,allowed,allowed<boom?16:8,dt)):allowed
    camera.position.copy(base).addScaledVector(offset,boom)
    if(shaking()&&shake){
      camera.position.x+=shake*sin(ctx.time*41)
      camera.position.y+=shake*cos(ctx.time*37)
    }
    recoil*=Math.exp(-11.8*dt);shake=max(0,shake-dt*.72)
    clampFloor(ctx,camera.position)
    camera.up.copy(vertical)
    camera.lookAt(camera.position.clone().add(direction))
    const fov=zoom?21:63+min(11,abs(ride.speed)*.31)
    camera.fov=dt?ease(camera.fov,fov,helmet?9.21+9.47*helmet.enter:15,dt):fov
    const slope=Math.tan(camera.fov*PI/360)*cos(tilt)-sin(tilt)
    const water=(camera.position.y-.073)/max(.01,slope)
    camera.near=clamp(min(water,(boom-.86)*.36),.05,1.78-1.549*cover)
    if(!dt||zoom)transfer=null
    if(transfer){
      transfer.age+=dt
      const t=smoothstep(transfer.age,0,.545)
      if(t<1){
        const aimPoint=transfer.target.clone().lerp(camera.position.clone().addScaledVector(direction,max(.36,boom)),t)
        const end=offset.clone().multiplyScalar(max(.36,boom))
        const start=transfer.shift,startAngle=atan2(start.x,start.z)
        const angle=startAngle+delta(startAngle,atan2(end.x,end.z))*t
        const radius=lerp(hypot(start.x,start.z),hypot(end.x,end.z),t)
        const arc=V(radius*sin(angle),lerp(start.y,end.y,t)+.908*sin(PI*t),radius*cos(angle))
        const length=arc.length()
        arc.normalize()
        const safe=ctx.physics.clearance(aimPoint,arc,length)
        camera.position.copy(aimPoint).addScaledVector(arc,safe)
        clampFloor(ctx,camera.position)
        camera.lookAt(aimPoint)
        camera.near=min(camera.near,max(.051,safe*.197))
      }else transfer=null
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }

  return {eye,lens,report(){
    recoil=.042;shake=.178
    recoilLens(lens,ctx.time,shaking())
    ctx.avatar.pose({shake:.178})
  }}
}
