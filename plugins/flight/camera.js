import * as T from 'three'
import {dir} from '../../src/engine/math.js'

const {smoothstep:S,clamp}=T.MathUtils
const {sin,max,PI}=Math
const aim=new T.Vector3(),end=new T.Vector3(),offset=new T.Vector3()

function impactView(wing,c,dt,look){
 const view=wing.battle.bombs.view
 if(!view&&!wing.dropView)return
 const frame=wing.dropView??={eye:new T.Vector3(),focus:new T.Vector3(),blend:0}
 const step=wing.ctx.reducedMotion?1:dt/.34
 frame.blend=clamp(frame.blend+(view?step:-step),0,1)
 if(!frame.blend){wing.dropView=null;return}
 if(view){
  const {eye,focus}=frame
  frame.landed=view.landed
  focus.copy(view.point)
  if(view.landed)focus.y+=Math.min(1.5,view.sinceImpact*4)
  eye.copy(focus).addScaledVector(dir(view.yaw-.29),-17)
  eye.y+=19
  // Lift the boom above cover before it can clip into a neighbouring roof.
  const roof=wing.ctx.terrain.ground(eye.x,eye.z,eye.y+18)
  eye.y=max(eye.y,roof+2)
  const ray=offset.subVectors(eye,focus)
  const length=ray.length()
  const clear=wing.ctx.physics.trace(focus,ray.normalize(),length)
  if(clear>3&&clear<length)eye.copy(focus).addScaledVector(ray,clear-.79)
 }
 const k=S(frame.blend,0,1)
 c.position.lerp(frame.eye,k)
 look.lerp(frame.focus,k)
}

export function pilotView(wing,v,c,dt,instant,pos,d,look){
 const {ctx,nose}=wing
 const requested=nose?1:0
 const reset=instant||wing.viewOwner!==v||wing.transfer||wing.switching
 wing.viewOwner=v
 const span=reset?requested:clamp((wing.eyeTravel||0)+(nose?dt:-dt)/.274,0,1)
 wing.eyeTravel=span
 const u=S(span,0,1)
 const follow=!reset&&!u&&wing.battle.armed&&v.mode==='fly'
 if(!follow)wing.dropView=null
 const fwd=dir(v.yaw,v.tilt)
 end.copy(pos).addScaledVector(fwd,6.25)
 if(u===1){
  c.position.copy(end)
  look.copy(end).add(fwd)
  return u
 }
 const parked=v.mode==='park',pitch=v.tilt*.68
 offset.copy(pos).addScaledVector(dir(v.yaw+wing.boom,pitch-wing.heave),-d)
 offset.y=max(offset.y+d*(parked?.27:.291+wing.overlook*.33),ctx.terrain.ground(offset.x,offset.z,ctx.config.ceiling??200)+2.1,3)
 aim.copy(pos).addScaledVector(dir(v.yaw,pitch),parked?5:25)
 aim.y+=parked?.21:-.21-1.85*max(0,v.tilt)-wing.overlook*5
 if(!u){
  c.position.copy(offset)
  look.copy(aim)
  if(follow)impactView(wing,c,dt,look)
  return u
 }
 const arc=sin(PI*u)
 c.position.lerpVectors(offset,end,u);c.position.y+=1.747*arc
 aim.sub(offset).normalize()
 look.lerpVectors(aim,fwd,u).multiplyScalar(8).add(c.position)
 look.y-=1.148*arc
 return u
}
