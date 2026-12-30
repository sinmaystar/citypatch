import {P} from './material.js'
import {position} from '../heritage/layout.js'

const {ceil,sin,cos,PI}=Math

export function pad(g,s){
  const {w,d,y,height}=s,nx=ceil(w/10),nz=ceil(d/10),p=P[s.finish]
  const at=(i,j)=>{
    const u=w*(i/nx-.5),v=d*(j/nz-.5)
    return [u,height(...position(g.frame,u,v))-y,v]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    g.quad(p,at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j))
  }
  if(s.finish==='lawn'||g.level<1)return
  for(const sign of [-1,1]){
    for(let j=0;j<nz;j++){
      const l=at(sign<0?0:nx,j),r=at(sign<0?0:nx,j+1)
      const a=([x,y,z],u,b)=>[x+u*sign,y+b,z]
      g.quad(P.trim,a(l,-.156,.008),a(r,-.156,.008),a(r,0,.008),a(l,0,.008))
      g.quad(P.dark,a(l,0,.008),a(r,0,.008),a(r,0,-.193),a(l,0,-.193))
    }
  }
}

export function deck(g,s){
  g.box(0,-8,0,s.w,8,s.d,P[s.finish])
}

export function step(g,s){
  const {w,treads,rise}=s,n=g.level<0?1:ceil(w/7)
  const stone=s.finish?P[s.finish]:s.nosings?P.campusStep:P.tread
  const h=treads.length
  const x=-sin(s.angle),z=cos(s.angle),run=[x,z,x,z]
  for(let i=0;i<n;i++){
    const u=w*(i/n-.5),v=w*((i+1)/n-.5)
    const l=rise(u),r=rise(v)
    for(const {start,edge,t} of treads){
      const a=[u,l*t,edge],b=[v,r*t,edge]
      const c=[v,r*t,start],d=[u,l*t,start]
      g.quad(stone,a,b,c,d,run,[1,1,.85,.85])
      if(s.nosings){
        const lip=([x,y,z],v)=>[x,y+.006,z+v]
        g.quad(P.amber,lip(a,0),lip(b,0),lip(b,-.035),lip(a,-.035))
      }
      g.quad(stone,[u,l*(t+1/h),edge],[v,r*(t+1/h),edge],b,a,run,[.83,.83,.97,.97])
    }
  }
  for(const sign of [-1,1]){
    const x=sign*w*.5,t=rise(x)
    const back=-s.d/2,front=s.d/2
    if(!s.nosings&&!s.finish&&g.level>=1&&(w>2.9||sign<0)){
      for(let i=2;i<treads.length;i+=4){
        const {edge,t:at}=treads[i],a=x-sign*(w>2.9?.89:.283),y=rise(a)*(at+.5/h)
        g.wall(a-.117,y-.039,a+.117,y+.039,edge+.029,P.glow)
      }
    }
    if(s.levelSides){
      g.box(x+sign*.265,t-.83,0,.53,.83-t,s.d,P.porphyry)
      g.box(x+sign*.264,-.052,0,.551,.064,s.d,P.steel)
      continue
    }
    const p=[x,.32,back],q=[x,t+.38,front],dx=sign*.53
    g.quad(P.sand,p,q,[x,t-.83,front],[x,t-.83,back])
    g.quad(P.cream,p,q,[x+dx,t+.38,front],[x+dx,.32,back])
    g.quad(P.sand,[x+dx,.32,back],[x+dx,t+.38,front],[x+dx,t-.83,front],[x+dx,t-.83,back])
    g.quad(P.sand,q,[x,t-.83,front],[x+dx,t-.83,front],[x+dx,t+.38,front])
  }
}

export function lamp(g){
  const n=g.level===2?9:5
  g.rod([0,-.26,0],[0,3.67,0],.084,P.iron,n,.047,false)
  g.rod([0,3.67,0],[0,4.19,0],.118,P.light,n,.323)
  g.rod([0,4.19,0],[0,4.26,0],.349,P.iron,n,.089)
  if(g.level<2)return
  g.rod([0,-.068,0],[0,.59,0],.143,P.iron,8,.098)
  g.rod([0,.585,0],[0,.63,0],.116,P.brass,8)
  g.rod([0,3.58,0],[0,3.694,0],.096,P.iron,8,.172)
  for(let i=0;i<4;i++){
    const a=i*PI*.5
    const at=(r,y)=>[r*cos(a),y,r*sin(a)]
    g.rod(at(.151,3.684),at(.332,4.182),.014,P.iron,4,.016,false)
  }
}

export function bench(g){
  const count=g.level===2?5:1
  for(let i=0;i<count;i++){
    g.box(0,.396,(i+.5-count/2)*.56/count,2.48,.057,.52/count,P.oak)
  }
  for(let i=0;i<3;i++)g.box(0,.537+.123*i,-.273-i*.031,2.5,.106,.052,P.walnut)
  for(const sign of [-1,1]){
    const x=sign*.95
    g.box(x,-.019,0,.125,.415,.47,P.iron)
    g.box(x,.271,-.321,.056,.555,.059,P.iron)
    if(g.level===2){
      g.rod([x,.42,.18],[x,.661,.11],.027,P.iron,5)
      g.rod([x,.66,.11],[x,.677,-.32],.027,P.iron,5)
    }
  }
}

export function hedge(g,s){
  const {w,d,h}=s
  g.box(0,-.48,0,w,.72,d,P.trim)
  g.box(0,.22,0,w+.058,.07,d+.058,P.cream)
  if(g.level<2){
    g.box(0,.29,0,w-.17,h-.29,d-.17,P.hedge)
    return
  }
  const n=ceil(w/2.24)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5),v=h+.043*sin(s.z+i*1.89)
    g.box(u,.29,0,w/n+.012,v-.314,d-.15,P.hedge)
    g.box(u,v-.091,0,w/n+.024,.098,d-.27,P.brush)
    for(let j=0;j<8;j++){
      const x=u+(j/8-.43)*w/n
      const z=sin(j*17+i*3.8)*(d/2-.28)
      const top=v+.102+.089*cos(i*3.28+j*.671)
      g.quad(j%3===0?P.hedge:P.brush,[x-.14,v-.17,z],[x+.19,v-.19,z],
        [x+.13,top,z+.12],[x-.09,top,z-.045])
    }
  }
}
