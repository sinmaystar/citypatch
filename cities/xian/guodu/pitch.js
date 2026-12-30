import {position} from '../heritage/layout.js'
import {main} from './laps.js'
import {P} from './material.js'

const {PI,sin,cos}=Math

export function pitch(g,s){
  const half=main.straight/2,edge=s.w/2
  const n=g.level===2?8:4,bends=n*6
  const at=(x,z)=>[x,s.height(x+s.x,z+s.z)-s.y,z]
  const rubber=(...p)=>g.quad(P.turf,...p,p.flatMap(([x,,z])=>[x,z]))
  const trim=(a,b)=>{
    const low=([x,y,z])=>[x,y-.233,z]
    g.quad(P.cement,a,b,low(b),low(a))
  }
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    const x=edge*i/n,u=edge*(i+1)/n,z=half*j/n,v=half*(j+1)/n
    const a=at(x,v),b=at(u,v),c=at(u,z),d=at(x,z)
    rubber(a,b,c,d)
    if(i===-n)trim(a,d)
    if(i===n-1)trim(b,c)
  }
  for(const sign of [-1,1]){
    const point=(i,j)=>{
      const angle=PI*j/bends,r=sign*edge*i/n
      return at(-r*cos(angle),sign*half+r*sin(angle))
    }
    for(let i=0;i<n;i++)for(let j=0;j<bends;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
      rubber(a,b,c,d)
      if(i===n-1)trim(b,c)
    }
  }
}

export function goal(g,s,net){
  const n=g.level===2?10:6
  const a=3.72,b=2.28
  const p=(x,y,z=0)=>[x,y+s.height(...position(g.frame,x,z))-s.y,z]
  for(const sign of [-1,1]){
    const x=sign*a
    g.rod(p(x,-.081),p(x,2.55),.06,P.white,n)
    g.rod(p(x,-.074,b),p(x,2.28,b),.037,P.silver,n)
    g.rod(p(x,.057),p(x,.057,b),.036,P.white,n)
    g.rod(p(x,2.5),p(x,2.24,b),.033,P.silver,n)
    g.rod(p(x,1.84),p(x,2.39,1.02),.026,P.silver,n)
    net?.quad(P.white,p(x,0),p(x,0,b),p(x,2.24,b),p(x,2.5),[0,0,23,0,23,22,0,25])
  }
  g.rod(p(-a,2.5),p(a,2.5),.06,P.white,n)
  g.rod(p(-a,2.24,b),p(a,2.24,b),.037,P.silver,n)
  g.rod(p(-a,.057,b),p(a,.057,b),.032,P.silver,n)
  net?.quad(P.white,p(-a,2.5),p(a,2.5),p(a,2.24,b),p(-a,2.24,b),[0,0,74,23])
  net?.quad(P.white,p(-a,0,b),p(a,0,b),p(a,2.24,b),p(-a,2.24,b),[0,0,74,22])
}

export function corner(g){
  g.rod([0,-.02,0],[0,1.61,0],.026,P.amber,6)
  const a=[0,1.57,0],b=[.237,1.533,.096],c=[.201,1.16,.073],d=[0,1.142,0]
  g.quad(P.vermilion,a,b,c,d)
  g.quad(P.amber,b,[.546,1.519,.005],[.57,1.133,-.018],c)
}
