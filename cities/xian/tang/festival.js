import {P} from './material.js'
import {hip,inscription,lantern,spill,turned} from './carpentry.js'

const {cos,sin,round,max}=Math
const sides=[-1,1]

export function fountain(batch,site){
  const g=batch.facade(site),a=site.w*.5,b=site.d*.5
  g.box(0,-.47,0,site.w,.66,site.d,P.dark)
  g.floor(-a,-b,a,b,.29,P.pool)
  for(const s of sides){
    g.box(s*(a-.19),.19,0,.38,.27,site.d,P.stone)
    g.box(0,.19,s*(b-.19),site.w-.76,.27,.38,P.stone)
  }
  if(batch.level<1)return
  const n=max(2,round(b*.62))
  for(const s of sides){
    const u=s*(a-.44)
    g.box(u,.32,0,.061,.056,site.d-.84,P.cool)
    for(let i=0;i<n;i++){
      const v=(2*b-.9)*((i+.5)/n-.5)
      const x=s*(a-.78),height=1.07+.29*sin(i*2.4)
      g.box(x,.287,v,.25,.048,.25,P.cool)
      if(i%2===0)spill(g,x,v,7.4,.47,1)
      if(batch.level<2)continue
      const pt=(t,d,h=0)=>[x*(1-.91*t),.32+height*4*t*(1-t)+h,v+d]
      for(let k=0;k<8;k++){
        const t=k/8,q=(k+1)/8
        g.quad(P.spray,pt(t,-.036),pt(t,.036),pt(q,.041),pt(q,-.041),[0,t,1,q])
        g.quad(P.spray,pt(t,0,-.026),pt(t,0,.026),pt(q,0,.03),pt(q,0,-.03),[0,t,1,q])
      }
    }
  }
}

// Strings hang between their end posts. Their sag and the lanterns use the
// same curve, retaining an open view along the middle of the promenade.
export function festoon(batch,site){
  if(batch.level<0)return
  const g=batch.facade(site)
  const r=site.w*.5
  for(const s of sides){
    g.rod([s*r,-.49,0],[s*r,site.h+.58,0],.117,P.beam,6,.094,false)
    g.box(s*r,-.33,0,.52,.89,.53,P.dark)
    g.rod([s*r,site.h+.26,0],[s*r,site.h+.64,0],.16,P.gold,5,.031,false)
  }
  if(batch.level<1)return
  const n=round(site.w/1.49)
  const point=t=>[(2*t-1)*r,site.h-5.37*t*(1-t),0]
  for(let i=0;i<n;i++){
    const a=point(i/n),b=point((i+1)/n)
    g.quad(P.stars,[a[0],a[1]-.091,0],[b[0],b[1]-.091,0],b,a,[0,0,9,1])
    if(batch.level===1&&i%2)continue
    const [x,y]=point((i+.5)/n)
    const r=i%3===0?.294:.235
    g.rod([x,y-.28,0],[x,y,0],.021,P.ink,3,.021,false)
    lantern(g,x,y-.46,0,r,i%3===0)
    g.rod([x,y-.87,0],[x,y-.55,0],.046,P.red,4,.037,false)
  }
}

function bay(batch,site,x,w,y,h,upper){
  const g=batch.facade(site)
  const roof={...site,x:site.x+x}
  hip(batch,roof,w*.5+.87,2.73,y,h,2.73,.76)
  g.box(x,y-1.71,0,w,1.03,1.11,P.beam)
  g.box(x,y-.68,0,w+.51,.61,3.26,P.copper)
  if(batch.level<0)return
  const count=round(w/2.48)
  for(const side of [0,2]){
    const f=batch.facade(site,side)
    const u=side?-x:x
    f.wall(u-w*.5,y-1.64,u+w*.5,y-.79,.59,P.bloom,[0,0,count*3,1])
    f.wall(u-w*.5,y-.31,u+w*.5,y-.21,1.662,P.strip)
    if(upper)inscription(f,site.name,0,y-1.96,.71,w-1,1.39)
    if(batch.level>=1)for(let i=0;i<count;i++){
      const px=u+w*((i+.5)/count-.5)
      f.box(px,y-.71,1.66,.41,.68,.66,P.beam)
      if(!upper||Math.abs(px)>4.2)lantern(f,px,y-1.29,1.99,.417)
    }
  }
}

export function portal(batch,site){
  const {central,outer}=site
  const g=batch.facade(site)
  for(const s of sides){
    for(const u of [central,outer]){
      const y=u===central?8.1:6.2,x=u*s
      g.rod([x,-.41,0],[x,y,0],.412,P.column,9,.355,false)
      g.box(x,-.62,0,1.36,1.36,1.54,P.stone)
      g.box(x,.72,0,1.11,.16,1.28,P.ochre)
      if(batch.level>=1){
        turned(g,x,.88,0,[[0,.48],[.26,.46],[.32,.551],[.385,.522],[.51,.42]],P.copper)
        for(const h of [2.77,3.08,4.41,4.79])g.box(x,h,0,.887,.117,.887,P.ochre)
        spill(g,x,0,11,1.37)
      }
    }
    bay(batch,site,s*(central+outer)*.5,outer-central,6.27,1.93,false)
  }
  bay(batch,site,0,2*central,8.19,2.25,true)
}
