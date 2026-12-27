import * as T from 'three'
import {crossingMotion} from '../../src/models/mounts/crossing.js'
import {leverGrip} from '../../src/models/mounts/lever.js'

const {smoothstep:S,lerp:L}=T.MathUtils
const {sin,cos,PI}=Math
const arch=(r,a,b)=>sin(PI*S(r,a,b))
const point=new T.Vector3(),boot=new T.Vector3()

function transform(out,{start,progress:r,facing},{side,transition:{outer}}){
 const step=S(r,0,.376),centre=S(r,.31,.78)
 out.position.set(L(start.x,side*outer,step)*(1-centre),start.y*(1-step),
   L(start.z,-.075,step)*(1-centre))
 out.rotation.set(0,facing*(1-S(r,0,.376))+side*.217*sin(PI*S(r,.154,.634)),0)
 out.scale.setScalar(1)
}
function posture(j,pelvis,body,head){
 const {r,side:s}=j
 const step=arch(r,.173,.844),fold=arch(r,.295,.788),load=arch(r,.061,.284)
 const seat=S(r,.624,.981),u=1-seat
 j.fold=fold;j.grip=seat
 const x=-.292*S(r,.04,.314)-.249*fold,lean=s*(.18*step-.199*fold)
 pelvis.position.multiplyScalar(seat)
 pelvis.position.y+=u*(.904-.133*load+.093*step+.164*fold)
 pelvis.position.x-=u*s*.066*fold
 pelvis.position.z-=u*.065*fold
 body.rotation.set(L(x-.205*load,body.rotation.x,seat),
   L(s*(.132*step-.206*fold),body.rotation.y,seat),L(lean,body.rotation.z,seat))
 head.rotation.set(L(-.624*x-.145*step-.233*fold,head.rotation.x,seat),
   L(s*.281*step,head.rotation.y,seat),L(-lean*.764,head.rotation.z,seat))
}
function toBody(j,v){
 v.sub(j.offset)
 const c=cos(j.yaw),s=sin(j.yaw)
 return v.set(v.x*c-v.z*s,v.y,v.x*s+v.z*c)
}
function foot(j,{side,contact,pitch},out){
 const {r,side:s,transition:{bootWidth:outer,bootBase,legSplay}}=j
 const free=side!==s
 const walk=arch(r,free?.118:0,free?.358:.237)
 point.set(side*.153,.131+.113*walk,-side*.088-.205*walk)
 const step=S(r,.125,.359),release=S(r,.623,.94)
 const lift=S(r,.277,.542)*(1-S(r,.558,.801))
 const a=free?-.226:.061
 boot.set(s*(free?L(outer+a,-outer,S(r,.414,.702)):outer+a),
   bootBase+(free?1.024*lift:.08*arch(r,.336,.716)),
   -.049+(free?.629*lift:.089*step))
 if(contact)boot.lerp(contact,release)
 out.target.copy(point).lerp(toBody(j,boot),step)
 out.pitch=L(-.172*walk-(free?.762*arch(r,.306,.736):0),pitch,release)
 out.yaw=-side*.052
 out.splay=L(.173+(free?.35*lift:0),legSplay,release)
 out.arc=free?lift:0
}
function hand(j,target,side,control,pelvis,inverse){
 const {r,fold,side:s}=j
 const near=side===s
 const reach=arch(r,.053,.732)
 const connect=S(r,near?.082:.299,near?.358:.645)
 point.set(side*(.319+.124*reach),-.059+.193*reach+.193*fold,.012-.209*reach-.286*fold)
 if(control)target.copy(toBody(j,boot.copy(control))).sub(pelvis).applyQuaternion(inverse)
 target.lerp(point,1-connect)
 return connect
}

export function cycleRider(seat,motor){
 const rider=seat.userData.rider
 return {...rider,apparel:motor?undefined:{...rider.apparel,grip:leverGrip},transition:{
   create:crossingMotion,duration:.81,extraTimePerMetre:.067,
   outer:motor?.439:.384,bootWidth:motor?.498:.428,bootBase:.126-seat.position.y,
   legSplay:rider.legSplay,transform,posture,foot,hand
 }}
}
