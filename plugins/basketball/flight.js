// World within a court: metres, hoop axis at (0,0), +Y vertical,
// +Z from the baseline towards half court. All tests run at 240 Hz or
// faster. Spin and impulses are for a thin spherical shell (I=2/3 mr²).
import * as T from 'three'
const {PI,abs,hypot,sin,cos,max,min,sqrt,exp}=Math
const {clamp}=T.MathUtils
const V=(x,y,z)=>new T.Vector3(x,y,z)
export const G=9.81,R=.1194,hoop=3.05,radius=.225,wire=.009
const back=-.35
const n=V(),surface=V(),arm=V(),tangent=V(),torque=V(),axis=V(),q=new T.Quaternion()
export function gameBall(){
 return {p:V(),v:V(),w:V(),q:new T.Quaternion(),board:0,rim:0,floor:0,through:false,inNet:false,top:false,age:0,knocked:false}
}
export function spin(b,dt){
 const a=b.w.length()
 if(a<.0001)return
 axis.copy(b.w).multiplyScalar(1/a)
 b.q.premultiply(q.setFromAxisAngle(axis,a*dt)).normalize()
}
export function drop(b,velocity,angular){
 b.age=0;b.board=b.rim=b.floor=0
 b.through=b.top=b.inNet=b.knocked=false
 b.w.copy(angular);b.v.copy(velocity)
}
// Choose the elevation by solving through the point of entry with a
// prescribed downward arrival angle. On a lay-up use the inner portion
// of the transparent backboard as a second contact surface.
export function arc(b,targetX,targetZ,bank=false){
 const {x,y,z}=b.p
 const dx=targetX-x,dz=targetZ-z
 const span=hypot(dx,dz)
 const dy=hoop-y
 const off=back+R
 const board=bank&&z>.42&&span<3.36&&abs(x)<max(1.95,1.896*z)
 const travel=board?z-off+(targetZ-off)/.707:-dz
 const d=hypot(dx,travel)
 const slope=board?.827+max(0,1.288-z)*.723:1.03+.122*exp(-((d-4.35)**2)*.08)+.227*max(0,1-d/2)
 const t=sqrt((dy+slope*d)*2/G)
 const vx=dx/t,vy=dy/t+.5*G*t,vz=-travel/t
 const angular=2*PI*(board?1.34:2.19+.857*min(1,d/5.1))
 drop(b,V(vx,vy,vz),V(-vz,0,vx).normalize().multiplyScalar(angular))
 return {t,board,peak:y+vy*vy/(2*G),direction:[vx,vy,vz]}
}
function impulse(b,normal,rest,friction,depth){
 if(depth>0)b.p.addScaledVector(normal,depth+.00002)
 const speed=-b.v.dot(normal)
 if(speed<=.003)return 0
 arm.copy(normal).multiplyScalar(-R)
 surface.crossVectors(b.w,arm).add(b.v)
 tangent.copy(surface).addScaledVector(normal,speed)
 const bound=friction*(1+rest)*speed
 const k=min(.4,bound/max(.0001,tangent.length()))
 b.v.addScaledVector(normal,(1+rest)*speed).addScaledVector(tangent,-k)
 torque.crossVectors(arm,tangent)
 b.w.addScaledVector(torque,-k*1.5/(R*R))
 return speed
}
function slab(b,x,y,z,w,h,d){
 const p=b.p
 n.set(p.x-clamp(p.x,x-w,x+w),p.y-clamp(p.y,y-h,y+h),p.z-clamp(p.z,z-d,z+d))
 const dist=n.length()
 if(dist>=R||dist<.00001)return 0
 return impulse(b,n.multiplyScalar(1/dist),.704,.071,R-dist)
}
export function stepBall(b,dt,fire){
 const {p,v,w}=b,old=p.y
 b.age+=dt
 p.addScaledVector(v,dt);p.y-=.5*dt*dt*G;v.y-=G*dt
 spin(b,dt)
 if(p.z<-.202&&p.y<4.087){
   let impact=0
   if(p.y>2.767&&abs(p.x)<1.038)impact=slab(b,0,3.425,back-.024,.9,.525,.024)
   if(p.z< -1.48&&p.y<3.465&&!impact)impact=slab(b,0,1.633,-1.8,.103,1.632,.103)
   if(impact>.154){b.board++;fire('board',impact)}
 }
 if(p.y>hoop+.08)b.top=true
 if(abs(p.y-hoop)<R+wire+.003&&abs(p.x)<.372&&abs(p.z)<.372){
   // Nearest point on the centre circle of the hoop. A glancing hit can
   // rattle in, spin out or roll around the rim without a made-shot flag.
   const d=hypot(p.x,p.z)
   if(d>.001){
     const radial=d-radius,L=hypot(radial,p.y-hoop)
     if(L<R+wire){
       n.set(radial*p.x/d,p.y-hoop,radial*p.z/d).normalize()
       const bounce=impulse(b,n,.737,.163,R+wire-L)
       if(bounce>.117){b.rim++;fire('rim',bounce)}
     }
   }
 }
 if(!b.through&&b.top&&old>=hoop&&p.y<hoop&&v.y<-.024&&hypot(p.x,p.z)<radius-R-wire+.009){
    b.through=b.inNet=true
    fire('basket',-v.y)
 }
 // A made basket is permanent for this shot. Contact with the net
 // ends at its hem, even when the next bounce reaches the same height.
 if(b.inNet&&(p.y<=hoop-.54||v.y>=0||hypot(p.x,p.z)>.339))b.inNet=false
 if(b.inNet&&p.y<hoop-.041){
    const hold=sin(PI*clamp((hoop-.041-p.y)/.499,0,1)),drag=exp(-dt*hold*18.37)
    v.x=v.x*drag-p.x*dt*hold*63
    v.z=v.z*drag-p.z*dt*hold*63
    const radial=hypot(p.x,p.z),mesh=.061+.071*max(0,1-(hoop-p.y)*4.66)
    if(radial>mesh){
       const speed=(v.x*p.x+v.z*p.z)/radial
       const pull=max(0,speed)*min(1,dt*179*hold)+max(0,(radial-mesh)*748+speed*22.16)*dt
       v.x-=p.x*pull/radial;v.z-=p.z*pull/radial
    }
    v.y*=exp(-dt*hold*4.94)
    w.multiplyScalar(exp(-dt*hold*6.1))
 }
 if(p.y<R){
    const speed=impulse(b,n.set(0,1,0),v.y<-.53?.795:.23,.351,R-p.y)
    if(speed>.634){b.floor++;fire('bounce',speed)}
    if(abs(v.y)<.136){
       v.y=0;v.x*=exp(-dt*1.735);v.z*=exp(-dt*1.735);w.multiplyScalar(exp(-dt*1.811))
    }
 }

}

