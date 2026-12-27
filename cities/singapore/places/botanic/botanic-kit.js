// Local horizontal survey coordinates (u,v), height above the installed floor.
import {tau} from '../../streets/kit.js'
const {cos,sin,abs,hypot,atan2}=Math
export function frame(x,y,z,angle=0){
 const c=cos(angle),s=sin(angle)
 const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v]
 p.at=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
 return Object.assign(p,{x,y,z,angle})
}
export function box(k,p,t,x,h,z,w,d,v,rot=0){
 k.box(t,...p(x,h,z),w,d,v,p.angle+rot)
}
export function blade(k,t,a,b,w,d=.04){
 const x=b[0]-a[0],z=b[2]-a[2],len=hypot(x,z)
 if(len<.0001)return
 const u=x/len,v=z/len,l=w*.5
 const q=(p,k,h)=>[p[0]-v*k,p[1]+h,p[2]+u*k]
 const A=q(a,-l,d*.5),B=q(b,-l,d*.5),C=q(b,l,d*.5),D=q(a,l,d*.5)
 const E=q(a,-l,-d*.5),F=q(b,-l,-d*.5),G=q(b,l,-d*.5),H=q(a,l,-d*.5)
 k.face(t,D,C,B,A);k.face(t,E,F,G,H,.74)
 k.face(t,A,B,F,E,.88);k.face(t,D,H,G,C,.82)
 k.face(t,D,A,E,H,.81);k.face(t,C,G,F,B,.91)
}
export function segment(sg,p,a,b,r,h,bot=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz)||1,x=dz/d*r,z=-dx/d*r
 const q=(v,t)=>p(v[0]+x*t,0,v[1]+z*t)
 return sg.obstacle([q(a,-1),q(a,1),q(b,1),q(b,-1)].flatMap(t=>[t[0],t[2]]),p.y,h,bot)
}
export function install(sg,p,id,soffit,height,roof){
 const f=sg.buildings[id]
 if(!f||abs(f.x-p.x)>4||abs(f.z-p.z)>5)return
 f.flags|=1;f.bot=soffit;f.baseY=p.y;f.h=height
 f.roofY=(x,z)=>p.y+(roof?roof(...p.at(x,z)):height)
}
export function relief(k,c,p,u,h,v,s,n=6){
 let last
 for(let i=0;i<=n;i++){
   const a=tau*i/n,x=u+s*cos(a),z=v+s*sin(a)
   const l=p(x,h,v+(z-v)),m=p(u+(x-u)*.73,h+s*.76,v+(z-v)*.73)
   if(i){
     k.face(c,last.l,l,m,last.m)
     k.face(c,last.m,m,p(u,h+s,v))
     k.face(c,last.l,p(u,h-s*.934,v),l,null,.881)
   }
   last={l,m}
 }
}
export function octagon(p,n=8,alpha=0){
 const a=tau/n,d=Math.tan(a*.5)
 const pt=(i,h,t,r)=>p(r*(cos(i*a+alpha)-t*d*sin(i*a+alpha)),h,r*(sin(i*a+alpha)+t*d*cos(i*a+alpha)))
 const face=(k,c,i,ya,r,yb,R,shade=1)=>{
   k.face(c,pt(i,ya,-1,r),pt(i,yb,-1,R),pt(i,yb,1,R),pt(i,ya,1,r),shade)
 }
 const wrap=(k,c,y,r,Y,R,sh=1)=>{
   for(let i=0;i<n;i++)face(k,c,i,y,r,Y,R,sh)
 }
 return {pt,face,wrap,d}
}
export function inOctagon(u,v,d){
 return abs(u)<d&&abs(v)<d&&abs(u)+abs(v)<d*Math.SQRT2
}
export function lamp(k,p,u,h,v){
 k.rod(0x373d35,p(u,h,v),p(u,h+.153,v),.121,.062,9)
 k.rod(0xfffbda,p(u,h-.202,v),p(u,h,v),.084,.158,9)
 k.rod(0x38473d,p(u,h-.224,v),p(u,h-.208,v),.092,.117,9)
}
export function run(sg,p,mid,dh,dirs){
 for(const [a,b] of dirs)segment(sg,p,a,b,.049,mid+dh,mid)
}
