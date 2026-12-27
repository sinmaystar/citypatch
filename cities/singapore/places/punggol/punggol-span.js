// On the suspended walk the arch belongs to the continuous cable, not the
// walking surface. Slender hangers, cap plates and tension rods are separate.
import {hash} from '../../streets/kit.js'
import {tape} from '../barrage/barrage-finish.js'
import {box,blade} from '../botanic/botanic-kit.js'
import {P,D,A,B,H,landing} from './punggol-plan.js'
const {cos,sin,PI,min,max}=Math
const dark=0x372d28,steel=0x413f3a,splice=0x502e1f,timber=0x986541,wood=0x976449,shoe=0x654432,
 wire=0x535855,hardware=0x818784,stock=0xa47553,straight=0x4e4438,deck=[0x987052,0x8b654e,0x946f55,0x916849,0x89654e]
const C=(k,t,x,h,z,w,d,v)=>box(k,P,t,x,h,z,w,d,v)
function mast(k,v,s,lod){
 const f=v===A?1:-1,u=s*1.952,shoeY=H+.401,b=H+7.667
 function bar(col,x,y,z,w,h,d){C(k,col,u+x*s,y,v+z*f,w,h,d)}
 // Concrete plinth and bearing assembly up through the bronze collars.
 bar(0x8e8777,0,(H-.304)/2,0,.98,H+.494,1.194)
 bar(0xb4afa0,0,H+.149,0,.943,.143,1.101)
 bar(steel,0,H+.244,0,.802,.071,.93)
 bar(splice,0,shoeY,0,.742,.328,.869)
 for(const side of [-1,1]){
   const dv=side*.196*f
   k.rod(timber,P(u,shoeY,v+dv),P(u,b+.064,v+dv),.261,.247,10)
   if(lod)k.rod(0x48332b,P(u,b+.064,v+dv),P(u,b+.117,v+dv),.249,.213,10)
 }
 for(const dh of [.102,.678,2.218,3.655,5.193,6.608,7.131]){
   const h=shoeY+dh
   bar(shoe,0,h,0,.655,.168,.966)
   bar(splice,0,h+.092,0,.694,.045,.998)
   if(!lod)continue
   bar(dark,0,h-.082,0,.689,.044,.994)
   if(lod>1)for(const j of [-1,1])for(const b of [-1,1]){
      k.rod(hardware,P(u+.326*b,h,v+j*.21),P(u+.356*b,h,v+j*.21),.035,.035,6)
      bar(steel,j*.195,h,b*.498,.051,.064,.037)
   }
 }
 for(const o of [-1,1]){
   const z=v+o*.392
   blade(k,splice,P(u,H+4.326,z),P(u*.434,H+6.426,z),.167,.192)
   if(lod)blade(k,wood,P(u,H+4.398,z-.04),P(u*.434,H+6.471,z-.04),.061,.197)
   k.rod(steel,P(s*1.723,H+7.091,z),P(s*1.723,H+7.294,z),.129,.13,9)
 }
 if(lod){
   const out=u+s*1.028,a=H+4.378
   const st=P(u,a,v),elbow=P(out,a+.058,v)
   k.rod(dark,st,elbow,.043,.04,7)
   k.rod(dark,P(u,a-.667,v),elbow,.022,.022,6)
   k.rod(dark,elbow,P(out,a-.208,v),.026,.039,6)
   k.rod(tape,P(out,a-.389,v),P(out,a-.235,v),.134,.203,9)
   k.rod(dark,P(out,a-.278,v),P(out,a-.099,v),.272,.056,9)
 }
 const y=H+7.172
 for(const d of [-1,1]){
   const pt=P(u+d*.148,H+.362,v-f*7.136)
   k.rod(wire,P(s*1.742+d*.027,y,v),pt,.049,.043,7)
   if(lod){
      k.rod(steel,pt,P(u+d*.148,H+1.021,v-f*6.45),.081,.062,7)
      bar(0x9d9888,d*.148,H-.553,-7.136,.316,1.971,.631)
   }
 }
}
function lintel(k,v,lod){
 for(const a of [-1,1])mast(k,v,a,lod)
 for(const d of [-1,1]){
   C(k,wood,0,H+6.382,v+d*.321,5.147,.391,.269)
   C(k,splice,0,H+6.131,v+d*.321,4.795,.108,.201)
   C(k,dark,0,H+6.649,v+d*.321,5.122,.089,.301)
   const z=v+d*.495
   C(k,0x795039,0,H+6.212,z,1.302,.656,.126)
   C(k,0xb28661,0,H+6.212,z+d*.068,1.164,.528,.034)
   C(k,0x625147,0,H+6.206,z+d*.094,1.088,.458,.039)
   if(lod){
     // Little stamped wave motif on each side of the header.
     for(let n=0;n<3;n++){
        let p
        for(let i=0;i<=15;i++){
           const u=-.453+i*.0604
           const a=P(u,H+6.221+(n-1)*.098+.051*sin(u*10),z+d*.121)
           if(p)k.rod(0xceb08c,p,a,.013,.013,4)
           p=a
        }
     }
     const z1=v+d*.336
     for(const s of [-1,1])for(const r of [-1,1]){
        C(k,timber,s*1.04,H+6.371,z1+r*.146,.086,.592,.024)
        C(k,hardware,s*1.045,H+6.421,z1+r*.185,.046,.045,.057)
     }
   }
 }
}
function hanger(k,s,i,lod){
 const t=i/20,v=A+(B-A)*t,gy=landing(v)
 const h=H+7.178-5.84*(4*t*(1-t)),u=s*(1.738+.032*sin(t*PI))
 const p=P(u,h,v),g=P(s*1.693,gy-.091,v)
 if(lod){
    const next=P(u,h-.009,v-.071),end=P(u,h-.009,v+.071)
    k.rod(straight,next,end,.077,.077,8)
    k.rod(steel,p,P(u,h-.282,v),.038,.027,7)
    k.rod(steel,g,P(s*1.695,gy+.271,v),.048,.044,7)
    C(k,hardware,s*1.693,gy+.079,v,.112,.059,.096)
    C(k,steel,s*1.579,gy+.436,v,.084,1.362,.121)
    C(k,steel,s*1.569,gy+.092,v,.129,.274,.161)
    C(k,0x684731,s*1.565,gy+1.196,v,.181,.09,.147)
    C(k,0x352f28,s*1.569,gy+1.125,v,.152,.052,.172)
    if(i%4===2){
       C(k,steel,s*1.509,gy+.494,v,.092,.123,.164)
       C(k,tape,s*1.462,gy+.479,v,.018,.047,.093)
       C(k,steel,s*1.449,gy+.516,v,.058,.014,.122)
    }
    if(lod>1){
       for(let i=0;i<3;i++)C(k,hardware,s*1.52,gy+.097+i*.137,v,.031,.047,.051)
       C(k,steel,s*1.531,gy+.994,v,.181,.056,.071)
       C(k,splice,s*1.523,gy+.989,v,.162,.093,.083)
    }
 }
 k.rod(wire,g,p,.017,.016,5)
 return p
}
function stays(k,s,lod){
 let last
 for(let i=0;i<=20;i++){
   const cur=hanger(k,s,i,lod)
   if(last){
     k.rod(steel,last,cur,.044,.044,7)
     if(lod){
       k.rod(hardware,[last[0]+.037*s,last[1]+.038,last[2]],[cur[0]+.037*s,cur[1]+.038,cur[2]],.018,.018,5)
     }
   }
   last=cur
 }
}
function guard(k,s,v,w,lod){
 const at=(t,y,u)=>P(u*s,landing(t)+y,t)
 blade(k,steel,at(v,-.131,1.471),at(w,-.131,1.471),.123,.208)
 blade(k,splice,at(v,.043,1.517),at(w,.043,1.517),.117,.116)
 blade(k,wood,at(v,1.179,1.556),at(w,1.179,1.556),.169,.126)
 if(!lod)return
 blade(k,steel,at(v,1.101,1.556),at(w,1.101,1.556),.11,.047)
 k.rod(0x73452e,at(v,.99,1.438),at(w,.99,1.438),.049,.049,8)
 // Ten close-spaced guard wires with the round timber handrail above.
 if(lod===2)for(let i=0;i<10;i++){
    const h=.171+i*.092
    k.rod(i%3?wire:0x6c6b62,at(v,h,1.583),at(w,h,1.583),.008,.008,4)
 }
}
export function suspended(k,lod){
 for(const v of [A,B])lintel(k,v,lod)
 for(const s of [-1,1])stays(k,s,lod)
 const points=[0,...Array.from({length:21},(_,i)=>A+(B-A)*i/20),D]
 for(let j=1;j<points.length;j++){
    const v=points[j-1],w=points[j]
    for(const s of [-1,1]){
       guard(k,s,v,w===D?D-1.069:w,lod)
       if(lod)blade(k,dark,P(s*.649,landing(v)-.155,v),P(s*.649,landing(w)-.155,w),.127,.169)
    }
    if(lod&&j<points.length-1){
       C(k,0x373832,0,landing(w)-.207,w,3.533,.137,.169)
       C(k,steel,0,landing(w)-.278,w,3.537,.018,.221)
    }
    blade(k,0x3c3026,P(0,landing(v)-.085,v),P(0,landing(w)-.085,w),3.112,.045)
    const n=lod===2?Math.round((w-v)/.147):1
    for(let i=0;i<n;i++){
       const a=v+(w-v)*i/n,b=v+(w-v)*(i+1)/n,mid=(a+b)*.5
       const col=lod===2?deck[Math.floor(hash(a,b)*deck.length)]:0x89634a
       const r=lod?.0045:.0
       blade(k,col,P(0,landing(a+r)-.036,a+r),P(0,landing(b-r)-.036,b-r),3.021,.072)
       if(lod===2&&i%2===0)for(const s of [-1,1]){
          C(k,0x624739,1.327*s,landing(mid)+.001,mid,.025,.004,.022)
       }
    }
 }
 // Fixed connection at the south end with side posts on the walk to the stairs.
 for(let i=1;i<=5;i++)for(const s of [-1,1]){
    const v=B+(D-1.069-B)*i/5
    C(k,steel,s*1.577,H+.539,v,.101,1.156,.126)
    C(k,shoe,s*1.569,H+.106,v,.151,.229,.164)
    if(lod)C(k,steel,s*1.524,H+.994,v,.181,.056,.071)
 }
 if(lod)for(const v of [B+3.016,D-1.921]){
    C(k,0xadab9c,0,(H-1.3)/2,v,2.833,H+.721,.334)
    C(k,0x9d998c,0,H-.303,v,3.155,.309,.594)
 }
}
