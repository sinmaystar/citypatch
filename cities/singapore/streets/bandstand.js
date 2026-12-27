// MacRitchie park • surveyed Bandstand footprint and the eastern Lower
// Peirce lookout. The standing decks, post positions and roof columns all
// use the same transforms as the walkable surface.
import {hash} from './kit.js'
const {sin,cos,abs,PI,round}=Math
const cx=-5587.5,cz=-7362.875,y0=14.124,rotation=-.343
const post=0xe0ded6,teal=0x337974,plinth=0xb4afa6,clay=0xaf604d
const at=(u,y,v)=>[cx+u*cos(rotation)+v*sin(rotation),y0+y,cz+u*sin(rotation)-v*cos(rotation)]
const roundPt=(a,r,h)=>at(sin(a)*r,h,cos(a)*r)
function column(q,k,off=.27){
 const [x,y,z]=q
 const r=off*.5
 k.obstacle([x-r,z-r,x-r,z+r,x+r,z+r,x+r,z-r],y,3.3)
}
export function setupBandstand(sg){
 const original=sg.tile(cx,cz).buildings.find(a=>abs(a.x-cx)<1&&abs(a.z-cz)<1&&a.type===5)
 if(original)original.flags|=1
 const frame={y:y0,inside:(x,z)=>{
    const u=(x-cx)*cos(rotation)+(z-cz)*sin(rotation),v=(x-cx)*sin(rotation)-(z-cz)*cos(rotation)
    return abs(u)<=8.063&&abs(v)<=8.063
 }}
 for(const u of [-5.927,5.927])for(const v of [-5.927,5.927])column(at(u,0,v),sg,.285)
 return frame
}
function baluster(k,A,B,count,up=1){
 const blend=(q,h=0)=>[A[0]*(1-q)+B[0]*q,A[1]+h,A[2]*(1-q)+B[2]*q]
 const bar=(a,b,r,c=post)=>k.rod(c,a,b,r,r,6)
 for(const h of [.175,.827,1.015])bar(blend(0,h),blend(1,h),h>1?.045:.026,h>1?teal:post)
 for(let j=0;j<=count;j++)bar(blend(j/count),blend(j/count,1.031),.042)
 if(up>=2)for(let j=1;j<=count*4;j++){
    const t=(j-.5)/(count*4)
    for(const d of [-.5,.5])bar(blend(t,.18),blend(t+d/(count*4),.815),.013)
 }
}
export function bandstand(root,k,tile,level){
 if(cx<tile.x||cz<tile.z||cx>=tile.x+256||cz>=tile.z+256)return
 const near=level>=2
 const box=(c,u,h,v,w,H,d)=>k.box(c,...at(u,h,v),w,H,d,rotation)
 const rod=(c,a,b,r,R=r,n=6)=>k.rod(c,a,b,r,R,n)
 // The square platform is carried on piles, recessed beneath the white
 // fascia. Each edge has a low perforated balustrade except at the bridge.
 box(0x525854,0,-.398,0,15.824,.297,15.824)
 box(plinth,0,-.144,0,16.039,.268,16.039)
 box(0xb5b3a9,0,-.03,0,15.883,.06,15.883)
 for(const a of [-1,1]){
   for(const b of [-1,0,1]){
     for(const [u,v] of [[a*6.72,b*6.72],...(b===0?[[0,a*6.72]]:[])]){
       rod(0x767970,at(u,-7,v),at(u,-.317,v),.311,.311,8)
       box(0x9d9e8e,u,-.559,v,.961,.475,.961)
     }
   }
   box(post,a*8.001,-.143,0,.113,.189,16.099)
   box(post,0,-.143,a*8.001,16.099,.189,.113)
 }
 if(level){
   for(const a of [-1,1])baluster(k,at(a*7.897,0,-7.897),at(a*7.897,0,7.897),8,level)
   baluster(k,at(-7.897,0,-7.897),at(7.897,0,-7.897),8,level)
   for(const s of [-1,1]){
     baluster(k,at(1.093*s,0,7.897),at(7.897*s,0,7.897),4,level)
     // The ornamental gate leaves are swung against the inside of the rail.
     box(post,s*1.084,.672,7.857,.162,1.34,.162)
     box(teal,s*1.084,1.371,7.857,.202,.061,.202)
     if(near){
       for(let i=0;i<7;i++){
         const u=s*(1.12+i*.14),h=1.348+.13*sin(i*PI/6)
         rod(post,at(u,.022,7.712),at(u,h,7.712),.018)
         if(i<6)rod(post,at(u,h,7.712),at(u+s*.14,1.348+.13*sin((i+1)*PI/6),7.712),.021)
       }
       for(const h of [.116,.662,1.118])rod(post,at(1.083*s,h,7.712),at(1.974*s,h,7.712),.027)
     }
   }
 }
 for(const a of [-1,1])for(const b of [-1,1]){
   const x=5.927*a,z=5.927*b
   box(post,x,1.713,z,.283,3.431,.283)
   box(0xb39780,x,.107,z,.417,.217,.417)
   box(teal,x,.242,z,.358,.064,.358)
   box(post,x,3.333,z,.485,.191,.485)
   if(level)for(const [u,v] of [[-a*1.446,0],[0,-b*1.446]]){
      rod(0xc0b6a8,at(x,2.562,z),at(x+u,3.371,z+v),.082)
      rod(teal,at(x,2.566,z),at(x+u*.5,3.371,z+v*.5),.052)
   }
 }
 // The vent gap between the two hipped roofs stays open to the sky.
 function tier(radius,cap,y,h,rings,crown){
   const plan=(face,t,r,H)=>{
     const q=(t*2-1)*r
     return face===0?at(q,H,r):face===1?at(r,H,-q):face===2?at(-q,H,-r):at(-r,H,q)
   }
   box(post,0,y-.063,0,2*radius,.156,2*radius)
   for(let i=0;i<4;i++){
     const A=plan(i,0,radius,y),B=plan(i,1,radius,y)
     rod(post,A,B,.124)
     for(let j=0;j<rings;j++){
       const t=j/rings,u=(j+1)/rings,r=radius+(cap-radius)*t,R=radius+(cap-radius)*u
       const Y=y+h*t,H=y+h*u
       k.face(clay,plan(i,0,r,Y),plan(i,1,r,Y),plan(i,1,R,H),plan(i,0,R,H),.83+.181*hash(i,j))
       if(near)rod(0xb36b4f,plan(i,0,r,Y-.019),plan(i,1,r,Y-.019),.042)
     }
     rod(0xd4815f,A,plan(i,0,cap,y+h),.107)
     if(near){
       const pieces=round(radius*9)
       for(let q=1;q<pieces;q++)rod(q%5?0xb86748:0xa65342,plan(i,q/pieces,radius,y+.025),plan(i,q/pieces,cap,y+h+.025),.036,.021,4)
     }
   }
   if(crown){
     box(0x62594f,0,y+h+.269,0,2*cap-.46,.589,2*cap-.46)
     for(const s of [-1,1])for(let j=-3;j<=3;j++){
       box(post,j*.611,y+h+.275,s*(cap-.19),.179,.563,.167)
       box(post,s*(cap-.19),y+h+.275,j*.611,.167,.563,.179)
     }
   }
 }
 tier(7.14,2.534,3.49,2.463,near?13:1,true)
 tier(3.124,.129,6.538,1.426,near?7:1,false)
 rod(0xe1dcd4,at(0,7.923,0),at(0,9.124,0),.102,.026,8)
 if(near){
   for(let i=0;i<14;i++){
      const v=-6.77+i*1.039
      box(0xccc7bb,0,3.301,v,13.96,.099,.144)
   }
   box(0x696965,0,3.269,0,13.93,.101,.184)
   box(0x65605a,0,3.265,0,.171,.111,13.97)
   for(const a of [-1,1])for(let i=-1;i<=1;i++){
     const x=i*3.61,z=a*6.848
     for(let j=-1;j<=1;j++)box(0x654732,x,.43,z+j*.134,3.09,.085,.121)
     for(const s of [-1,1])box(0x787874,x+1.18*s,.208,z,.167,.414,.352)
   }
 }
}
export function peirceShelter(k,f,y,level){
 const x=f.x,z=f.z
 const p=(a,r,h)=>[x+r*sin(a),y+h,z+r*cos(a)]
 const N=6,start=-.19
 for(let i=0;i<N;i++){
   const a=i/N*PI*2+start,b=(i+1)/N*PI*2+start
   k.rod(0x544535,p(a,3.786,-6),p(a,3.786,2.827),.155,.116,7)
   k.rod(0x5e4737,p(a,3.786,2.694),p(b,3.786,2.694),.123)
   k.face(0x8e4e36,p(a,4.397,2.763),p(b,4.397,2.763),p(0,0,4.911),null,i%2?.79:.93)
   k.rod(0xb27850,p(a,4.397,2.763),p(0,0,4.911),.079)
   if(level)k.rod(0x70432e,p(a,4.397,2.763),p(b,4.397,2.763),.081)
 }
}

