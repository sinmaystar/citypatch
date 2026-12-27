import * as T from 'three'
import {batch} from '../../../../src/models/structures/batch.js'
const navy=0x233747,dark=0x172939,steel=0x758a97,iron=0x425969,silver=0x9db0bb,
 white=0xe7e6d9,amber=0xf9ac33,foam=0x6ee7e2,red=0xe0512b,pi=Math.PI,sides=[-1,1]

// Chamfered gallery corners and reverse-raked bridge windows carry the
// reflected sky to the short ends. All panels are batched with the hull.
function bridge(b,d,glass,x,z,h,w,depth) {
 const {face,box}=b
 function outline(y,over) {
   const a=w/2+over,k=depth/2+over,r=.96+over*.21
   return [[-a+r,-k],[a-r,-k],[a,-k+r],[a,k-r],[a-r,k],[-a+r,k],[-a,k-r],[-a,-k+r]].map(([dx,dz])=>[x+dx,y,z+dz])
 }
 let last=outline(h,-.71)
 for(const [y,over,tint] of [[.37,.32,navy],[.59,.32,silver],[.67,-.15,dark],
   [1.15,-.15,iron],[1.23,-.12,navy],[2.52,.32,0x154457],[2.61,.39,navy],[2.91,.46,white],[3.06,.35,iron]]){
  const top=outline(h+y,over)
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   if(y!==2.52){
    face(tint,last[i],top[i],top[j],last[j]);continue
   }
   const n=Math.ceil(Math.hypot(top[i][0]-top[j][0],top[i][2]-top[j][2])/1.28)
   function p(u,f){
    return [0,1,2].map(k=>{
     const a=last[i][k]+(last[j][k]-last[i][k])*u/n
     return a+(top[i][k]+(top[j][k]-top[i][k])*u/n-a)*f
    })
   }
   for(let k=0;k<n;k++){
    const tone=k%3===1?0x427e92:0x356d84
    glass.face(0x1d3f54,p(k,0),p(k,.37),p(k+1,.37),p(k+1,0))
    glass.face(tone,p(k,.37),p(k,.84),p(k+1,.84),p(k+1,.37))
    glass.face(0x90bec6,p(k,.84),p(k,.91),p(k+1,.91),p(k+1,.84))
    face(dark,p(k,.91),p(k,1),p(k+1,1),p(k+1,.91))
    b.bar(navy,p(k,-.023),p(k,1),.133,true)
   }
  }
  last=top
 }
 face(silver,...last.reverse())
 // A narrow railed maintenance gallery wraps the raked windows.
 const edge=outline(h+.62,.35)
 for(let i=0;i<8;i++){
  const a=edge[i],c=edge[(i+1)%8]
  const steps=Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])/1.45)
  for(const dy of [.32,.72])d.bar(steel,[a[0],a[1]+dy,a[2]],[c[0],c[1]+dy,c[2]],.057,true)
  for(let k=0;k<steps;k++){
    const u=k/steps
    d.box(iron,a[0]*(1-u)+u*c[0],h+.974,a[2]*(1-u)+u*c[2],.077,.786,.077)
  }
 }
 // Beneath the cantilever, retain sculpted fasciae and rain gutters.
 for(const s of sides){
  for(const u of [-.31,0,.31]){
   d.bar(steel,[x+w*u,h-1.13,z+s*(depth/2-1.01)],[x+w*u,h+.45,z+s*(depth/2+.26)],.29,true)
  }
  for(let k=-4;k<=4;k++)d.box(steel,x+k*w*.0975,h+.875,z+s*(depth/2-.12),w*.093,.26,.061)
  b.box(0xd6d7cf,x,h-.12,z+s*(depth/2-1.17),w-.7,.15,.39)
 }
}
function shipNo(b,x,y,z,rotation,s) {
 b.frame(x,y,z,rotation,()=>{
   // Stencilled 27 echoes the launch end, oriented on all three faces.
   for(const [offset,tint,extra] of [[.059,navy,.063],[.101,white,0]]){
    for(const [u,v,w,h] of [
      [-.87,1.27,1.34,.34],[-.375,.67,.35,1.24],[-.87,0,1.34,.34],[-1.37,-.63,.34,1.26],[-.87,-1.265,1.34,.34],
      [.93,1.27,1.37,.34],[1.41,.73,.36,.76],[.72,-.895,.36,1.07]
    ])b.box(tint,u*s,v*s,offset,(w+extra)*s,(h+extra)*s,.025)
    b.box(tint,1.066*s,-.036*s,offset,(.346+extra)*s,1.285*s,.024,0,0,-.604)
   }
  })
}
function aerial(b,x,y,z,r){
 // Rounded radome made from three tapered fairings.
 b.cyl(iron,x,y+.26*r,z,.86*r,.65*r,r*.55,12)
 b.cyl(white,x,y+.93*r,z,r,.94*r,r*.84,14)
 b.cyl(silver,x,y+1.34*r,z,1.01*r,1.01*r,r*.079,14)
 b.cyl(white,x,y+1.52*r,z,.89*r,1.003*r,r*.31,14)
 b.cyl(white,x,y+1.87*r,z,.64*r,.89*r,r*.39,14)
 b.cyl(white,x,y+2.15*r,z,.32*r,.64*r,r*.17,14)
}
function service(d,x,z,rot){
 d.frame(x,4.5,z,rot,()=>{
  d.box(navy,0,1.37,.09,1.81,2.78,.18)
  d.box(silver,0,1.39,.171,1.57,2.51,.09)
  d.box(steel,0,1.378,.226,1.37,2.29,.081)
  d.box(navy,0,1.91,.268,.98,.48,.087)
  d.box(0x4b8a97,0,1.89,.32,.84,.35,.012)
  for(const v of [.58,.79,1,1.21])d.box(iron,0,v,.293,1.12,.064,.074)
  for(const v of [.48,1.38,2.26])d.box(navy,-.723,v,.266,.19,.16,.132)
  d.box(dark,.51,1.34,.328,.22,.09,.12)
  d.box(amber,0,2.94,.15,.78,.17,.12)
  d.box(navy,0,3.53,.32,1.84,.157,.81)
  d.glow(()=>d.box(0xffd57a,0,3.432,.56,1.32,.071,.21))
 })
}
function tug(d,x,z){
 // A recessed tow carriage parked on the service side of the island.
 d.frame(x,4.5,z,0,()=>{
   d.box(navy,0,.36,0,3.9,.42,1.85)
   d.box(amber,0,.625,0,3.97,.37,1.89)
   d.box(0xdd7633,0,.89,0,3.87,.12,1.85)
   d.box(iron,.57,1.04,0,1.7,.23,1.8)
   d.box(amber,.56,1.19,0,1.66,.17,1.79)
   d.box(navy,-.32,1.22,-.34,.21,.58,.67)
   d.box(navy,-.68,.99,-.34,.65,.22,.67)
   d.bar(iron,[-1.21,.79,-.29],[-.95,1.25,-.29],.065)
   d.hoop(navy,-.94,1.26,-.29,.21,.041,1.1,0)
   d.cyl(iron,.37,1.58,-.81,.047,.047,1.12,8)
   d.glow(()=>d.cyl(amber,.37,2.15,-.81,.094,.12,.16,8))
   for(const s of sides){
    d.box(iron,1.96*s,.43,0,.19,.21,1.78)
    d.box(navy,0,.665,s*.96,.87,.29,.043)
    for(let i=-1;i<=1;i++)d.box(white,i*.25,.67,s*.995,.13,.26,.034,0,0,-.42)
    for(const side of sides){
     d.cyl(0x1b2630,1.27*s,.362,.884*side,.36,.36,.23,12,pi/2)
     d.cyl(steel,1.27*s,.362,1.005*side,.194,.194,.056,12,pi/2)
     d.cyl(navy,1.27*s,.362,1.043*side,.097,.097,.04,8,pi/2)
     d.box(white,1.994*s,.71,side*.61,.064,.109,.29)
    }
   }
 })
}

export function superstructure(root,b,d,block){
 const {box,bar,cyl}=b
 box(steel,-35,7.95,201,13,6.9,6.02)
 block(-35,201,6.5,3,4.5,11.4)
 for(const [h,depth,tint] of [[4.9,.8,iron],[5.42,.24,red],[9.61,.43,navy],[10.2,.21,white]]){
   box(tint,-35,h,201,13.17,depth,6.16)
 }
 for(const s of sides){
   shipNo(b,-34.8,7.52,201+s*3.02,s===1?0:pi,1.04)
   service(d,-30.33,201+s*3,s===1?0:pi)
   d.frame(-39,6.96,201+s*3.02,s===1?0:pi,()=>{
    d.box(navy,0,0,.09,3.17,2.42,.19)
    for(let i=-5;i<=5;i++)d.box(iron,0,i*.193,.23,2.98,.104,.151,.23)
    for(const u of [-1,0,1])d.box(silver,u*.87,0,.3,.081,2.33,.073)
    d.box(amber,0,1.45,.114,1.48,.31,.092)
   })
   for(const x of [-40.96,-37.1,-32.79,-29])d.cyl(iron,x,7.91,201+s*3.13,.082,.082,6.82,7)
  d.frame(-32.107,4.5,201+s*3.14,s===1?0:pi,()=>{
   for(const r of sides)d.box(steel,r*.344,3.34,.055,.072,6.68,.107)
   for(let i=0;i<16;i++)d.box(i%4===0?amber:silver,0,.28+i*.408,.082,.754,.072,.069)
  })
  for(const dx of [-5.16,-3.74,0,2.8,4.36]){
   d.box(iron,-35+dx,10.33,201+s*3.237,.83,.43,.41)
   for(let j=-1;j<=1;j++)d.glow(()=>d.box(0xffda83,-35+dx+.233*j,10.3,201+s*3.458,.177,.22,.058))
  }
 }
 service(d,-41.5,201,-pi/2)
 shipNo(b,-28.5,7.51,201,pi/2,.96)
 for(const s of sides){
   const z=201+s*2.71
   box(iron,-28.47,7.9,z,.22,6.74,.21)
   d.cyl(navy,-28.25,8,z,.102,.102,6.53,8)
   for(let k=0;k<4;k++)d.cyl(amber,-28.25,5.85+k*1.11,z,.134,.134,.13,8)
 }
 // Two stepped galleries. The cabin is offset towards the bow.
 const glass=batch()
 bridge(b,d,glass,-35.51,201,10.51,13.65,7.69)
 block(-35.51,201,7.17,4.13,10.71,13.57)
 box(iron,-37.03,13.76,201,8.4,.81,5.37)
 bridge(b,d,glass,-37.03,201,13.87,9.77,6.19)
 glass.finish(root,'South Cape • Bridge glazing')
 block(-37.03,201,5.17,3.43,13.57,16.93)
 for(const s of sides){
  aerial(b,-30.27,13.57,201+s*2.24,.965)
  block(-30.27,201+s*2.24,.97,.97,13.57,15.75)
  box(navy,-39.67,17.13,201+s*2.29,2,.36,1.94)
  aerial(b,-39.67,17.32,201+s*2.29,.764)
  d.cyl(iron,-40.84,18.75,201+s*2.39,.047,.081,3.65,7)
  d.glow(()=>d.ball(s<0?foam:red,-40.84,20.64,201+s*2.39,.119))
  block(-39.8,201+s*2.28,1.25,.98,16.93,20.6)
 }
 // The mast equipment bay, ventilators, whip antennas and radio stays.
 for(const s of sides){
  d.box(navy,-35.32,17.54,201+s*2.17,3.51,.82,.095)
  for(let k=0;k<4;k++)d.box(steel,-35.32,17.25+k*.18,201+s*2.267,3.25,.084,.13)
  for(let k=0;k<5;k++)d.box(iron,-36.76+k*.72,17.54,201+s*2.36,.068,.86,.111)
  for(const x of [-31.73,-28.78]){
   d.cyl(iron,x,14.67,201+s*3.24,.037,.066,2.56,6)
   d.cyl(white,x,16.65,201+s*3.24,.021,.032,1.58,6)
   d.bar(iron,[x,16.45,201+s*3.24],[-35.2,20.4,201+s*3.72],.025,true)
  }
  for(const r of sides){
   d.bar(steel,[-35.22+r*.58,20.82,201+s*4.55],[-35.22+r*.58,20.82,201+s*.72],.035,true)
   for(let j=0;j<4;j++)d.box(iron,-35.22+r*.58,20.71,201+s*(1.12+j*1.14),.045,.48,.047)
  }
 }
 box(iron,-35.32,17.52,201,3.99,1.25,4.3)
 box(white,-35.32,18.18,201,4.21,.14,4.45)
 box(navy,-35.3,18.31,201,4.34,.18,4.59)
 // Tapered lattice, spreaders, safety rails and a revolving array.
 for(const s of sides){
  for(const r of sides){
   bar(steel,[-35.22+s*1.28,18.31,201+r*1.22],[-35.22+s*.51,22.91,201+r*.52],.114)
   for(let k=0;k<3;k++){
    const y=18.31+k*1.54,a=1.28-k*.26,v=1.22-k*.23
    d.bar(iron,[-35.22+s*a,y,201+r*v],[-35.22-s*(a-.26),y+1.54,201+r*(v-.23)],.05)
    d.bar(iron,[-35.22+s*a,y,201+r*v],[-35.22+s*(a-.26),y+1.54,201-r*(v-.23)],.05)
   }
  }
  bar(iron,[-35.22,18.5,201+s*1.17],[-35.22,20.47,201+s*3.7],.148)
  bar(iron,[-35.22,22.5,201+s*.61],[-35.22,20.47,201+s*4.19],.049)
  d.cyl(white,-35.22,21.04,201+s*4.37,.19,.19,1.03,8)
  d.glow(()=>d.ball(red,-35.22,21.68,201+s*4.37,.149))
  for(const r of sides)d.box(steel,-35.22+r*.53,20.82,201+s*2.87,.054,.06,3.51)
 }
 box(navy,-35.22,20.45,201,1.28,.25,9.41)
 box(steel,-35.22,22.93,201,2.16,.29,4.02)
 cyl(navy,-35.22,23.26,201,.41,.54,.54)
 block(-35.22,201,1.81,2.72,16.93,24.87)
 block(-35.22,201,.73,4.52,20.13,21.59)
 const scanner=new T.Group(),array=batch()
 scanner.name='South Cape • Search radar'
 root.add(scanner);scanner.position.set(-35.22,24.05,201)
 array.box(navy,0,0,0,.68,1.25,5.09)
 for(const s of sides){
   array.box(iron,s*.34,0,0,.13,1.08,4.98)
   array.box(steel,s*.42,0,0,.074,.77,4.8)
   for(let i=-6;i<=6;i++)array.box(navy,s*.465,0,.36*i,.04,.71,.056)
 }
 array.finish(scanner,'South Cape • Radar')
 tug(d,-44.68,201.33)
 block(-44.68,201.33,2.025,1.03,4.5,5.76)
 return t=>{scanner.rotation.y=t*.84}
}
