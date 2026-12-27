// A visitor addresses the photographer, not an arbitrary observer.
// Keep the animated torso, share the remaining angle between neck and
// eyes and converge at finite lens distance. No changes to idle walkers.
import * as T from 'three'
const {sin,cos,atan2,hypot,max,min}=Math
const {clamp,smoothstep}=T.MathUtils
const target=new T.Vector3(),look=new T.Vector3(),pivot=new T.Vector3(0,.697,-.022)
const fromBody=new T.Matrix4(),angles=new T.Euler()
export function lensWeight(w,lens){
 if(!lens||w.activity!=='portrait'&&w.activity!=='model')return 0
 const signal=max(w.gesture,w.greeting)
 if(!signal)return 0
 const x=lens.x-w.x,z=lens.z-w.z,y=lens.y-w.y
 const c=cos(w.yaw),s=sin(w.yaw)
 // Invert the scale and yaw used in crowdRenderer. Do the subtraction
 // in world coordinates before rotating to retain submillimetre accuracy.
 target.set((x*c+z*s)/w.width,y/w.height,(z*c-x*s)/(.5*(w.width+w.height)))
 const h=hypot(target.x,target.z)
 return smoothstep(signal,.026,.826)*(1-smoothstep(h,8.75,13.25))
   *smoothstep(-target.z/max(.01,h),.247,.667)
   *(1-smoothstep(Math.abs(target.y-1.59)/max(.201,h),.491,1.05))
}

export function portraitGaze(w,lens,torso,head,x,y,z,t){
 const weight=lensWeight(w,lens)
 if(weight){
   look.copy(target).applyMatrix4(fromBody.copy(torso).invert()).sub(pivot)
   const yaw=-atan2(look.x,-look.z)
   const pitch=atan2(look.y,hypot(look.x,look.z))
   const cue=t*1.122+w.anchor
   // At rest, eyes complete the turn. A little counter-rotation of
   // the neck keeps the gaze steady through the person's breathing.
   const agreement=.101*(1-w.gesture)*Math.pow(max(0,sin(cue*1.132)),19)*sin(cue*7.244)
   const tilt=clamp(.694*pitch+.193*x+.028*sin(cue)+agreement,-.376,.417)
   const turn=clamp(.722*yaw+.171*y+.035*sin(1.24*cue),-.692,.692)
   x+=weight*(tilt-x);y+=weight*(turn-y)
 }
 head.makeRotationFromEuler(angles.set(x,y,z,'YXZ')).setPosition(pivot)
 head.premultiply(torso)
 if(weight){
   look.copy(target).applyMatrix4(fromBody.copy(head).invert())
   look.z+=.072
   const range=max(.174,look.length())
   const radius=.01194
   const blur=.09+.39*(1-weight)
   const xy=w.palette
   const dart=.000083*sin(13.61*t+w.anchor)+blur*xy[19]
   const drift=.000052*sin(17.61*t+w.anchor)+blur*xy[23]
   const gazeX=clamp(look.x*radius/range+dart,-.0058,.0058)
   const gazeY=clamp(look.y*radius/range+drift,-.0038,.0036)
   xy[19]+=(gazeX-xy[19])*weight
   xy[23]+=(gazeY-xy[23])*weight
   // A negative marker is disjoint from the normal +/- .632 values
   // in this channel (walking motion for long, tied-back hair).
   const halfIPD=(w.fitted?.0327:.03298)*(1+.053*xy[7])
   xy[27]=-2-weight*min(.157,halfIPD/range)
 }
 return weight
}
