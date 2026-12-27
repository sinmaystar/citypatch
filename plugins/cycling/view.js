import {V,clamp,dir,ease} from '../../src/engine/math.js'

export function chase(ctx){
  let boom
  return (camera,dt,ride)=>{
    const {position:{x,y,z},speed}=ride
    const {yaw,pitch}=ctx.player
    const base=V(x,y+1.46,z)
    const raw=clamp(pitch,-1.26,1.12)
    const lift=Math.max(0,raw-Math.asin(clamp((base.y+.61)/5.9,0,1))+.09)
    const angle=raw-lift+.09*Math.tanh(lift/.09)
    const look=dir(yaw,angle),offset=look.clone().multiplyScalar(-5.9)
    offset.y+=.86
    const reach=offset.length()
    offset.normalize()
    let room=Math.min(reach,ctx.physics.clearance(base,offset,reach))
    const sample=V()
    for(let distance=.46;distance<=room;distance+=.21){
      sample.copy(base).addScaledVector(offset,distance)
      if(sample.y-ctx.terrain.land(sample.x,sample.z)<.35){
        room=Math.max(.15,distance-.34)
        break
      }
    }
    boom=boom==null||!dt?room:Math.min(room,ease(boom,room,10,dt))
    camera.position.copy(base).addScaledVector(offset,boom)
    camera.position.y=Math.max(camera.position.y,ctx.terrain.land(camera.position.x,camera.position.z)+.37)
    camera.lookAt(camera.position.clone().add(look))
    camera.fov=dt?ease(camera.fov,63+Math.min(11,Math.abs(speed)*.31),15,dt):63
    camera.near=clamp((boom-.86)*.36,.05,1.78)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }
}
