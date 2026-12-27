// Bedok Jetty is several OSM ways meeting in a T. The surveyed crossbar
// needs an opening through its shore-facing rail. The gap connects the
// footway with the crossbar.
import {lifebuoy} from './quays.js'

const {hypot,max,abs,ceil,atan2}=Math
const green=0x176356,cap=0x28775c,cast=0x28564e,concrete=0xb1afa3,washed=0xdfdcd0
const salt=0x858c82,rust=0x665147,black=0x263332,tin=0x97a3a0

export function pierFrame(k,x,y,z,ux,uz){
 const yaw=atan2(uz,ux)
 const p=(u,h,t)=>[x+u*ux+t*uz,y+h,z+u*uz-t*ux]
 const box=(col,u,h,t,w,H,d)=>k.box(col,...p(u,h,t),w,H,d,yaw)
 const rod=(col,a,b,r,R=r,n=6)=>k.rod(col,p(...a),p(...b),r,R,n)
 return {k,p,box,rod,ux,uz}
}
function lights({p,box,rod},v,t,side){
 rod(tin,[v,-.152,t],[v,8.827,t],.108,.046,8)
 rod(salt,[v,-.073,t],[v,.627,t],.146,.119,8)
 rod(black,[v,.63,t],[v,.847,t],.113,.107)
 rod(0xd5b535,[v,.835,t],[v,.991,t],.114,.108)
 rod(tin,[v,8.233,t],[v-.462*side,8.997,t],.058,.046)
 rod(tin,[v-.462*side,8.997,t],[v-1.176*side,9.113,t],.046,.043)
 box(0x697773,v-1.417*side,9.093,t,.829,.154,.311)
 box(0xeeeecc,v-1.488*side,8.998,t,.689,.076,.273)
}
function blockSeat({box},v,t){
 for(const d of [-.736,.736]){
   box(0x95958a,v,.187,t+d,.486,.429,.175)
   box(salt,v,.051,t+d,.543,.088,.269)
 }
 box(concrete,v,.387,t,.546,.147,2.072)
 box(washed,v,.471,t,.523,.034,2.053)
}
function pilings({rod,box},s,w){
 box(salt,0,-.754,s,w*1.97,.398,.987)
 for(const u of [-w*.81,w*.81]){
   rod(0x575b54,[u,-9,s],[u,-1.891,s],.412,.449,8)
   rod(0x747a6e,[u,-1.891,s],[u,-.744,s],.435,.433,8)
   rod(0x3b4943,[u,-2.717,s],[u,-2.259,s],.459,.47,8)
   rod(0x616b61,[u,-2.23,s],[u,-1.813,s],.461,.438,8)
 }
}
function barrier({p,k,box,rod},v,a,b,level){
 if(b<a+.036)return
 const side=(col,h,l,d=0)=>k.face(col,p(v+d,h,a),p(v+d,h,b),p(v+d,l,b),p(v+d,l,a))
 const sign=Math.sign(v)
 side(0x74756e,-.713,-.032,.07*sign)
 side(0xa5a598,-.308,.038,.085*sign)
 if(!level)return
 box(salt,v,.028,(a+b)/2,.156,.135,b-a)
 if(level<2){
   side(green,.423,.466)
   side(cap,1.008,1.079)
   return
 }
 for(const h of [.28,.506,.75,1.039]){
   const w=h>1?.043:.024
   rod(h>1?cap:green,[v,h,a],[v,h,b],w,w,h>1?7:4)
 }
 const n=max(1,ceil((b-a)/1.985))
 for(let i=0;i<=n;i++){
   const s=a+(b-a)*i/n
   rod(green,[v,.052,s],[v,1.032,s],.039,.038,6)
   box(cast,v,.115,s,.151,.057,.194)
   if(i%3===0){
     box(rust,v-sign*.039,.154,s,.047,.08,.125)
     rod(tin,[v,.907,s],[v,1.017,s],.041,.04,6)
   }
 }
}

export const pierJoint=(x,z)=>abs(x-6703.375)<.12&&abs(z+3347.25)<.12
export function bedokPier(k,sg,f,labels,level){
 const a=f.pts,w=f.h*.5,near=level===2
 for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,L=hypot(dx,dz)
   if(L<.06)continue
   const ux=-dz/L,uz=dx/L,y=sg.roadY(f,x,z)
   const local=pierFrame(k,x,y,z,ux,uz),{box,p,rod}=local
   const start=pierJoint(x,z),end=pierJoint(a[j],a[j+1]),cross=abs(dx)>abs(dz)
   const edge=cross||!end?L:L-w+.158
   box(0x6b716c,0,-.426,edge*.5,2*w,.711,edge+.116)
   for(const s of [-1,1]){
     const v=s*(w-.086),gap=cross&&s>0
     const l=gap&&start?w-.227:0,h=gap&&end?L-w+.227:edge
     barrier(local,v,l,h,level)
     if(!near||L<5.36)continue
     if(cross){
       if(s<0){
         const t=end?L-8.314:6.831
         lifebuoy(k,...p(v+.141,.66,t),uz,-ux)
       }else{
         const t=start?7.34:L-13.61
         lights(local,v-.247,t,s)
         blockSeat(local,v-.615,t+2.117)
       }
     }else{
       for(let a=s>0?11.2:4.36;a<h-2.4;a+=18.27)blockSeat(local,v-.562*s,a)
       for(let a=s>0?32.42:17.271;a<h-1;a+=57.21){
         lights(local,v-.243*s,a,s)
         if(s<0)lifebuoy(k,...p(v-.114*s,.644,a+2.233),uz,-ux)
       }
     }
   }
   if(near&&cross&&start){
     // The board faces people approaching the crossbar.
     box(green,2.438,1.084,5.388,.135,2.177,.117)
     box(green,2.438,1.084,3.988,.135,2.177,.117)
     box(0x285845,2.478,1.858,4.687,.097,.571,1.92)
     labels.label('Bedok Jetty',0,p(2.533,1.608,3.78),p(2.533,1.608,5.59),p(2.533,2.107,5.59),p(2.533,2.107,3.78))
   }
   for(let t=3.68;t<edge;t+=9.34)pilings(local,t,w)
   if(cross&&(!end||!start)){
     const corner=pierFrame(k,...p(0,0,end?0:L),uz,-ux)
     barrier(corner,end?.089:-.089,-w,w,level)
     pilings(local,end?.63:L-.63,w)
   }
 }
}
