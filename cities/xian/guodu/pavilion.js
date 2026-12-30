import {P,letters} from './material.js'

const {sin,cos,PI}=Math
const sides=[-1,1]

function capital(g,x,z){
  g.rod([x,12.14,z],[x,12.92,z],.768,P.buff,20,1.02,false)
  for(let i=0;i<12;i++){
    const a=i*PI/6,c=cos(a),b=sin(a)
    const pt=(r,y,u)=>[x+r*c-u*b,y,z+r*b+u*c]
    const tip=pt(1.107,12.96,0)
    for(const side of sides){
      g.quad(P.facing,pt(.819,12.18,0),pt(.963,12.74,side*.198),tip,pt(1.079,12.62,0))
    }
  }
  for(const sign of sides){
    for(const side of sides){
      const u=x+side*.886
      g.rod([u,12.989,z+sign*.802],[u,12.989,z+sign*1.149],.179,P.cream,10)
      g.rod([u,12.989,z+sign*1.148],[u,12.989,z+sign*1.177],.092,P.buff,8)
    }
  }
  g.box(x,13.12,z,2.46,.17,2.46,P.facing)
}

function shaft(g,x,z){
  g.box(x,-.19,z,2.83,.86,2.83,P.buff)
  g.box(x,.67,z,2.51,.23,2.51,P.facing)
  const n=g.level===2?24:10
  const lathe=(a,b,r,t,p)=>g.rod([x,a,z],[x,b,z],r,p,n,t,false)
  lathe(.88,1.24,1.16,.964,P.facing)
  if(g.level<2){
    lathe(1.24,12.29,.96,.763,P.facing)
    lathe(12.29,13.26,.763,1.21,P.sand)
    return
  }
  lathe(.931,1.059,1.179,1.181,P.buff)
  lathe(1.167,1.252,.976,.99,P.cream)
  for(let i=0;i<n;i++){
    const at=(t,r,y)=>{
      const a=2*PI*(i+t)/n
      return [x+r*cos(a),y,z+r*sin(a)]
    }
    const band=(a,b,dr,ds,p)=>{
      g.quad(p,at(a,.969-dr,1.24),at(b,.969-ds,1.24),
        at(b,.79-ds,12.19),at(a,.79-dr,12.19))
    }
    band(0,.36,0,.047,P.sand)
    band(.36,.72,.047,0,P.facing)
    band(.72,1,0,0,P.cream)
  }
  lathe(12.14,12.23,.838,.848,P.cream)
  capital(g,x,z)
}

function frieze(g,w,d){
  const r=w/2-1.29
  g.wall(-r,13.89,r,14.84,d+.06,P.reveal)
  g.wall(-r+.096,13.98,r-.096,14.74,d+.081,P.facing)
  for(const y of [13.84,14.82])g.box(0,y,d+.093,r*2+.11,.102,.112,P.sand)
  for(let i=-11;i<=11;i++){
    const x=i*.712
    for(const sign of sides){
      g.beam(x+sign*.31,14.34,x,sign>0?14.573:14.07,d+.121,.064,.078,P.buff)
      g.beam(x,sign>0?14.573:14.07,x-sign*.292,14.34,d+.121,.064,.078,P.buff)
    }
  }
}

export function pavilion(g,s){
  const {w,d}=s
  for(const [x,z] of s.piers)shaft(g,x,z)
  for(const [y,b,h,p] of [[13.24,.29,.18,P.facing],[15.27,.4,.32,P.sand],
    [15.66,1.13,.17,P.buff],[16.38,1.74,.288,P.sand],[16.67,1.92,.16,P.reveal]]){
    g.box(0,y,0,w+b,h,d+b,p)
  }
  if(g.level<0)return
  g.box(0,15.02,0,w+.23,.118,d+.23,P.cream)
  g.box(0,16.13,0,w+1.52,.152,d+1.52,P.buff)
  if(g.level<2)return
  frieze(g,w,d/2)
  frieze(g.batch.facade(s,2),w,d/2)
  for(const side of sides){
    for(let j=-13;j<=13;j++)g.box(j*.724,15.39,side*(d/2+.27),.23,.293,.29,P.facing)
    for(let j=-7;j<=7;j++)g.box(side*(w/2+.27),15.39,j*.724,.29,.293,.23,P.facing)
  }
}

export function universityName(g,y,z,w,h,p){
  let x=-w/2
  for(const [name,k] of [['xian',.126],['international',.367],['studies',.191],['university',.262]]){
    letters(g,name,x+k*w/2,y,z,k*w,h,p)
    x+=(k+.018)*w
  }
}

export function tablet(g,s){
  const r=s.w/2,f=s.d/2
  g.box(0,-.19,0,s.w+.45,.72,s.d+.39,P.reveal)
  const corners=[[-r,.5],[r,.5],[r-.624,4.25],[-r+.624,4.25]]
  const face=z=>corners.map(([x,y])=>[x,y,z])
  const front=face(f),back=face(-f)
  g.quad(P.facing,...front)
  g.quad(P.buff,...back)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(P.sand,front[i],front[j],back[j],back[i])
  }
  if(g.level<0)return
  letters(g,s.inscription,0,1.99,f+.091,24.3,1.96,P.red)
  universityName(g,1.174,f+.088,23.73,.745,P.iron)
  for(let i=-3;i<=3;i++)g.box(i*4.24,.09,2.66,.224,.4,.189,P.light)
}

export function booth(g,s){
  if(s.round){
    const n=g.level>0?20:8
    for(const [y,h,p] of [[-.19,1.26,P.steel],[1.07,2.09,P.slate],[3.16,1.21,P.silver]]){
      g.rod([0,y,0],[0,y+h,0],1.691,p,n)
    }
    if(g.level<1)return
    for(let i=0;i<12;i++){
      const x=1.678*cos(i*PI/6),z=1.678*sin(i*PI/6)
      g.box(x,.014,z,.084,4.23,.084,P.silver)
    }
  }else{
    g.box(0,-.19,0,3.38,1.08,3.38,P.iron)
    g.box(0,.89,0,3.34,1.73,3.34,P.glass)
    g.box(0,2.62,0,3.88,.39,3.88,P.steel)
    for(const x of [-1.67,0,1.67])for(const z of sides){
      g.box(x,.81,z*1.67,.117,1.83,.117,P.frame)
    }
  }
  const r=s.round?1.684:1.748
  g.box(0,.896,r,1.26,.098,.088,P.ochre)
}
