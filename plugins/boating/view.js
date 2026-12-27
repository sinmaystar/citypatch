import {V,dir,clamp,ease} from '../../src/engine/math.js'

export function chase(ctx){
  let span=0
  return (camera,dt,p)=>{
    const {yaw,pitch}=ctx.player
    const base=p.clone().add(V(0,1.68,0))
    const reach=7.35,lift=.86
    const limit=Math.asin(clamp((base.y+lift-ctx.water.level(p.x,p.z)-.25)/reach,0,1))
    const margin=Math.max(0,pitch-limit+.09)
    const look=dir(yaw,pitch-margin+.09*Math.tanh(margin/.09))
    const offset=look.clone().multiplyScalar(-reach)
    offset.y+=lift
    const distance=offset.length()
    offset.divideScalar(distance)
    const clearance=ctx.physics.clearance(base,offset,distance)
    span=span?ease(span,clearance,clearance<span?26:9,dt):clearance
    camera.position.copy(base).addScaledVector(offset,Math.min(span,clearance+.16))
    camera.lookAt(camera.position.clone().add(look))
    return true
  }
}
