import * as T from 'three'
import {crossingMotion} from './crossing.js'

const {smoothstep:S,lerp:L}=T.MathUtils
const {sin,PI}=Math
const arch=(r,a,b)=>sin(PI*S(r,a,b))
const point=new T.Vector3(),brace=new T.Vector3()

// This path is also used in reverse after a parked, unpowered exit. Climb
// outside the hull, then pass the rim with both heels tucked in.
function overRail(out,start,r,face,shrink,{height,clearance,depth}){
 const rise=S(r,.087,.497),drop=S(r,.579,.966)
 const clear=S(r,.135,.7),inside=S(r,.339,.737),orient=S(r,.045,.578)
 const side=start.x<0?-1:1
 const x=start.x*(1-clear)+side*clearance*sin(PI*clear)
 out.position.set(x,start.y+(height-start.y)*rise-height*drop,
    start.z*(1-S(r,.107,.556))-depth*sin(PI*inside))
 out.rotation.set(0,face*(1-orient)+side*.317*sin(PI*orient),0)
 out.scale.setScalar(1+(shrink-1)*(1-S(r,.433,.919)))
}

function railPosture(j,pelvis,body,head){
 const {r,side:s}=j
 const step=arch(r,.063,.736),fold=arch(r,.246,.898),load=arch(r,.005,.203)
 const seat=S(r,.676,.981),u=1-seat
 j.fold=fold;j.grip=seat
 const x=-.251*step-.334*fold-.042,lean=s*.127*step
 pelvis.position.multiplyScalar(seat)
 pelvis.position.y+=u*(.904-.133*load-.089*fold)
 pelvis.position.x-=u*s*.023*fold
 pelvis.position.z+=u*.056*fold
 body.rotation.set(L(x-.205*load,body.rotation.x,seat),
   L(s*(.132*step-.206*fold),body.rotation.y,seat),L(lean,body.rotation.z,seat))
 head.rotation.set(L(-.624*x-.145*step-.233*fold,head.rotation.x,seat),
   L(s*.281*step,head.rotation.y,seat),L(-lean*.764,head.rotation.z,seat))
}
function railFoot(j,{side,contact,pitch,pelvis},out){
 const free=side!==j.side
 const lift=arch(j.r,free?.161:.226,free?.819:.926)
 const knee=S(j.r,.227,.538)
 point.set(side*(.139+.061*lift),.13+.467*lift,pelvis.z+(.223-.566*knee)*lift-side*.088*(1-knee))
 point.lerp(contact||brace.set(side*.119,.395,-.392),j.grip)
 out.target.copy(point)
 out.pitch=L(-.345*lift,pitch,j.grip)
 out.yaw=-side*.052
 out.splay=.137
}
function railHand(j,hand,side,control,pelvis,inverse){
 const {r,fold,side:s}=j
 const reach=arch(r,.053,.732)
 const connect=S(r,side===s?.556:.646,.948)
 point.set(side*(.319+.124*reach),-.059+.193*reach+.193*fold,.012-.209*reach-.286*fold)
 if(control)hand.copy(control).sub(pelvis).applyQuaternion(inverse)
 hand.lerp(point,1-connect)
 return connect
}
export function railCrossing({transform,duration,reach,sample,...clearance}){
 return {
   create:crossingMotion,duration,reach,sample,
   transform:transform??((target,{start,progress,facing,seatScale})=>
     overRail(target,start,progress,facing,1/seatScale,clearance)),
   posture:railPosture,foot:railFoot,hand:railHand
 }
}
