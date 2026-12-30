import {position} from '../heritage/layout.js'
import {P} from './material.js'

const {ceil,sin,cos,PI}=Math

export function gateFence(g,s){
  const n=ceil(s.w/2.67)
  g.box(0,.18,0,s.w,.074,.07,P.white)
  g.box(0,.76,0,s.w,.074,.07,P.white)
  if(g.level<1)return
  g.box(0,.54,0,s.w,.043,.07,P.white)
  for(let i=0;i<=n;i++){
    const x=s.w*(i/n-.5)
    g.box(x,-.082,0,.271,.155,.35,P.iron)
    g.box(x,.059,0,.075,.856,.085,P.ivory)
    g.box(x,.826,0,.087,.057,.098,P.ochre)
    if(i===n||g.level<2)continue
    for(let j=1;j<=10;j++){
      const u=x+s.w/n*j/11
      g.wall(u-.019,.21,u+.019,.75,.021,P.white)
    }
  }
}

export function steelLamp(g){
  g.rod([0,-.148,0],[0,5.71,0],.136,P.steel,6,.091,false)
  g.rod([0,5.56,0],[0,6.56,0],.072,P.silver,6,.019,false)
  if(g.level<1){
    g.box(0,3.46,0,.61,1.96,.61,P.light)
    return
  }
  const n=g.level===2?8:5
  for(let j=0;j<n;j++){
    const a=j*2*PI/n
    const p=(r,h)=>[r*cos(a),h,r*sin(a)]
    for(const [r,y,h] of [[.174,2.72,.69],[.317,3.57,1.13],[.22,4.87,.64]]){
      g.rod(p(r,y),p(r,y+h),.061,P.light,5,.061,false)
      g.rod(p(0,y-.24),p(r,y),.041,P.steel,4,.04,false)
      g.rod(p(r,y+h),p(0,y+h+.28),.039,P.steel,4,.039,false)
    }
  }
  g.rod([0,-.11,0],[0,.24,0],.246,P.iron,8,.19)
}

export function fountainCourt(g,s){
  const at=(u,v,y=.032)=>[u,s.height(...position(g.frame,u,v))-s.y+y,v]
  const paver=(x,z,w,d,p,y)=>{
    g.quad(p,at(x-w/2,z+d/2,y),at(x+w/2,z+d/2,y),
      at(x+w/2,z-d/2,y),at(x-w/2,z-d/2,y))
  }
  for(let i=-2;i<=2;i++){
    const w=17.2-1.4*i*i
    const z=11.35*i
    for(const sign of [-1,1]){
      paver(0,z+sign*4.73,w,.43,P.trim)
      paver(sign*(w/2-.217),z,.43,9.06,P.trim)
      paver(sign*(w/2+1.51),z,.164,10.74,P.dark)
    }
    if(g.level<1)continue
    for(let j=-3;j<=3;j++){
      const x=j*w/8
      paver(x,z,.29,.29,P.iron)
      if(g.level<2)continue
      g.rod(at(x,z,.036),at(x,z,.056),.106,P.silver,8)
      g.rod(at(x,z,.056),at(x,z,.068),.057,P.iron,7)
    }
  }
}
