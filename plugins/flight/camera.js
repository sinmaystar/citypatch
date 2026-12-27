import * as T from 'three'

const {smoothstep:S,clamp}=T.MathUtils
const {sin,cos,max,PI}=Math
const aim=new T.Vector3(),end=new T.Vector3(),offset=new T.Vector3()

export function pilotView(wing,v,c,dt,instant,pos,fwd,d,look){
 const {ctx,nose}=wing
 const requested=nose?1:0
 const reset=instant||wing.viewOwner!==v||wing.transfer||wing.switching
 wing.viewOwner=v
 const span=reset?requested:clamp((wing.eyeTravel||0)+(nose?dt:-dt)/.274,0,1)
 wing.eyeTravel=span
 const u=S(span,0,1)
 if(u<=0||u>=1)return u
 // Start and finish at the real camera poses, not a fixed proxy that
 // would kick during a bank, low approach or a second camera switch.
 const a=v.yaw+wing.boom,b=v.tilt*.68-wing.heave
 offset.set(sin(a)*cos(b),sin(b),-cos(a)*cos(b)).multiplyScalar(-d).add(pos)
 offset.y=max(offset.y+d*(v.mode==='park'?.27:.291),ctx.terrain.ground(offset.x,offset.z,200)+2.1,3)
 const cp=cos(v.tilt),arc=sin(PI*u)
 end.set(sin(v.yaw)*cp,sin(v.tilt),-cos(v.yaw)*cp).multiplyScalar(6.25).add(pos)
 c.position.lerpVectors(offset,end,u);c.position.y+=1.747*arc
 aim.copy(pos).addScaledVector(fwd,v.mode==='park'?5:25)
 aim.y+=v.mode==='park'?.21:-.21-1.85*max(0,v.tilt)
 aim.sub(offset).normalize()
 look.lerpVectors(aim,fwd,u).multiplyScalar(8).add(c.position)
 look.y-=1.148*arc
 return u
}
