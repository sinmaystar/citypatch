import {gableRise,upsweep} from './pitch.js'
import {lightKind,M,paint} from './finishes.js'

const green=paint(0x466d51,1.46,3,.42,lightKind.roof)
const grey=paint(0x625f55,.44,3,.29)
const clay=paint(0x989996,.217,4,.272)
const brick=paint(0x8b8b88,.4,1,.115)
const coping=paint(0xaaa7a0,.462,3,.195)
const clayDisc=paint(0xffdaff,.34,M.terminal.layer,.134)
const conductor={...M.metal,lamp:lightKind.conductor}
const tileCap=paint(0x55794e,2.07,0,.29,lightKind.ridge)
const hip=paint(0x587451,2.46,0,.38,lightKind.ridge)

function crest(g,a,b,r,p){
 g.rod(a,b,r,p,g.level>=1?6:4,r,false)
}

function beast(g,[x,y,z],scale,p){
 const a=(u,v,w)=>[x+u*scale,y+v*scale,z+w*scale]
 g.rod(a(-.08,.11,-.08),a(.11,.19,.11),.1*scale,p,5,.08*scale,false)
 g.rod(a(.06,.1,.06),a(.09,.31,.09),.057*scale,p,4,.085*scale,false)
 g.rod(a(.09,.3,.09),a(.18,.26,.18),.074*scale,p,4,.045*scale,false)
 g.rod(a(-.05,.07,-.05),a(-.14,.26,-.14),.067*scale,p,4,.02*scale,false)
}

function chime(g,[x,y,z]){
 g.rod([x,y,z],[x,y-.29,z],.015,M.metal,4,.015,false)
 g.rod([x,y-.26,z],[x,y-.46,z],.061,M.bronze,6,.14,false)
 g.rod([x,y-.46,z],[x,y-.59,z],.017,M.metal,4,.034,false)
}

function gable(batch,site,w,d,bottom,top,ridge,large){
 const masonry=site.belfry||site.sanctuary
 const detail=batch.level>0&&(large||masonry||batch.level===2)
 const rows=detail?8:3
 const rise=t=>bottom+(top-bottom)*gableRise(t)
 const pitch=t=>rise(t)+(large?.55:.26)*t*t*t
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  if(i%2){
   const f=w-.19
   if(masonry&&detail){
    for(const [y,z,r] of [[-.04,f+.063,.086],[.106,f+.024,.035]]){
     g.box(0,bottom+y,z,2*d,r,r+.093,coping)
    }
   }
   for(const sign of [-1,1])for(let k=0;k<rows;k++){
    const t=k/rows,u=(k+1)/rows,x=sign*d*(1-t),z=sign*d*(1-u)
    const h=pitch(t),y=pitch(u)
    const qa=(x/d+1)*.5,qb=(z/d+1)*.5
    if(masonry){
     g.quad(brick,[x,bottom,f],[z,bottom,f],[z,y,f],[x,h,f],
      [x,0,z,0,z,y-bottom,x,h-bottom])
     if(detail){
      g.beam(x,h-.235,z,y-.235,f+.062,.195,.26,brick)
      g.beam(x,h-.21,z,y-.21,w+.014,.033,.042,coping)
      if(batch.level===2){
       const n=Math.ceil(Math.hypot(z-x,y-h)/.188)
       for(let j=0;j<n;j++){
        const k=(j+.5)/n,u=x+(z-x)*k,v=h+(y-h)*k
        g.wall(u-.067,v-.142,u+.067,v-.008,w+.1,clayDisc)
       }
      }
     }
    }else g.quad(M.gable,[x,bottom,f],[z,bottom,f],[z,y,f],[x,h,f],
     [qa,0,qb,0,qb,(y-bottom)/(top-bottom+.55),qa,(h-bottom)/(top-bottom+.55)])
    if(batch.level>=0&&(large||detail))crest(g,[x,h-.1,w],[z,y-.1,w],large?.17:.095,ridge)
   }
  }else{
   const n=detail?8:4
   const point=(a,t)=>[a*w,rise(t)+(pitch(t)-rise(t))*Math.pow(a,8),d*(1-t)]
   for(let k=0;k<rows;k++)for(let j=0;j<n;j++){
    const t=k/rows,u=(k+1)/rows,a=2*j/n-1,b=2*(j+1)/n-1
    g.quad(masonry?clay:M.slate,point(a,t),point(b,t),point(b,u),point(a,u),[a*w*.55,t*d*.5,b*w*.55,u*d*.5])
   }
   if(!detail&&large){
    const y=pitch(1)
    g.quad(ridge,[w-.49,y,0],[w+.21,y,0],[w+.11,y+.94,0],[w-.22,y+1.27,0])
   }
   if(batch.level>=0&&(large||detail)){
    for(let j=0;j<n;j++){
     const a=2*j/n-1,b=2*(j+1)/n-1
     const p=point(a,1),q=point(b,1)
     p[2]=q[2]=.08
     g.beam(p[0],p[1]-.08,q[0],q[1]-.08,.073,large?.48:.24,.16,ridge)
    }
    if(detail){
     const y=pitch(1),s=large?.978:site.belfry?.311:.58
     g.rod([w-.27,y,0],[w+.17*s,y+.95*s,0],.38*s,ridge,6,.17*s)
     g.rod([w+.17*s,y+.89*s,0],[w-.15*s,y+1.27*s,0],.18*s,ridge,5,.045*s)
     g.rod([w-.36*s,y+.56*s,0],[w-.67*s,y+.53*s,0],.21*s,ridge,5,.09*s)
    }
   }
  }
 }
}

// A concave roof section swept round four hips. The corner lift and pitch
// vary independently. An optional half-gable continues above the hip line.
export function roof(batch,site,{w,d,eave,rise,run,kick,peak,glazed=false,thickness=site.id==='hall'?.238:.365}){
 const {level}=batch
 const large=site.id!=='hall'
 const rows=large?[2,2,3,4,7][level+2]:level===2?4:2
 const cols=large?[4,4,8,12,20][level+2]:level===2?10:6
 const masonry=site.belfry||site.sanctuary
 const relief=glazed||masonry
 const cap=glazed?green:grey,skin=glazed?M.emerald:masonry?clay:M.slate
 const details=level===2&&large
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  const span=i%2?d:w,edge=i%2?w:d
  const point=(u,t,dy=0)=>{
   const y=eave+upsweep(t,u,rise,kick)
   return [u*(span-run*t),y+dy,edge-run*t]
  }
  // Slope of the curved roof at a fixed station along a row of tiles.
  // Both faces of a roll converge to this normal beyond pixel resolution.
  const slope=(u,t)=>{
   const dx=8*kick*u**7*(1-t)**2/(span-run*t)
   const dz=(rise*(.32+1.36*t)-2*kick*u**8*(1-t))/run+dx*u
   const length=Math.hypot(dx,1,dz)
   return [-dx/length,1/length,dz/length]
  }
  const rolls=Math.round(span*2/.224),pitch=rolls/(16*span)
  const tile=relief?pitch:.57,shift=relief&&rolls%2?.0625:0
  for(let j=0;j<cols;j++){
   const a=j*2/cols-1,b=(j+1)*2/cols-1
   for(let k=0;k<rows;k++){
    const t=k/rows,s=(k+1)/rows
    const A=point(a,t),B=point(b,t),C=point(b,s),D=point(a,s)
    const u=t*run*.5,v=s*run*.5
    const shade=[1-.18*t,1-.18*t,1-.18*s,1-.18*s]
    g.quad(skin,A,B,C,D,[A[0]*tile+shift,u,B[0]*tile+shift,u,C[0]*tile+shift,v,D[0]*tile+shift,v],shade,
     relief?[slope(a,t),slope(b,t),slope(b,s),slope(a,s)]:null)
    if((large||level===2)&&(k<3||run<6)){
     g.quad(M.soffit,point(a,t,-thickness),point(b,t,-thickness),
      point(b,s,-thickness),point(a,s,-thickness),undefined,[.9,.9,.63,.63])
    }
   }
   const x=a*span,y=b*span
   const trim=glazed?[(x*tile+shift)*4,0,(y*tile+shift)*4,1]:[x*1.12,0,y*1.12,1]
   if(site.depository||site.portal||masonry){
    g.quad(grey,point(a,0,-thickness),point(b,0,-thickness),point(b,0),point(a,0))
    const lip=(u,dy)=>{
     const [x,y,z]=point(u,0,dy)
     return [x,y,z+.024]
    }
    g.quad(clayDisc,lip(a,-.21),lip(b,-.21),lip(b,-.008),lip(a,-.008),masonry?[(x*tile+shift)*8,0,(y*tile+shift)*8,1]:[x/.224,0,y/.224,1])
   }else g.quad(glazed?M.eave:M.drip,point(a,0,-thickness),point(b,0,-thickness),point(b,0),point(a,0),trim)
   if(level>0&&large)crest(g,point(a,0),point(b,0),.043,glazed?tileCap:grey)
   if(details)crest(g,point(a,0,-thickness),point(b,0,-thickness),.031,M.bronze)
  }
  if(level>=0&&(large||masonry))for(let j=0;j<rows;j++){
   const t=j/rows,u=(j+1)/rows
   crest(g,point(1,t,.09),point(1,u,.09),large?.184:.112,cap)
   if(details){
    crest(g,point(1,t,.24),point(1,u,.24),glazed?.098:.058,glazed?hip:grey)
    crest(g,point(1,t,.47),point(1,u,.47),.008,glazed?conductor:M.metal)
    crest(g,point(1,t,.2),point(1,t,.47),.012,glazed?conductor:M.metal)
   }
  }
  if(details||masonry&&level===2){
   const n=rolls
   for(let k=0;k<n;k++){
    const u=(k+.5)/n*2-1
    const [x,y,z]=point(u,0)
    if(glazed){
     g.quad(green,[x-.068,y+.019,z-.038],[x+.068,y+.019,z-.038],
      [x+.057,y-.015,z+.095],[x-.057,y-.015,z+.095])
     g.wall(x-.073,y-.127,x+.073,y+.019,z+.098,M.terminal)
    }else if(!masonry){
     g.quad(grey,[x-.066,y-.025,z-.017],[x+.066,y-.025,z-.017],
      [x+.054,y-.058,z+.11],[x-.054,y-.058,z+.11])
     g.wall(x-.054,y-.163,x+.054,y-.057,z+.11,cap)
    }
    if(relief){
     // Tile rolls rise out of each eaves disc and meet the diagonal hip.
     const end=Math.min((span-Math.abs(x)-.12)/run,run>7?1:.62)
     const at=(t,dx,h)=>point((x+dx)/(span-run*t),t,h)
     for(let j=0;j<rows&&j/rows<end;j+=run>7?1:2){
      const t=j/rows,v=Math.min(end,(j+(run>7?1:2))/rows)
      const a=slope(x/(span-run*t),t),b=slope(x/(span-run*v),v)
      const light=[1-.18*t,1-.18*t,1-.18*v,1-.18*v]
      for(const side of [-.063,.063]){
       const outer=(x+side)*tile+shift,axis=x*tile+shift,lo=t*run*.5,hi=v*run*.5
       g.quad(skin,at(t,side,-.02),at(t,0,.078),at(v,0,.078),at(v,side,-.02),
        [outer,lo,axis,lo,axis,hi,outer,hi],light,[a,a,b,b])
      }
     }
    }
   }
   if(large)chime(g,point(1,0,-.2))
  }
  if(level>0&&large)for(let k=0;k<8;k++){
   const t=(.11+k*.28)/run
   if(t>=.84)continue
   const animal=point(1,t,.224)
   if(details)beast(g,animal,k===7?1.74:.85,cap)
   else{
    const [x,y,z]=animal,h=k===7?.65:.34
    g.wall(x-.093,y-.05,x+.093,y+h,z,cap)
    g.quad(cap,[x,y-.05,z-.093],[x,y-.05,z+.093],[x,y+h,z+.093],[x,y+h,z-.093])
   }
  }
 }
 if(peak)gable(batch,site,w-run,d-run,eave+rise,peak,cap,large)
}
