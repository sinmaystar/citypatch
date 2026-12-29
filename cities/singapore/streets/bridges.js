// Mitered survey cross sections shared by curving girders, edge drains
// and parapets. Even two-point ways can have a varying deck elevation.
import {cadence} from './kit.js'
import {streetBox,streetRod} from '../../../src/engine/destruction/street-parts.js'
const {atan2,min,max,abs,ceil,hypot,sin,cos,PI}=Math
const zinc=0xb0b8b5,brushed=0x7c8f90,alloy=0xd0d0c3,granite=0xb5ada1,ivory=0xdfded1
const grey=0x6b7272,gold=0xb19a72,blue=0x1f353a

function deck(sg,f,spacing,each){
 const a=f.pts,w=f.h*.5
 let old,prior,ux=0,uz=0
 for(let i=0;i<a.length;i+=2){
   let x=a[i],z=a[i+1],vx=ux,vz=uz
   if(i+3<a.length){
     const dx=a[i+2]-x,dz=a[i+3]-z,d=hypot(dx,dz)
     if(!d)continue
     vx=-dz/d;vz=dx/d
   }
   if(!old){ux=vx;uz=vz}
   const m=w/max(.75,1+ux*vx+uz*vz),nx=(ux+vx)*m,nz=(uz+vz)*m
   const extra=!old?-.2:i+3>=a.length?.2:0
   x+=vz*extra;z-=vx*extra
   const count=old?max(1,ceil(hypot(x-old.x,z-old.z)/spacing)):1
   for(let j=1;j<=count;j++){
     const t=j/count
     const cx=old?old.x+(x-old.x)*t:x,cz=old?old.z+(z-old.z)*t:z
     const dx=old?old.nx+(nx-old.nx)*t:nx,dz=old?old.nz+(nz-old.nz)*t:nz
     // The deck paving is sampled at both edges, not at the crown.
     const y1=sg.roadY(f,cx+dx,cz+dz),y0=sg.roadY(f,cx-dx,cz-dz)
     const p=(u,h)=>[cx+u*dx,(y1+y0+(y1-y0)*u)*.5+h,cz+u*dz]
     each(p,prior,cx,cz)
     prior=p
   }
   old={x,z,nx,nz};ux=vx;uz=vz
 }
}

// Cavenagh's deck is held by radiating straight stays. The thinner
// catenary and its hangers tie their intersections above the footway.
function cavenagh(kit,labels,sg,f,level){
 const [x,z,X,Z]=f.pts,L=hypot(X-x,Z-z),ux=(z-Z)/L,uz=(X-x)/L,yaw=atan2(uz,ux)
 const ground=t=>sg.roadY(f,x+t*uz,z-t*ux)
 const p=(u,y,t)=>[x+ux*u+uz*t,y,z+uz*u-ux*t]
 const box=(c,u,y,t,w,h,d)=>kit.box(c,...p(u,y,t),w,h,d,yaw)
 const rod=(c,a,b,r,R=r,n=5)=>kit.rod(c,p(...a),p(...b),r,R,n)
 const w=f.h*.5,m=w*.676,near=level===2
 for(const toward of [-1,1]){
   const t=toward>0?.36:L-.36,Y=ground(t)
   for(const side of [-1,1]){
     const u=m*side
     box(granite,u,Y-1.24,t,1.73,4.04,1.84)
     box(0x8f8982,u,Y+.155,t,1.93,.628,2.03)
     box(0xe0ded3,u,Y+1.13,t,1.65,1.523,1.74)
     box(granite,u,Y+4.336,t,1.417,5.099,1.502)
     box(0xc5bfb1,u,Y+7.171,t,1.329,.731,1.422)
     for(const h of [.53,1.751,1.929,6.41,7.576,7.807]){
       box(h===6.41?granite:ivory,u,Y+h,t,1.852,.163,1.919)
     }
     // The caps have pitched coping and a small metal saddle.
     rod(0xd6d2c5,[u,Y+7.845,t],[u,Y+8.38,t],1.039,.49,4)
     box(grey,u,Y+8.405,t,.69,.195,.752)
     if(level){
       for(const corner of [-1,1])for(const edge of [-1,1]){
         box(0xe6e3d5,u+.671*corner,Y+4.168,t+.681*edge,.145,4.385,.219)
       }
       for(const edge of [-1,1]){
         const v=t+edge*.751
         box(0x989487,u,Y+5.108,v,.908,1.516,.046)
         box(0xd1ccbc,u,Y+5.108,v+edge*.032,.703,1.326,.033)
         for(const X of [-.187,0,.187])box(0xb1a99c,u+X,Y+5.136,v+edge*.054,.022,1.239,.046)
         for(const h of [2.887,3.089,6.216,6.508])box(0xc5c0b1,u,Y+h,t,1.633,.088,1.686)
       }
       const plaque='Cavenagh Bridge'
       const tag=(text,h,a,b,s,style)=>{
         const d=t-toward*1.034
         box(blue,u,Y+h,d,2*a+.028,2*b+.04,.068)
         labels.label(text,style,p(u-s*a,Y+h-b,d-s*.049),p(u+s*a,Y+h-b,d-s*.049),p(u+s*a,Y+h+b,d-s*.049),p(u-s*a,Y+h+b,d-s*.049))
       }
       tag(plaque,3.627,.796,.181,toward,1)
       if(near&&side===toward)tag('POLICE NOTICE',1.417,.621,.203,toward,2)
     }
     for(const dir of [-1,1]){
       const x=u+dir*.153
       rod(alloy,[x,Y+7.779,t],[x,Y+.3,t-7.32*toward],.089)
       for(let i=0;i<6;i++){
         const end=t+toward*(5.1+i*5.13)
         rod(i%2?alloy:ivory,[x,Y+7.75-i*.083,t],[x,ground(end)+.615,end],.077,.072,level?6:3)
       }
     }
   }
   box(ivory,0,Y+6.528,t,2*m,.22,.343)
   box(alloy,0,Y+5.847,t,2*m,.211,.293)
   if(level)for(let n=0;n<14;n++){
      const u=-m+2*m*n/14,v=u+2*m/14
      rod(0xd6d5cc,[u,Y+5.884,t],[v,Y+6.466,t],.046)
      rod(alloy,[u,Y+6.466,t],[v,Y+5.884,t],.046)
   }
 }
 for(const side of [-1,1]){
   const u=side*m
   let last
   const segments=level?36:18
   for(let i=0;i<=segments;i++){
     const s=i/segments,t=L*s,Y=ground(t)
     const y=Y+1.516+(2*s-1)**2*6.245
     if(last)rod(ivory,last,[u,y,t],.076,.076,level?6:3)
     if(level)rod(alloy,[u,Y+.59,t],[u,y,t],.024)
     last=[u,y,t]
   }
 }
 // The iron lattice on the outer cantilevered walks and the inner
 // guardrails cast different, intersecting shadows across the paving.
 deck(sg,f,level===2?1.172:4.19,(p,q)=>{
   if(!q)return
   kit.face(grey,q(-1,-.611),q(1,-.611),p(1,-.611),p(-1,-.611))
   for(const side of [-1,1]){
     kit.face(0xbabfbb,q(side,-.61),p(side,-.61),p(side,.097),q(side,.097))
     for(const u of [side,.676*side]){
       const h=abs(u)===1?1.146:.784
       kit.face(ivory,q(u,h-.072),p(u,h-.072),p(u,h),q(u,h))
       if(!level)continue
       kit.rod(alloy,p(u,.031),p(u,h),.043,.043,4)
       kit.rod(0xd4dbd5,q(u,.148),p(u,.148),.036,.036,4)
       if(near){
         kit.rod(ivory,q(u,.175),p(u,h-.073),.029,.029,4)
         kit.rod(alloy,q(u,h-.073),p(u,.175),.029,.029,4)
         kit.rod(0x76796e,q(u,h+.006),p(u,h+.006),.038,.038,5)
       }
     }
   }
 })
}

function jubilee(kit,sg,f,level){
 const near=level===2
 deck(sg,f,near?2.082:5.94,(p,q,x,z)=>{
   if(!q)return
   // The balanced cantilever projects from just two river piers.
   // Haunches grow deeper where bending load peaks above each pier.
   const depth=Z=>.916+1.44*max(0,1-min(abs(Z+1391),abs(Z+1462))/35)**2
   for(const s of [-1,1]){
     const rim=(c,u,h,v,H)=>kit.face(c,p(u*s,h),q(u*s,h),q(v*s,H),p(v*s,H))
     rim(0x8a897e,1,-.23,1,-.07)
     rim(alloy,1.028,-.067,1.028,.106)
     rim(0xe3decf,1.028,.106,.876,.108)
     rim(0xa6a59c,.875,.106,.875,-.084)
     rim(0xd3d1c6,1.026,-.243,.66,-.577)
     kit.face(0xaeb1a9,p(s*.66,-.577),q(s*.66,-.577),q(s*.33,-depth(q(0,0)[2])),p(s*.33,-depth(z)))
     if(!level)continue
     const walkway=s<0&&z< -1428&&z> -1439
     if(walkway)continue
     const u=.937*s
     if(near){
       kit.rod(zinc,q(u,1.135),p(u,1.135),.058,.058,7)
       kit.rod(brushed,p(u,.086),p(u,1.13),.048,.046,6)
       kit.rod(gold,p(u,.142),p(u,.21),.082,.082,6)
       for(const h of [.294,.451,.603,.754,.897,1.036])rim(brushed,.938,h,.938,h+.022)
     }else{
       rim(zinc,.937,1.071,.937,1.184)
       kit.rod(brushed,p(u,.087),p(u,1.13),.057,.046,4)
     }
   }
   kit.face(0x797e78,p(-.33,-depth(z)),q(-.33,-depth(q(0,0)[2])),q(.33,-depth(q(0,0)[2])),p(.33,-depth(z)))
 })
 const a=f.pts
 for(const z of [-1391,-1462]){
   for(let i=2;i<a.length;i+=2){
     if((a[i-1]-z)*(a[i+1]-z)>=0)continue
     const x=a[i-2]+(a[i]-a[i-2])*(z-a[i-1])/(a[i+1]-a[i-1])
     const y=sg.roadY(f,x,z)-1.95
     kit.rod(0x929992,[x,-4,z],[x,1.24,z],1.237,1.221,12)
     kit.rod(0x656e69,[x,-.91,z],[x,.327,z],1.256,1.261,12)
     kit.rod(0xadb3ad,[x,1.234,z],[x,y,z],1.221,1.521,12)
   }
 }
}

function viaductRail(kit,fixtures,A,B,lip,near){
 const a=A(lip,.388),b=B(lip,.388),dx=a[0]-b[0],dz=a[2]-b[2]
 const len=hypot(dx,dz)
 if(len<.03)return
 const x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5,z=(a[2]+b[2])*.5
 if(fixtures?.near&&!fixtures.near(x,z,len*.5+1))return
 const bars=[.622,.952].map(h=>[B(lip,h),A(lip,h),h>.8?.053:.031])
 const posts=[[a[0],a[1]+.262,a[2]]]
 if(near)posts.push([x,y+.262,z])
 function draw(target){
   for(const [from,to,r] of bars)target.rod(brushed,from,to,r,r,near?5:4)
   for(const p of posts)target.box(brushed,...p,.077,.729,.092)
 }
 if(fixtures){
   fixtures.add({kind:'rail',x,y,z,height:len*.5+1,heel:.083,normal:[-dz/len,dx/len],
     parts:[...bars.map(([from,to,r])=>streetRod(from,to,r)),
       ...posts.map(p=>streetBox(...p,.077,.729,.092))],draw})
 }else if(near)draw(kit)
 else{
   for(const h of [.622,.952])kit.face(brushed,B(lip,h),A(lip,h),A(lip,h+.074),B(lip,h+.074))
   kit.box(brushed,...posts[0],.077,.729,.092)
 }
}

export function viaduct(kit,labels,sg,f,level,fixtures){
 // A closed OSM outline is an area, not two overlapping pier decks. One
 // centre path opens the shore ends of the second Marina South berth.
 if(f.flags&32&&abs(f.x+2057.48)<2&&abs(f.z-504.52)<2&&f.pts.length===10){
   const a=f.pts
   f={...f,h:7.92,pts:[(a[0]+a[6])*.5,(a[1]+a[7])*.5,(a[2]+a[4])*.5,(a[3]+a[5])*.5]}
 }
 if(f.name==='Cavenagh Bridge')return kit&&cavenagh(kit,labels,sg,f,level)
 if(f.name==='Jubilee Bridge')return kit&&jubilee(kit,sg,f,level)
 const w=f.h*.5,rail=f.type===22,depth=rail?1.08:w<2?.48:.833
 const near=level===2
 deck(sg,f,level?5.86:13.4,(p,q)=>{
   if(!q)return
   kit?.face(0x666b66,q(-1,-depth),q(1,-depth),p(1,-depth),p(-1,-depth))
   for(const s of [-1,1]){
     let A=p,B=q
     // Western side passage into The Helix from the Bayfront footway.
     // End the parapet on both sides of the surveyed connecting node.
     if(s===1&&f.name==='Gardens by the Bay'&&abs(p(0,0)[0]+2372.375)<4){
       const z=p(0,0)[2],Z=q(0,0)[2],mid=-1342.625
       if(min(z,Z)<mid+1.751&&max(z,Z)>mid-1.751){
         const t=abs(z-mid)<1.751?mid-1.751:mid+1.751
         if(abs(z-mid)<1.751&&abs(Z-mid)<1.751)continue
         const u=(t-Z)/(z-Z)
         const end=(x,y)=>{const a=q(x,y),b=p(x,y);return a.map((v,i)=>v+(b[i]-v)*u)}
         if(abs(z-mid)<1.751)A=end;else B=end
         kit?.rod(brushed,end(.807,.352),end(.807,.966),.044,.044,5)
       }
     }
     const lip=s*(1-.193/w)
     if(level&&!rail)viaductRail(kit,fixtures,A,B,lip,near)
     if(!kit)continue
     const rim=(c,u,h,v,H)=>kit.face(c,B(u,h),A(u,h),A(v,H),B(v,H))
     if(A!==p||B!==q){kit.face(0x93998f,q(s,-depth),p(s,-depth),p(s,0),q(s,0));rim(0x93998f,s,0,s,.295)}
     else rim(0x93998f,s,-depth,s,.295)
     rim(alloy,s,.295,s,.388)
     if(level){
       rim(0xc9c7bc,s,.388,lip,.388)
       rim(0xadafa6,lip,.388,lip,-.046)
     }
   }
 })
 if(!kit)return
 cadence(f,w<2?15.5:28,(x,z,ux,uz)=>{
   // Anderson and Esplanade have multiple parallel OSM ways for a
   // single span. Free the central river channels between the piers.
   if(sg.clearT4?.(x,z))return
   if(x>11870&&abs(.91964*(x-11986.86)+.39276*(z+9412.20))<10.03&&f.name?.startsWith('T1 '))return
   if(x> -3156&&x< -3050&&z> -1457&&z< -1405)return
   if(x> -3258&&x< -3194&&z> -1375&&z< -1341)return
   const h=sg.roadY(f,x,z)-depth+.186,l=sg.land(x,z)-.46
   if(h<l+.5)return
   const box=(c,d,y,w,H,D)=>kit.box(c,x+d*ux,y,z+d*uz,w,H,D,atan2(uz,ux))
   box(0xa9a99f,0,h-.369,1.72*w,.834,1.43)
   for(const d of (w>4.8?[-w*.52,w*.52]:[0]))box(0x979789,d,(h+l)*.5,min(w*.64,1.3),h-l,1.27)
 },.15)
}
