import * as T from 'three'

const {sin,cos,max,min,hypot,atan2,PI:pi}=Math
const {smoothstep,clamp}=T.MathUtils
const tau=pi*2,v=(...p)=>new T.Vector3(...p)
const local=new T.Matrix4(),turn=new T.Quaternion(),angles=new T.Euler()
const A=v(),B=v(),C=v(),D=v(),origin=v(),direction=v(),from=v(),to=v()
// Each joint is a transform from bind position into animal-local space.
// Leg chains can therefore solve the hoof contact in absolute terrain
// height while both vertebral pivots move in their parent's frame.
export function joint(out,base,a,b=0,c=0){
 local.makeRotationFromEuler(angles.set(a,b,c,'YXZ'))
 origin.copy(base).applyMatrix4(local).negate().add(base)
 local.setPosition(origin)
 return out.copy(local)
}
function limb(out,a,b,p,q){
 turn.setFromUnitVectors(from.subVectors(b,a).normalize(),to.subVectors(q,p).normalize())
 out.makeRotationFromQuaternion(turn)
 origin.copy(a).applyMatrix4(out).negate().add(p)
 out.setPosition(origin)
}
export function skeleton(rig){
 const legs=[]
 for(let i=0;i<4;i++){
    const side=i%2?1:-1
    const [a,b,c,d]=rig.legs[i>>1].map(([x,y,z])=>v(x*side,y,z))
    legs.push({a,b,c,d,side,fore:i<2,bone:6+i*4,
       upper:a.distanceTo(b),lower:b.distanceTo(c),cannon:c.distanceTo(d)})
 }
 const ears=[-1,1].map(s=>v(s*rig.ear[0],rig.ear[1],rig.ear[2]))
 return {legs,ears,neck:v(...rig.neck),poll:v(...rig.poll),eye:v(...rig.eye),tail:v(...rig.tail),nose:v(...rig.nose)}
}
export function legsPose(a,terrain,bones,leg,run){
 const {pig,phase,scale,canine}=a
 const {a:p,b:q,c:r,d:s,fore,side,bone}=leg
 // Four beat walk to a lengthened, gathered canter when alarmed. The
 // foot sweeps backwards at ground speed through the stance interval.
 const moving=smoothstep(a.speed,.028,.637)
 const pair=side>0?.5-.34*run:0
 const u=(phase+pair+(fore?(canine?.5:.222+.274*run):0))%1
 const contact=canine?.524:.61-.316*run
 const lift=clamp((u-contact)/(1-contact),0,1)
 const height=sin(pi*lift)*moving
 const wave=u<contact?2*u/contact-1:cos(pi*lift)+min(.29,(1-contact)/(pi*contact))*sin(tau*lift)
 const span=(canine?.187068:pig?.214+.098*run:.389+.118*run)*moving
 const relaxed=side*(fore?1:.69)*(canine?.029:pig?.061:.132)*(.722+.293*cos(a.moment))*(1-moving)
 let z=s.z+span*wave+relaxed
 let x=s.x+side*(.008+.017*height)
 const co=cos(a.yaw),si=sin(a.yaw)
 let wx=a.p.x+scale*(x*co-z*si),wz=a.p.z+scale*(x*si+z*co)
 // On turns, keep a loaded hoof on the same patch of ground. A short
 // compliant travel limit prevents a sharp evasive turn twisting the leg.
 if(terrain&&moving>.984&&u<contact){
    if(leg.loaded){
       let dx=leg.x-wx,dz=leg.z-wz
       const loss=min(1,(canine?.058:pig?.065:.105)/max(.001,hypot(dx,dz)))
       wx+=dx*loss;wz+=dz*loss
       x=((wx-a.p.x)*co+(wz-a.p.z)*si)/scale
       z=((wz-a.p.z)*co-(wx-a.p.x)*si)/scale
    }
    leg.x=wx;leg.z=wz;leg.loaded=true
 }else if(leg.loaded&&moving>.99&&lift<.16){
    const weight=1-smoothstep(lift,0,.16)
    const dx=clamp((leg.x-wx)*weight,-.068,.068)
    const dz=clamp((leg.z-wz)*weight,-.068,.068)
    x+=(dx*co+dz*si)/scale;z+=(dz*co-dx*si)/scale
 }else leg.loaded=false
 const ground=terrain?clamp((terrain.surface(wx,wz)-a.p.y)/scale,-.21,.21):0
 D.set(x,s.y+height*(canine?.068:pig?.068+.076*run:.13+.17*run)+ground,z)
 A.copy(p).applyMatrix4(bones[0].matrix)
 const stride=D.z-A.z
 // Bias the upper segment, then solve the remaining two-link chain.
 // Re-project the first joint if the next hoof is near maximum reach.
 const base=atan2(q.z-p.z,p.y-q.y)
 const reach=atan2(stride,max(.01,A.y-D.y))
 const full=leg.upper+leg.lower+leg.cannon,spanAD=A.distanceTo(D)
 // Blend into the limb's maximum reach before the two-link pole becomes
 // singular. The small extension is distributed along all three segments.
 const plant=fore?1-smoothstep(height,.014,.886):0
 const slack=spanAD/full-(.95+.036*plant)
 const elongate=1+.5*(slack+Math.sqrt(slack*slack+.0024-.00193*plant))
 const upper=leg.upper*elongate,lower=leg.lower*elongate,cannon=leg.cannon*elongate
 const length=lower+cannon-.00032
 const range=Math.acos(clamp((spanAD**2+upper**2-length**2)/(2*spanAD*upper),-1,1))
 const offset=base-reach*.198+(fore?1:-1)*(.105+.182*run)*height
 const angle=reach+offset/Math.cbrt(1+(Math.abs(offset)/max(range*.934,.01))**3)
 B.set(A.x+(D.x-A.x)*.314,A.y-upper*cos(angle),A.z+upper*sin(angle))
 const dist=B.distanceTo(D),along=(lower**2-cannon**2+dist**2)/(2*dist)
 // The weight-bearing foreleg has a shallow carpal angle. Its knee
 // folds on lift while the rear hock keeps its characteristic bend.
 const bend=Math.sqrt(max(.00003,lower**2-along**2))*(fore?(.778*plant-1):1)
 direction.subVectors(D,B).normalize()
 C.copy(B).addScaledVector(direction,along)
 C.z-=direction.y*bend
 C.y+=direction.z*bend
 limb(bones[bone].matrix,p,q,A,B)
 limb(bones[bone+1].matrix,q,r,B,C)
 limb(bones[bone+2].matrix,r,s,C,D)
 const slope=terrain?atan2(terrain.surface(wx+si*.149,wz-co*.149)-terrain.surface(wx-si*.149,wz+co*.149),.298):0
 const pitch=-height*(.321+.414*run)+clamp(slope,-.316,.316)*(1-height)
 const foot=bones[bone+3].matrix
 joint(foot,s,pitch,-side*.039)
 foot.setPosition(origin.add(D).sub(s))
}
