import {t as msg} from './messages.js'
import * as T from 'three'
import {V,dir,delta,clamp,ease} from '../../src/engine/math.js'
import {chaseClearance} from './roadside.js'

const {abs,min,max}=Math
const rightViews=[msg('chaseView'),msg('driverView'),msg('hoodView')]
const leftViews=[msg('chaseView'),msg('leftDriverView'),msg('hoodView')]
export const viewNames=spec=>spec.eye[0]<0?leftViews:rightViews

export function chaseCamera(ctx,cover){
  const eye=V(),rotation=new T.Quaternion(),pan=new T.Euler(0,0,0,'YXZ')
  let boom=7.35
  return (camera,dt,v)=>{
    const s=v.spec,u=v.model.userData,{yaw,pitch}=ctx.player
    const cab=v.view===1&&!v.rear
    u.interior(cab)
    ctx.avatar.pose({visible:!v.rear&&v.view!==2,headVisible:!v.view&&!v.rear})
    if(v.rear||v.view){
      if(v.rear)eye.set(0,s.tailY+.104,s.length*.5+.083)
      else if(cab)eye.fromArray(s.eye)
      else eye.set(0,max(s.headY+.32,s.eye[1]-.102),s.headZ*.716)
      u.frame.localToWorld(eye)
      camera.position.copy(eye)
      u.frame.getWorldQuaternion(camera.quaternion)
      pan.set(v.rear?-.318:clamp(pitch,-.973,.773),v.rear?Math.PI:-clamp(delta(v.yaw,yaw),-1.73,1.73),0)
      camera.quaternion.multiply(rotation.setFromEuler(pan))
      camera.fov=v.rear?67:(cab?74:65)+min(6,abs(v.speed)*.166)
      camera.near=v.rear?.058:cab?.042:.083
    }else{
      const p=v.p,deck=cover(p),base=v.model.position.clone().add(V(0,1.68,0))
      const reach=7.35-1.408*deck
      const limit=Math.asin(clamp((base.y+.61)/reach,0,1))
      const raw=clamp(pitch,-1.39,1.3),lift=max(0,raw-limit+.09)
      let tilt=raw-lift+.09*Math.tanh(lift/.09)
      if(deck>0&&tilt<-.054)tilt+=deck*(-.064-tilt)*.877
      const look=dir(yaw,tilt),offset=look.clone().multiplyScalar(-reach)
      offset.y+=.86-.616*deck
      const len=offset.length()
      offset.normalize()
      let allowed=ctx.physics.clearance(base,offset,len)
      for(let u=.46;u<allowed+.21;u+=.21){
        const at=min(u,allowed)
        const x=base.x+offset.x*at,z=base.z+offset.z*at,y=base.y+offset.y*at
        if(y-ctx.terrain.land(x,z)<.383){allowed=max(.15,at-.34);break}
      }
      const {hard,desired}=chaseClearance(ctx,base,offset,allowed,v)
      boom=dt?min(hard,ease(boom,desired,desired<boom?16:8,dt)):min(hard,desired)
      camera.position.copy(base).addScaledVector(offset,boom)
      camera.position.y=max(ctx.terrain.land(camera.position.x,camera.position.z)+.37,camera.position.y)
      camera.lookAt(camera.position.clone().add(look))
      const fov=63+min(11,abs(v.speed)*.31)
      camera.fov=dt?ease(camera.fov,fov,15,dt):fov
      camera.near=clamp((boom-.86)*.36,.05,1.78-1.549*deck)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }
}
