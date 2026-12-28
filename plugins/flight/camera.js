import * as T from 'three'
import {dir} from '../../src/engine/math.js'

const {smoothstep:S,clamp}=T.MathUtils
const {sin,max,PI}=Math
const aim=new T.Vector3(),end=new T.Vector3(),offset=new T.Vector3()

export function pilotView(wing,v,c,dt,instant,pos,d,look){
 const {ctx,nose}=wing
 const requested=nose?1:0
 const reset=instant||wing.viewOwner!==v||wing.transfer||wing.switching
 wing.viewOwner=v
 const span=reset?requested:clamp((wing.eyeTravel||0)+(nose?dt:-dt)/.274,0,1)
 wing.eyeTravel=span
 const u=S(span,0,1)
 const fwd=dir(v.yaw,v.tilt)
 end.copy(pos).addScaledVector(fwd,6.25)
 if(u===1){
  c.position.copy(end)
  look.copy(end).add(fwd)
  return u
 }
 const parked=v.mode==='park',pitch=v.tilt*.68
 offset.copy(pos).addScaledVector(dir(v.yaw+wing.boom,pitch-wing.heave),-d)
 offset.y=max(offset.y+d*(parked?.27:.291+wing.overlook*.33),ctx.terrain.ground(offset.x,offset.z,200)+2.1,3)
 aim.copy(pos).addScaledVector(dir(v.yaw,pitch),parked?5:25)
 aim.y+=parked?.21:-.21-1.85*max(0,v.tilt)-wing.overlook*5
 if(!u){
  c.position.copy(offset)
  look.copy(aim)
  return u
 }
 const arc=sin(PI*u)
 c.position.lerpVectors(offset,end,u);c.position.y+=1.747*arc
 aim.sub(offset).normalize()
 look.lerpVectors(aim,fwd,u).multiplyScalar(8).add(c.position)
 look.y-=1.148*arc
 return u
}
