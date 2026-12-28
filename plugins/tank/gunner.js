import {Quaternion} from 'three'
import {V,clamp} from '../../src/engine/math.js'

export const reloadTime=1.416
const xyz=({x,y,z})=>({x,y,z})

export function sight(ctx,ride,camera){
  const {model}=ride,{turret,pivot}=model.userData
  const origin=camera.position
  const ray=camera.getWorldDirection(V())
  const range=ctx.events.query('combat.range',{origin:xyz(origin),direction:xyz(ray),range:640})
  const point=origin.clone().addScaledVector(ray,Math.max(8,Math.min(210,range)))
  point.sub(turret.getWorldPosition(V())).applyQuaternion(model.getWorldQuaternion(new Quaternion()).invert())
  turret.rotation.y=Math.atan2(-point.x,-point.z)
  pivot.rotation.x=clamp(Math.atan2(point.y,Math.max(1,Math.hypot(point.x,point.z)-1.057)),-.29,.51)
  return range
}

export function shell(ctx,ride){
  const {model}=ride,{muzzle,pivot}=model.userData
  const origin=muzzle.getWorldPosition(V())
  const direction=V(0,0,-1).applyQuaternion(muzzle.getWorldQuaternion(new Quaternion()))
  // Close cover can intersect the model's barrel. Launch on the near side
  // of that surface so the simulation can register the obstruction.
  const root=pivot.getWorldPosition(V()),length=root.distanceTo(origin)
  const clear=ctx.physics.trace(root,direction,length)
  const stop=ctx.physics.damage?.trace(root,direction,clear)?.distance??clear
  if(stop<length)origin.copy(root).addScaledVector(direction,Math.max(0,stop-.065))
  const tracks=[-1,1].map(side=>{
    const base=model.localToWorld(V(1.493*side,.177,-1.482))
    const velocity=model.localToWorld(V(2.89*side,.389,-1.953)).sub(base)
    return {position:xyz(base),velocity:xyz(velocity)}
  })
  return ctx.events.query('combat.shell',{origin:xyz(origin),direction:xyz(direction),tracks,position:xyz(ride.p)})
}
