import {P,lettering} from './finish.js'
const {round,sin,cos,PI,max}=Math
const sides=[-1,1]

export function library(batch,s){
  const g=batch.facade(s)
  // Clock, recessed stone crown and three setbacks of the south library.
  g.box(0,-2.44,0,46.05,14.04,22.6,P.limestone)
  for(const sign of sides){
    const x=sign*28.87
    g.box(x,-2.24,7,11.65,13.84,8.6,P.limestone)
    g.box(x,5.12,-4.29,11.65,6.48,14,P.granite)
  }
  const tiers=[[55.38,11.6,18.83,2],[41.4,18.83,29.62,3],[28.2,29.62,40.44,3]]
  for(const [w,a,b,n] of tiers){
    const r=w/2
    g.box(0,a,0,w,b-a,22.6,P.limestone)
    g.box(0,b-.28,0,w+.32,.31,22.92,P.frame)
    if(g.level<0)continue
    for(const sign of sides){
      g.box(sign*(r-1.4),b+.06,0,2.38,.17,21.28,P.lawn)
      for(let i=0;i<n;i++){
        const y=a+3.57*i
        g.box(sign*(r+.75),y,0,1.55,1.2,22.42,P.limestone)
        g.box(sign*(r+.91),y+1.21,0,1.33,.12,22.44,P.frame)
      }
      const side=batch.facade(s,sign<0?1:3)
      side.wall(-10.95,a,10.95,b-1.06,r+.036,P.glass,[0,1,12,n+1])
      for(let i=0;i<8;i++)side.beam(-11.28+i*3.16,b-.04,-10.27+i*3.16,a,r+.65,.21,.57,P.granite)
    }
  }
  for(const side of [0,2]){
    const g=batch.facade(s,side)
    if(g.level>=0){
      for(const [w,a,b,n] of tiers){
        const r=w/2,count=round((r-8.4)/1.41)
        for(const sign of sides){
          const x=sign*(r/2+4.2),width=r-9.1
          g.wall(x-width/2,a,x+width/2,b-1.21,11.33,P.glass,[2,1,count+2,n+1])
          if(g.level>0){
            for(let j=1;j<=n;j++){
              const y=a+(j-1)*(b-a)/n+1.46
              g.wall(x-width/2,y,x+width/2,y+.074,11.347,P.glazing)
            }
          }
          const step=(b-a)/n
          for(let i=0;i<n;i++)g.box(x,a+step*i+1.98,11.41,width+.21,1.55,.36,P.limestone)
          for(let i=0;i<=count;i++){
            const u=x+width*(i/count-.5)
            g.box(u,a,11.54,i%4===0?.55:.221,b-a-.14,i%4===0?.61:.39,P.ivory)
          }
        }
      }
      for(const sign of sides){
        const x=sign*3.79
        g.wall(x-2.56,10.12,x+2.56,38.5,12.11,P.blue,[0,0,4,14])
        g.box(sign*8.36,10.41,11.51,.66,28.3,.81,P.ivory)
        for(let i=0;i<8;i++){
          const y=11.72+3.48*i
          g.wall(sign*7.84,y,sign*6.42,y+1.92,11.454,P.glass,[2,i,4,i+1])
          if(sign<0)g.wall(-1.12,y,1.12,y+1.92,11.54,P.glass,[2,i,4,i+1])
        }
        if(g.level>0){
          for(const v of [-1,1]){
            const a=x+v*2.54
            g.quad(P.sky,[a,10.17,11.28],[a,10.17,12.1],[a,38.5,12.1],[a,38.5,11.28],[0,0,1,15])
          }
          for(let i=1;i<=14;i++){
            const y=10.2+i*1.88
            g.wall(x-2.56,y,x+2.56,y+.054,12.155,P.glazing)
          }
          for(let i=0;i<=4;i++)g.wall(x-2.56+i*1.28,10.2,x-2.496+i*1.28,38.5,12.153,P.glazing)
        }
      }
    }
    g.box(0,38.46,11.62,17.3,2.11,1.71,P.ivory)
    g.box(0,39.98,10.11,16.2,4.66,1.34,P.limestone)
    for(const sign of sides){
      const p=sign*1.24,q=sign*2.7,a=sign*10.56,b=sign*9.26
      g.quad(P.limestone,[p,40.06,12.87],[a,40.06,12.87],[b,44.91,12.87],[q,44.91,12.87])
      for(const [x,u] of [[p,q],[a,b]])g.quad(P.granite,[x,40.06,12.87],[u,44.91,12.87],
        [u,44.91,9.23],[x,40.06,9.23])
      g.quad(P.plinth,[p,40.06,9.23],[a,40.06,9.23],[a,40.06,12.87],[p,40.06,12.87])
      if(g.level>=0)for(let i=0;i<3;i++){
        const x=sign*(4.4+i*1.52)
        g.wall(x-.42,41.71,x+.42,43.07,12.934,P.glass)
      }
    }
    g.wall(-.395,41.71,.395,43.07,10.818,P.glass)
    g.box(0,44.91,10.74,18.65,.135,4.36,P.steel)
  }
  g.box(0,40.35,0,17.58,4.55,18.62,P.limestone)
  g.box(0,44.88,0,17.85,.13,18.82,P.frame)
  const clock={...s,z:s.z+10.81}
  const dial=batch.facade(clock)
  dial.box(0,45.02,0,5.19,.93,4.19,P.white)
  dial.box(0,45.91,0,3.84,3.84,3.84,P.ivory)
  for(const sign of sides)dial.box(sign*2.1,45.09,0,.42,.85,4.26,P.frame)
  if(g.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(clock,i)
    for(let j=0;j<12;j++){
      const a=j*PI/6,u=cos(a),v=sin(a)
      f.rod([u*1.22,47.83+v*1.22,1.97],[u*1.67,47.83+v*1.67,1.97],.124,P.ink,4)
    }
    f.wall(-1.91,45.92,1.91,49.74,1.932,P.clock)
    f.rod([0,47.83,2],[0,47.83,2.23],.134,P.ink,8)
  }
}

export function academic(batch,s){
  const {w,d,h,n,base=0,kind}=s,g=batch.facade(s)
  const bottom=base||-2.4
  const floors=kind==='north'?4:kind==='faculty'?7:kind==='stacks'?5:max(1,round((h-base)/4))
  const white=kind==='faculty'?P.limestone:P.ivory
  g.box(0,bottom,0,w,h-bottom,d,white)
  g.box(0,h-.18,0,w+.44,.237,d+.44,P.frame)
  g.box(0,h+.059,0,w-.44,.066,d-.44,kind==='wing'||kind==='archive'?P.lawn:P.flat)
  if(g.level<0)return
  g.box(.11*w,h+.11,-.14*d,w*.23,1.11,d*.22,P.granite)
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i),span=f.frame.w,b=f.frame.d/2
    const count=i%2?max(2,round(d/3.16)):n??3
    const a=span/count,step=(h-base)/floors
    for(let j=0;j<floors;j++){
      const y=base+j*step
      f.wall(-span/2+.19,y+.72,span/2-.19,y+step-.74,b+.027,P.glass,[2,j,count*2+2,j+1])
      if(g.level>0)f.box(0,y+step-.57,b+.084,span,.136,.258,P.granite)
    }
    for(let j=0;j<=count;j++){
      const x=a*(j-count/2)
      if(g.level>0)f.box(x,base,b+.143,j%3===0?.5:.312,h-base-.39,.36,white)
      else f.wall(x-.21,base,x+.21,h-.39,b+.23,white)
    }
    if(kind==='north'&&i===0)northHall(f,b,h)
    if(kind==='faculty'&&i===0){
      f.box(0,.16,b+.4,10.23,4.74,.63,P.iron)
      f.wall(-4.88,.22,4.88,4.53,b+.77,P.blue,[0,0,8,2])
      f.box(0,4.68,b+1.5,11.16,.48,3.41,P.steel)
      lettering(f,s.x>3311?'a':'b',0,5.4,b+.63,1.3,1.54,P.foil)
    }
  }
}

function northHall(g,z,h){
  const v=z+.479
  const pitch=3.63
  g.box(0,h-1.21,z+.47,28.37,1.26,2.04,P.ivory)
  g.wall(-12.61,0,12.61,h-1.18,v,P.glass,[0,0,21,17])
  for(let j=-3;j<=3;j++){
    const a=pitch*j
    for(const sign of sides){
      const x=a+sign*1.12
      g.box(x,0,v+.087,.087,h-1.24,.086,P.mulberry)
      if(g.level===2&&Math.abs(j)===3){
        for(let k=0;k<34;k++)g.wall(x-.24,.46*k,x+.24,.46*k+.051,v+.112,P.mulberry)
      }
    }
    if(Math.abs(j)<3){
      g.wall(a-1.5,.036,a+1.5,3.48,v+.209,P.recess)
      g.wall(a-1.41,.11,a+1.41,3.31,v+.229,P.glass,[2,1,6,3])
      for(let i=-2;i<=2;i++)g.box(a+i*.674,0,v+.284,.123,3.39,.124,P.mulberry)
      for(let i=0;i<=3;i++)g.box(a,i*.84,v+.303,2.72,.118,.127,P.mulberry)
      if(g.level===2)for(const sign of sides)g.box(a+sign*.144,1.03,v+.421,.078,.58,.063,P.steel)
    }
    if(g.level>0){
      for(let k=1;k<17;k++){
        const y=(h-1.18)*k/17
        g.wall(a-pitch*.5,y,a+pitch*.5,y+.084,v+.13,P.mulberry)
      }
    }
  }
  for(let i=-3.5;i<=3.5;i++){
    const a=i*pitch
    const w=Math.abs(i)<2?.61:1.06
    g.box(a,0,v+.271,w,h-1.21,.731,P.ivory)
    if(g.level===2&&Math.abs(i)<2){
      g.wall(a-.233,.89,a+.233,2.29,v+.644,P.white)
      g.wall(a-.233,1.97,a+.233,2.29,v+.662,P.poster)
    }
  }
  g.box(0,3.32,v+.243,18.58,.86,.49,P.ivory)
  for(const [i,key] of ['tu','shu','guan'].entries()){
    const x=(i-1)*pitch
    g.box(x,6.96,v+.246,2.08,2.28,.181,P.tablet)
    lettering(g,key,x,7.02,v+.387,1.73,2.11,P.foil)
  }
}
