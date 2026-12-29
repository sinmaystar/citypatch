import {P} from './material.js'
import {hip,inscription,lantern,spill,turned} from './carpentry.js'

const {sin,cos,PI}=Math
const sides=[-1,1]

export function pavilion(batch,site){
  const {w,d,bays,h}=site,a=w*.5,b=d*.5
  const g=batch.facade(site)
  hip(batch,site,a+.44,b+.44,4.16,h-4.16,a+.44,.37)
  g.box(0,3.68,0,w,.39,d,P.beam)
  if(batch.level<0)return
  g.floor(-a,-b,a,b,3.665,P.soffit,[0,0,w*.5,d*.5])
  for(let i=0;i<=bays;i++){
    const z=(d-1.4)*(i/bays-.5)
    for(const s of sides){
      const x=(a-.67)*s
      g.rod([x,-.55,z],[x,3.72,z],.194,P.column,7,.16,false)
      if(batch.level<1)continue
      g.box(x,3.19,z,.61,.51,.61,P.copper)
      g.box(x,-.17,z,.49,.55,.49,P.stone)
      if(i<bays){
        const v=z+(d-1.4)*.5/bays
        g.rod([x,3.06,v],[x,3.71,v],.02,P.ink,3,.02,false)
        lantern(g,x,2.89,v,.34)
      }
    }
    if(batch.level>=1){
      g.box(0,3.34,z,w-.31,.28,.37,P.beam)
      spill(g,0,z,w*.79,.72)
    }
  }
  for(const j of [0,2])inscription(batch.facade(site,j),site.name,0,3.07,b+.05,w-.62,.91)
}

export function gate(batch,site){
  const g=batch.facade(site)
  g.box(0,-.45,0,6.6,6.94,15,P.column)
  g.box(0,6.37,0,7.5,.36,16,P.light)
  g.box(0,6.72,0,6.1,2.85,14.5,P.beam)
  hip(batch,site,4.37,8.69,9.63,2.5,4.37,.67)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i),x=(i%2?7.5:3.3),d=i%2?3.3:7.5
    f.wall(-x+.6,1,x-.6,5.97,d+.04,P.bloom,[0,0,i%2?3:1,1])
    f.wall(-x+.37,6.84,x-.37,9.29,d-.21,P.screen,[0,0,i%2?7:3,1])
    if(i%2===0)inscription(f,'kaiyuan',0,2.95,d+.19,5,1.22)
  }
}

function drum(g){
  const y=4.37,z=-3.49
  g.rod([0,y,z-.47],[0,y,z+.46],3.86,P.column,32)
  g.rod([0,y,z+.462],[0,y,z+.61],2.95,P.ink,32)
  const pt=(t,r,d)=>[r*cos(t),y+r*sin(t),z+d]
  const n=g.level>0?64:32
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    const arc=(p,r,h,t,d,uv)=>g.quad(p,pt(a,r,h),pt(b,r,h),pt(b,t,d),pt(a,t,d),uv)
    arc(P.bloom,3.11,.51,3.82,.51,[i*22/n,0,(i+1)*22/n,1])
    arc(P.ivory,0,.62,2.85,.62)
    arc(P.cool,2.94,.636,3.05,.603)
    arc(P.gold,3.82,.5,3.89,.27)
    if(g.level<1)continue
    const flower=t=>1.96+.53*cos(8*t)
    const petal=(k,j)=>pt(k,flower(k)+j,.641)
    g.quad(P.black,petal(a,-.087),petal(b,-.087),petal(b,.042),petal(a,.042))
    arc(P.ink,.69,.65,.763,.65)
    arc(P.column,.31,.657,.62,.657)
  }
  turned(g,0,8.12,z,[[0,.22],[.19,.448],[.36,.22],[.5,.28],[1.03,.03]],P.gilding,9)
}

export function stage(batch,site){
  const g=batch.facade(site,2)
  g.box(0,-.28,0,14,.84,9.6,P.ink)
  g.box(0,.53,0,14.1,.03,9.64,P.beam)
  g.box(0,.56,-3.52,14,1.05,2.33,P.column)
  g.wall(-6.99,.08,6.99,.51,4.826,P.bloom,[0,0,21,1])
  drum(g)
  inscription(g,'stage',0,1.02,-2.19,4.48,.77)
  for(const s of sides){
    const x=s*4.8
    const hut={...site,x:site.x-x,z:site.z+.42}
    hip(batch,hut,2.41,3.97,4.67,1.52,2.41,.64,true,true)
    g.box(x,4.39,-.42,3.47,.23,6.19,P.beam)
    g.box(s*6.37,.56,0,1.21,.63,7.8,P.beam)
    for(const dx of [-1.5,1.5]){
      for(const z of [-3.18,2.34])g.rod([x+dx,.56,z],[x+dx,4.41,z],.166,P.column,8,.154,false)
    }
    if(batch.level<0)continue
    g.wall(x-1.79,4.33,x+1.79,4.59,2.71,P.drip,[0,0,14,1])
    g.box(x,4.16,2.33,3.8,.22,.35,P.copper)
    g.box(s*6.09,1.56,0,.086,.079,8.1,P.ochre)
    for(let k=0;k<5;k++){
      const v=-3.86+1.97*k
      g.box(s*6.09,.56,v,.106,1.13,.106,P.green)
      lantern(g,s*6.09,1.933,v,.31,k%2===1)
    }
    if(batch.level>0)for(const dx of [-1.5,1.5]){
      g.box(x+dx,3.89,2.34,.57,.32,.5,P.copper)
      g.box(x+dx,4.21,2.34,.92,.24,.92,P.ochre)
      lantern(g,x+dx,3.74,2.86,.34)
    }
    spill(g,s*3.17,3.22,11.8,1.72,1)
    turned(g,x,.56,-.69,[[0,.55],[.17,.55],[.25,.31],[.78,.46],[.84,.63]],P.black)
    turned(g,x,1.4,-.69,[[0,.61],[.38,.75],[.74,.61]],P.column)
    g.rod([x,2.12,-.69],[x,2.18,-.69],.64,P.ivory,14)
  }
}

export function step(batch,site){
  batch.facade(site).box(0,-.68,0,site.w,.68,site.d,P.stone)
}
