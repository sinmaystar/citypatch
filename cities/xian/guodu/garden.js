import {position} from '../heritage/layout.js'
import {P,letters} from './material.js'

const {sin,cos,ceil,PI}=Math

export function fan(g,s){
  const n=22
  const point=([v,l,r],i)=>{
    const u=l+(r-l)*i/n
    return [u,s.height(...position(g.frame,u,v))-s.y,v]
  }
  for(let j=1;j<s.edge.length;j++){
    const a=s.edge[j-1],b=s.edge[j]
    for(let i=0;i<n;i++){
      g.quad(P.lawn,point(a,i),point(a,i+1),point(b,i+1),point(b,i))
    }
  }
}

export function pool(g,s){
  const {w,d,spill}=s
  const r=w/2,b=d/2
  g.box(0,-1.13,0,w,.91,d,P.dark)
  g.floor(-r+.08,-b+.08,r-.08,b-.08,0,P.water)
  for(const side of [-1,1]){
    g.box(side*(r-.145),-.31,0,.29,.5,d,P.trim)
    if(side>0&&spill){
      g.box(0,-.27,b-.21,w-.56,.302,.42,P.iron)
      g.wall(-r+.36,-.162,r-.36,.037,b+.033,P.water)
      continue
    }
    g.box(0,-.31,side*(b-.145),w-.57,.5,.29,P.trim)
    if(g.level<1)continue
    g.box(side*(r-.15),.174,0,.36,.043,d,P.ivory)
    g.box(0,.174,side*(b-.15),w-.56,.043,.36,P.ivory)
  }
  if(g.level<1)return
  const n=ceil(w/2.63)
  for(const side of [-1,1])for(let i=1;i<n;i++){
    const x=w*(i/n-.5),z=side*(b-1.29)
    g.rod([x,-.15,z],[x,.064,z],.089,P.steel,6,.083)
    g.rod([x,.064,z],[x,.11,z],.061,P.brass,6,.043)
    g.rod([x,.109,z],[x,.116,z],.026,P.black,6,.026)
  }
}

export function mast(g){
  g.box(0,-.39,0,1.44,.78,1.44,P.trim)
  g.box(0,.39,0,1.15,.23,1.15,P.granite)
  g.rod([0,.62,0],[0,13.62,0],.118,P.silver,7,.051)
  g.rod([0,13.62,0],[0,13.79,0],.114,P.brass,6,.073)
  if(g.level>=1)g.rod([.151,1.26,0],[.085,13.49,0],.012,P.white,4)
}

export function islet(g){
  g.box(0,-1.12,0,3.69,2.16,3.69,P.dark)
  g.box(0,1.04,0,3.43,.21,3.43,P.trim)
  g.box(0,1.25,0,3.28,.215,3.28,P.hedge)
}

export function boulder(g,s){
  const {h,w,d}=s
  const point=(i,t)=>{
    const a=2*PI*i/24,dx=cos(a),dz=sin(a)
    const x=dx*.5*w*(.92+.089*sin(3*t)+.031*sin(7*a+t))
    const y=t*h*(.94+.067*cos(5*a)+.051*sin(3*a))
    const z=d*.5*(dz>0?Math.min(1,dz*1.95):dz)*(.959+.033*cos(8*a+t))
    return [x,y,z]
  }
  for(let i=0;i<24;i++){
    const levels=[-.48,.21,.67,.94]
    for(let j=1;j<levels.length;j++){
      const a=levels[j-1],b=levels[j]
      g.quad(P.boulder,point(i,a),point(i+1,a),point(i+1,b),point(i,b))
    }
    const end=[0,h*.965,0]
    g.quad(P.boulder,end,point(i,.94),point(i+1,.94),end)
  }
  if(g.level>=0)letters(g,s.inscription,0,h*.313,d*.51,w*.716,h*.294,P.red)
}

export function stoneBook(g,s){
  g.box(0,-.55,0,s.w,.87,s.d,P.dark)
  g.box(0,.31,0,11.51,.26,3.26,P.trim)
  for(const sign of [-1,1]){
    const a=sign*.03,b=sign*5.34
    const p=[a,1.013,1.36],q=[b,.824,1.36]
    g.quad(P.bronze,p,q,[b,.824,-1.36],[a,1.013,-1.36])
    g.quad(P.brass,p,q,[b,.57,1.36],[a,.57,1.36])
    g.quad(P.bronze,[b,.824,-1.36],q,[b,.57,1.36],[b,.57,-1.36])
    g.quad(P.brass,[a,1.013,-1.36],[b,.824,-1.36],[b,.57,-1.36],[a,.57,-1.36])
    if(g.level<1)continue
    for(let i=-4;i<=4;i++){
      const z=i*.229,r=sign*(4.59-.149*(i%3))
      g.quad(P.gold,[a*9,1.021,z],[r,.874,z],[r,.874,z+.018],[a*9,1.021,z+.018])
    }
  }
}
