// Cooling plants, roof terraces and facade shading.
// Inferred mechanical layout. The rooftop pool's 12 m length follows IHG.
import {stone,window,polished,bronze,lamp,tile,basalt,shutter,fabric,plant,black,cream,porcelain,steel,lamplight} from './orchard-kit.js'
const {min,max,sin,cos,PI}=Math
export function plantFloor(f,x,y,depth,w,d,n=3){
  const g=f.sub(x,y,-depth)
  g.batch=f.ctx.main
  g.box(0x716f69,0,.048,0,w,.095,d,basalt)
  g.box(0x4f5350,0,.128,0,w-.564,.094,d-.767,shutter)
  const s=(w-1)/n
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*s
    g.box(0x9b9b93,u,.849,0,s*.782,1.391,d*.695)
    g.box(0x798687,u,1.626,0,s*.816,.181,d*.739,polished)
    for(const side of [-1,1]){
       g.panel(0x3c4949,u,.861,side*(d*.349+.012),s*.69,.946,shutter)
       const z=side*d*.161
       const r=min(s*.217,d*.129)
       g.rod(0x4e585a,[u,1.709,z],[u,1.919,z],r*1.152,r*1.081,8)
       g.rod(0x272e2f,[u,1.922,z],[u,1.951,z],r,r,8,shutter)
       g.box(0x727976,u,1.977,z,r*1.56,.031,.211)
    }
  }
  for(const side of [-1,1]){
     const z=side*d*.422
     g.box(0x858a85,0,.547,z,w-.246,.551,.296,polished)
     for(let i=0;i<w-1;i+=1.358)g.box(0x454849,-w*.5+.613+i,.508,z,.063,.696,.433)
  }
  for(let i=0;i<4;i++)g.box(0xc3c3be,-w*.5+.36+i*.132,.132,d*.75,.113,.214,d*.548,polished)
}
export function hotelPool(f){
   const g=f.sub(55.161,74.337,-13.36)
   g.batch=f.ctx.main
   g.box(0xe6ddcf,0,.082,0,25.774,.161,19.883,tile)
   g.box(0x314850,0,.186,0,12.383,.065,7.446)
   g.box(0x359497,0,.227,0,12.002,.019,7.016,12)
   for(const side of [-1,1]){
      const x=side*6.369
      g.box(0xeee6d7,x,.242,0,.587,.194,8.16)
      g.box(0xeee6d7,0,.242,3.786*side,12.207,.194,.531)
      for(let i=0;i<6;i++){
         const p=(i-2.5)*1.761
         g.box(0x514133,p,.316,5.863*side,.822,.31,2.097)
         g.box(cream,p,.498,5.863*side,.836,.086,2.114,fabric)
         g.box(0xe2b65e,p,.617,6.601*side,.686,.209,.427,fabric)
      }
      for(let i=0;i<3;i++){
         const p=(i-1)*3.579
         const u=side*8.614
         g.rod(0x644a37,[u,.163,p],[u,2.478,p],.046,.046,7)
         g.rod(0xf8f1dc,[u,2.127,p],[u,2.514,p],1.473,.172,9,fabric)
         g.rod(0x624633,[u,.165,p],[u,.946,p],.051,.051,7)
         g.rod(cream,[u,.889,p],[u,.936,p],.536,.536,9,stone)
      }
   }
   for(const i of [-1,1]){
      g.box(0xe2dfcf,0,.647,i*9.697,25.813,1.121,.489,stone)
      g.box(0x505653,0,1.219,i*9.681,25.876,.062,.51,polished)
      g.box(0xe2dfcf,i*12.601,.683,0,.531,1.232,19.756)
      for(let j=0;j<10;j++){
        const p=(j-4.5)*1.635
        const x=i*11.836
        g.rod(0x595447,[x,.166,p],[x,.767,p],.462,.548,8,stone)
        g.rod(0x425435,[x,.754,p],[x,1.426,p],.617,.438,7,plant)
      }
   }
}
export function oriel(g,lo,hi,w,n){
 const h=hi-lo,y=(hi+lo)*.5
 const span=w*.947,d=1.137
 for(const side of [-1,1]){
    const step=span*.122
    const k=g.sub((span*.5-step*.5)*side,0,d*.5,-side*Math.atan2(d,step))
    k.box(cream,0,y,0,Math.hypot(step,d),h,.177)
    g.box(porcelain,(span*.5-step)*side,y,d,.111,h,.347)
 }
 const v=span*.756
 g.panel(0x56747a,0,y,d,v,h,window,2,n)
 g.box(0x323938,0,y,d+.033,.045,h,.083)
 for(let j=0;j<n;j++){
    const h0=lo+j*h/n
    g.box(cream,0,h0+.382,d,v+.091,.783,.345)
    g.box(porcelain,0,h0+.113,d+.128,v+.143,.287,.391)
 }
}
export function lobbyShade(f){
 const w=f.length
 f.batch=f.ctx.main
 for(let i=0;i<13;i++){
    const u=w*(i+.5)/13
    // Horizontal champagne-coloured brises-soleil above the arcade.
    if(i!==6&&i!==7){
       for(let j=0;j<13;j++){
          const y=6.202+j*.455
          f.box(j%3===2?0x8f7759:0xad9473,u,y,2.483,w/13+.015,.157,.394,bronze)
       }
    }
    f.box(0x776655,i*w/13,9.382,2.495,.164,6.61,.286,bronze)
 }
 f.box(0x79624b,w*.5,12.615,2.446,w+.322,.394,1.116,bronze)
 f.box(0xe1d7ba,w*.5,12.767,3.002,w+.474,.277,.197)
 for(const side of [-1,1]){
    const u=w*.531+side*8.488
    const [a,_,b]=f.pt(u,0,7.774)
    const k=f.ctx.sg.land(a,b)-f.y
    f.rod(0x9b8263,[u,k,7.774],[u,5.516,7.774],.311,.281,12,bronze)
    f.solid(u,(k+5.49)*.5,7.774,.557,5.49-k,.557)
    f.rod(0x4d4b45,[u,k+.138,7.774],[u,k+.571,7.774],.326,.32,12,basalt)
 }
 f.box(0x262726,w*.531,9.537,2.784,11.814,6.41,.491,basalt)
 f.sign(w*.531,10.337,3.088,8.989,3.277,'voco',2,0xffdb80)
 f.sign(w*.531,8.097,3.088,10.832,.627,'O R C H A R D     S I N G A P O R E',1)
}
