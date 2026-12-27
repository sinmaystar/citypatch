import {P,centre,width,pods,bridgeLevel,row} from './barrage-plan.js'
import {tau,mix} from '../../streets/kit.js'
import {blade,box} from '../botanic/botanic-kit.js'
import {deck,tape} from './barrage-finish.js'
const {min,max,hypot,sin,cos,abs,ceil,PI}=Math
const metal=0x858f8d,rail=0xabb2ad,white=0xe6e6df
const at=(u,h,v)=>P(u,bridgeLevel(u)+h,v+centre)
const add=(p,h)=>[p[0],p[1]+h,p[2]]
export function parapet(k,A,B,level,green=false){
 const d=hypot(A[0]-B[0],A[2]-B[2])
 if(d<.001)return
 const foot=green?.129:.197
 blade(k,green?0xa6aca5:0xacaaa2,add(A,foot/2),add(B,foot/2),green?.168:.327,foot)
 const start=add(A,1.201),end=add(B,1.201)
 if(level<2){
   blade(k,rail,start,end,.061,.073)
   if(level)blade(k,metal,add(A,.567),add(B,.567),.052,.047)
 }else{
   k.rod(rail,start,end,.04,.04,8)
   const n=green?4:5
   for(let i=0;i<n;i++){
      const y=mix(.344,1.025,i/(n-1))
      k.rod(i===n-1?rail:metal,add(A,y),add(B,y),green?.016:.022,green?.016:.022,4)
   }
 }
 if(!level)return
 const n=ceil(d/(green?1.98:1.812))
 for(let i=0;i<n;i++){
    const p=row(A,B,i/n)
    k.box(metal,...add(p,.644),.058,1.081,.058,P.angle)
    if(level===2)k.box(0x596561,...add(p,foot+.018),.133,.035,.122,P.angle)
 }
}
function sail(k,u,level){
 const h=bridgeLevel(u),v=centre-8.015
 const e=(x,y,z)=>P(u+x,h+y,v+z)
 // Round concrete aprons are extended below the water rather than
 // resting on the interpolated seabed. Each saddle has four high points.
 const N=level===2?28:14
 for(let j=1;j<=N;j++){
   const a=(j-1)*tau/N,b=j*tau/N
   const p=(a,r,z)=>e(cos(a)*r,z,sin(a)*r)
   k.face(0xb5b5ad,p(a,4.851,-h-.64),p(b,4.851,-h-.64),p(b,4.851,.09),p(a,4.851,.09),.857)
   k.face(0x6a7974,p(a,4.866,-.173),p(b,4.866,-.173),p(b,4.866,-.031),p(a,4.866,-.031))
   k.face(deck,p(a,4.851,.09),p(b,4.851,.09),e(0,.09,0))
   if(j>N*.48||j<N*.05||sin((a+b)*.5)<.53){
     k.rod(rail,p(a,4.751,1.189),p(b,4.751,1.189),.036)
     if(level===2){
       k.rod(metal,p(a,4.751,.097),p(a,4.751,1.197),.025)
       k.rod(metal,p(a,4.751,.57),p(b,4.751,.57),.021)
     }
   }
 }
 box(k,P,0x687780,u,h+1.45,v,5.712,2.71,5.624)
 box(k,P,0xb7beb7,u,h+.471,v,5.851,.665,5.701)
 box(k,P,0xd4d5cd,u,h+2.932,v,6.051,.287,5.903)
 for(const side of [-1,1]){
   for(const x of [-2.849,2.851]){
      k.rod(white,e(x,.107,side*2.906),e(x*.977,3.397,side*2.801),.096)
   }
   if(level){
      box(k,P,0x435652,u,h+1.736,v+side*2.838,5.259,1.77,.074)
      box(k,P,0x435652,u+side*2.871,h+1.736,v,.067,1.77,5.06)
      for(let j=-3;j<=3;j++){
        box(k,P,metal,u+j*.871,h+1.736,v+side*2.89,.062,1.835,.061)
        box(k,P,metal,u+side*2.911,h+1.736,v+j*.838,.071,1.858,.064)
      }
      if(level===2)for(let j=0;j<13;j++){
        box(k,P,0xb9c1bc,u,h+.932+j*.142,v+side*2.914,5.248,.038,.112)
        box(k,P,0x9caaa7,u+side*2.949,h+.932+j*.142,v,.136,.038,5.071)
      }
   }
 }
 const cloth=(s,t)=>{
   const d=1.-t*t,w=1.-s*s
   return e(6.064*s*(1.-.149*d),4.607+1.31*s*t-.897*(w+d)*.5+.26*w*d,3.341+t*(6.641-.898*w))
 }
 for(const side of [-1,1]){
   // The light frame stands clear of the cycleway on both kerbs.
   for(const l of [-1,1]){
     const point=l>0?at(u+side*4.698,0,4.184):e(side*3.6,.08,-1.855)
     const joint=cloth(side,l)
     const stub=l>0?at(u+side*4.816,2.657,4.187):e(side*3.916,2.794,-1.912)
     k.rod(0x838c87,point,stub,.122,.082,7)
     k.rod(white,stub,joint,.088,.068,7)
     k.rod(rail,stub,cloth(side*.41,l),.059,.042,6)
     if(level)k.rod(0x7f898b,stub,cloth(side,l*.38),.042,.037,6)
   }
   if(level){
     const glow=at(u+side*4.77,2.624,3.996)
     k.box(0x566360,...glow,.639,.103,.389,P.angle)
     k.box(tape,...add(glow,-.062),.564,.04,.286,P.angle)
   }
 }
 const steps=level===2?14:level?8:4
 for(let i=1;i<=steps;i++){
    const s=2*(i-1)/steps-1,S=2*i/steps-1
    for(let j=1;j<=steps;j++){
       const t=2*(j-1)/steps-1,T=2*j/steps-1
       const a=cloth(s,t),b=cloth(S,t),c=cloth(S,T),d=cloth(s,T)
       k.face(0xe9e8df,a,b,c,d,1.037-.035*sin(i*PI/steps))
       if(!level)continue
       if(i===1||i===steps/2+1||level===2&&i%3===0)
          k.rod(i===1?rail:white,add(a,-.031),add(d,-.031),i===1?.044:.019)
       if(i===steps)k.rod(rail,b,c,.039)
       if(j===1||j===steps)k.rod(rail,j===1?a:c,j===1?b:d,.043)
    }
 }
}
const alphabet={
 A:[[0,4],[0,1],[1,0],[2,1],[2,4],null,[0,2.1],[2,2.1]],
 E:[[2,0],[0,0],[0,4],[2,4],null,[0,2],[1.61,2]],
 H:[[0,0],[0,4],null,[0,2],[2,2],null,[2,0],[2,4]],
 S:[[2,0],[.22,0],[0,.4],[0,1.68],[.22,2],[1.78,2],[2,2.21],[2,3.68],[1.767,4],[0,4]],
 D:[[0,0],[0,4],[1.224,4],[2,3],[2,1],[1.224,0],[0,0]],
 L:[[0,0],[0,4],[2,4]],
 O:[[0,.6],[.431,0],[1.593,0],[2,.6],[2,3.512],[1.583,4],[.431,4],[0,3.512],[0,.6]],
 P:[[0,4],[0,0],[1.606,0],[2,.416],[2,1.65],[1.581,2],[0,2]]
}
function slow(k,u,sign){
 const c=0xf3eee1
 for(const [name,start] of [['AHEAD',2.124],['SLOPE',0]])for(let i=0;i<name.length;i++){
   let last
   for(const p of alphabet[name[i]]){
      if(!p){last=null;continue}
      const x=at(u+sign*(start-p[1]*.298),.014,sign*(-1.471+i*.612+p[0]*.247))
      if(last)blade(k,c,last,x,.071,.003)
      last=x
   }
 }
 for(let i=0;i<4;i++){
    const s=u+sign*(4.124+1.388*i)
    for(const side of [-1,1])blade(k,0xebe0a9,at(s,.014,side*2.731),at(s-1.193*sign,.014,side*.024),.133,.006)
 }
}
export function bridge(k,data,level){
 const {lane}=data
 for(let i=1;i<lane.length;i++){
   const l=lane[i-1],r=lane[i]
   const plane=(c,h,t,T)=>k.face(c,at(l,h,t),at(l,h,T),at(r,h,T),at(r,h,t))
   plane(deck,0,-width,width)
   plane(0x6f7d79,-.731,-width,width)
   for(const s of [-1,1]){
      const v=width*s
      k.face(0xa9a9a3,at(l,0,v),at(r,0,v),at(r,-.737,v),at(l,-.737,v))
      blade(k,0x829093,at(l,-.353,v),at(r,-.353,v),.235,.163)
      parapet(k,at(l,0,v),at(r,0,v),level)
      if(level)plane(0xac3029,.011,s*3.516,s*3.643)
      if(level===2){
         plane(0xe9e5d9,.011,s*3.687,s*3.751)
         for(let j=0;j<15;j++){
           const t=s*(3.969+j*.0159)
           plane(j%2?0x989b95:0x7c8581,.01,t,t+s*.0161)
         }
      }
   }
   for(const v of [-3.1,3.1])blade(k,0x677579,at(l,-1.045,v),at(r,-1.045,v),.653,.843)
 }
 for(const u of pods)sail(k,u,level)
 for(let i=0;i<=pods.length;i++){
   const c=i?pods[i-1]:80.24,d=i===pods.length?385.71:pods[i],u=(c+d)*.5
   const y=min(bridgeLevel(c),bridgeLevel(d))-1.178
   const bend=bridgeLevel(d)-bridgeLevel(c)
   const L=d-c
   box(k,P,0xa1a6a2,u,(y-1.105)*.5,centre-2.61,L+.02,y+1.105,1.011)
   for(const v of [1.14,-3.61]){
      k.rod(0x999d92,at(c,-bridgeLevel(c)-2.148,v),at(c,-.636,v),1.339,1.289,12)
   }
   for(const v of [-4.15,-.62]){
      blade(k,0x929995,at(c,-1.648,v),at(d,-1.648,v),.739,.655)
      if(level)blade(k,0x51635e,at(c,-1.954,v),at(d,-1.954,v),.811,.195)
   }
 }
 if(level){slow(k,147,-1);slow(k,328,1)}
}
