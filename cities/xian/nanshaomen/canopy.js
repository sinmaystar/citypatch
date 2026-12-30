import {P,label} from './finish.js'

export function skylight(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2,n=Math.round(s.d/3.74)
  const {rise}=s
  for(const side of [-1,1]){
    const x=side*a
    g.quad(P.blue,[0,12.8,b],[x,rise(x),b],[x,rise(x),-b],[0,12.8,-b],[0,0,3,n*2])
    if(g.level<0)continue
    g.box(x-side*.36,10.31,0,.23,.7,s.d,P.silver)
    for(const w of [x/3,x*2/3,x])g.box(w,rise(w)-.074,0,.094,.118,s.d,P.zinc)
  }
  if(g.level<0)return
  g.box(0,12.69,0,.228,.148,s.d,P.silver)
  for(let i=0;i<n;i++){
    const z=i*s.d/n-b
    g.box(0,10.31,z,s.w,.143,.142,P.white)
    if(g.level>0){
      g.box(0,10.17,z,2.18,.139,.147,P.strip)
      if(i%2===0&&g.level===2)streamers(g,z,a,s.bay+i)
    }
    for(const side of [-1,1]){
      const x=side*a
      g.beam(0,12.68,x,11.12,z,.179,.146,P.white)
      if(g.level===2)for(let j=0;j<3;j++){
        const u=x*j/3,v=x*(j+1)/3
        g.box(u,10.428,z,.073,rise(u)-10.5,.094,P.white)
        g.beam(u,rise(u)-.12,v,10.433,z,.067,.073,P.silver)
      }
    }
  }
}

export function portal(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d
  const {corners}=s
  const top=i=>[corners[i][0],corners[i][1],b]
  for(let i=1;i<corners.length;i++){
    const [x,y]=corners[i-1],[u,v]=corners[i]
    g.quad(P.blue,[x,8.48,-1],[u,8.48,-1],top(i),top(i-1),[0,0,4,5])
    g.quad(P.blue,[x,6.91,b],[u,6.91,b],top(i),top(i-1),[0,0,4,2])
    g.beam(x,y-.128,u,v-.128,b,.232,.24,P.white)
    if(g.level<0)continue
    g.rod([x,8.48,-1],top(i-1),.107,P.silver,5)
    if(g.level===2)for(let j=1;j<=4;j++){
      const t=j/4,c=x+(u-x)*t,h=y+(v-y)*t
      g.box(c,6.923,b+.05,.058,h-6.923,.076,P.zinc)
      g.rod([c,8.48,-1],[c,h,b],.041,P.silver,5)
    }
    g.beam(x,y-.032,u,v-.032,b+.134,.088,.072,P.emerald)
    g.beam(x,6.978,u,v-.142,b+.086,.117,.109,P.silver)
  }
  g.box(0,6.56,3.12,2*a,.419,b+.91,P.dark)
  g.box(0,6.59,b+.103,2*a,.092,.187,P.emerald)
  for(const side of [-1,1]){
    const x=side*7.48
    g.box(x,-.37,5.48,.65,6.968,.65,P.stone)
    g.wall(x-.12,1.3,x+.12,6.47,5.82,P.bronze)
    if(g.level<0)continue
    g.rod([x,4.28,5.48],[x*.717,6.62,b-.214],.135,P.silver,8)
    g.box(x,-.48,5.48,.732,.986,.732,P.slate)
    g.box(x,.478,5.48,.741,.063,.741,P.gold)
    g.box(x*.47,6.48,3.27,.115,.086,b-.587,P.strip)
  }
  g.box(0,6.88,b+.182,a*1.62,2.13,.361,P.slate)
  label(g,s.entry==='mall'?'mall':'food',0,7.216,b+.387,a*1.54,1.665)
  label(g,'mallEn',0,6.924,b+.387,9.12,.362,P.emerald)
  if(g.level>0){
    for(const side of [-1,1])for(let j=0;j<9;j++){
      const x=side*(j+.5)*.962
      g.box(x,6.524,3.25,.059,.069,6.91,P.bronze)
    }
    for(const x of [-6.6,-3.1,0,3.1,6.6])g.box(x,6.48,b-.82,1.21,.137,.189,P.strip)
  }
}

function pier(g,x,z,h){
  g.box(x,-.37,z,1.1,h+.37,1.1,P.stone)
  if(g.level<0)return
  g.box(x,-.38,z,1.23,1.03,1.23,P.slate)
  g.box(x,.65,z,1.235,.054,1.235,P.bronze)
  g.box(x,h-.7,z,1.28,.72,1.28,P.slate)
  g.box(x,h-.66,z,1.31,.087,1.31,P.gold)
  if(g.level>0)for(const side of [-1,1]){
    g.box(x,.93,z+side*.555,.11,h-1.83,.043,P.light)
    g.box(x+side*.555,.93,z,.043,h-1.83,.11,P.light)
  }
}

export function column(batch,s){
  pier(batch.facade(s),0,0,s.h)
}

export function arcade(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  g.box(0,s.base+.34,0,s.w,2.889,s.d,P.slate)
  for(const side of [-1,1])for(const x of s.columns)pier(g,x,side*7.52,s.base+.34)
  if(g.level<0)return
  for(const x of s.columns){
    g.box(x,s.base,0,1.53,.37,s.d+.027,P.stone)
    g.box(x,s.base-.04,0,.158,.046,13,P.bronze)
    for(const z of [-4.3,-2.16,0,2.16,4.3])g.box(x,s.base-.09,z,.46,.096,.46,P.light)
  }
  for(const side of [-1,1]){
    const x=side*(a+.02)
    g.box(0,s.base,side*7.52,s.w,.37,1.46,P.stone)
    g.box(x,7.7,0,.15,.117,s.d,P.emerald)
    g.box(0,7.72,side*b,s.w,.092,.147,P.emerald)
  }
  const sign=batch.facade(s,1)
  label(sign,s.entry==='mall'?'zone':'hotel',0,7.931,a+.054,10.17,1.39)
  if(g.level<1)return
  for(let i=-8;i<=8;i++){
    g.box(0,7.131,i*.828,s.w,.081,.091,P.bronze)
    if(i%4===0)g.box(0,7.12,i*.828,s.w,.051,.055,P.light)
  }
  for(const x of [-6.4,4.59]){
    g.box(x,5.71,0,.185,.811,5.74,P.dark)
    const f=batch.facade({...s,x:s.x+x},3)
    label(f,s.entry==='mall'?'toMall':'toFood',0,5.802,.114,5,.659)
    for(const z of [-2.317,2.317])g.box(x,6.51,z,.072,.73,.068,P.zinc)
  }
}

function streamers(g,z,a,k){
  const colours=[P.light,P.emerald,P.led,P.strip]
  const span=2*a/9
  for(let i=0;i<9;i++){
    const x=-a+i*span
    const y=u=>7.34+1.12*(u/a)**2
    g.beam(x,y(x),x+span,y(x+span),z,.036,.028,P.dark)
    if(i){
      const start=y(x),h=.19+.072*((k+i)%3)
      g.box(x,start-h,z,.032,h,.038,P.dark)
      g.rod([x,start-h-.25,z],[x,start-h,z],.131,colours[(k+i)%4],5,.09)
    }
  }
}
