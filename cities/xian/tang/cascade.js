import {paint} from '../heritage/finishes.js'
import {P} from './material.js'

const {sin,cos,max,min}=Math
const ash=paint(0x665c51,.16,9,.31)
const brook=paint(0x93b8c7,1.18,0,.73,10)
const foam=paint(0xd0eefb,1.83,0,.39,10)
const rock=paint(0x504941,.12,0,.43)

// Alternating jets spill over the stone lintels. A widening sheet and a
// low white fan at each impact share the animated, world-space water grain.
function fall(g,z,w,h,seed){
  const count=g.level<1?3:g.level===2?13:6
  const width=2.68+.41*sin(seed*3.54)
  const bands=g.level===2?15:g.level>0?6:2
  const point=(t,u)=>{
    const power=.104*sin(23.72*u+seed*4.61)+.063*cos(14.72*u+seed*1.63)
    const reach=width*t+power*t
    const suffix=.31*sin(seed+.22*u)
    return [-4.93-reach,h-(h+.143+power)*t*t,z+u*w*(.5+.102*t)+suffix*t]
  }
  for(let j=0;j<bands;j++){
    const u=j/bands*2-1,v=(j+1)/bands*2-1
    for(let k=0;k<count;k++){
      const a=k/count,b=(k+1)/count
      g.quad(brook,point(a,u),point(a,v),point(b,v),point(b,u),[u,a,v,b])
    }
    if(g.level<0)continue
    const toe=(u,t)=>{
      const [x,,v]=point(1,u)
      const r=.36+.21*sin(seed*1.67+u*18.815)+.139*cos(u*13.59)
      return [x-t*(1.41+r),r*4.1*t*(1-t)-.072,v+u*t*.83]
    }
    for(let k=0;k<4;k++){
      const a=k*.25,b=a+.25
      g.quad(foam,toe(u,a),toe(v,a),toe(v,b),toe(u,b),[u,a+1,v,b+1])
    }
  }
  if(g.level<2)return
  for(let i=0;i<18;i++){
    const a=seed+2.75*i
    const x=-5.07-width+.42*sin(a)
    const v=z+w*.5*cos(a)
    const y=.31+.48*sin(a*1.89)**2
    const p=(t,d)=>[x-(1.08+.615*cos(seed+a))*t,.02+y*4*t*(1-t),v+d+t*sin(a)]
    for(let j=0;j<3;j++){
      const t=j/3,q=t+1/3
      g.quad(foam,p(t,-.013),p(t,.013),p(q,.013),p(q,-.013),[0,t+2,1,q+2])
    }
  }
}

export function cascade(batch,p){
  const {points}=p
  const g=batch.facade(p)
  for(let i=0;i<points.length-1;i++){
    const a=points[i][1]-p.z,b=points[i+1][1]-p.z,z=(a+b)*.5
    const h=points[i][2]-p.y-.13,k=points[i+1][2]-p.y-.13
    g.quad(ash,[1.94,-2,a],[1.94,-2,b],[1.94,k,b],[1.94,h,a])
    g.quad(P.dark,[-4.91,-2,a],[-4.91,-2,b],[-4.91,k,b],[-4.91,h,a])
    g.quad(P.dark,[-4.91,h,a],[-4.91,k,b],[1.94,k,b],[1.94,h,a])
    if(i===0||i===points.length-2)continue
    if(z>-18&&z<14){
      const y=min(h,k)-.64+.12*cos(i*3.16)
      g.box(-4.926,y-.233,z,.717,.238,b-a-.51,P.stone)
      g.box(-5.273,y-.31,z,.11,.119,b-a-.627,P.whiteRidge)
      fall(g,z,b-a-.638,y,i)
    }
    if(batch.level<0)continue
    const y=max(h,k)
    g.box(-4.91,-.91,a,.516,y+.91,.412,P.stone)
    g.box(-4.91,y-.43,a,.82,.235,.663,P.ochre)
    if(batch.level===2){
      for(let j=0;j<4;j++){
        const q=.5+.27*cos(i*2.74+j*5.69)
        const u=-6.95-.77*j
        const v=a+.23*sin(i+j*.84)
          const b=u+q*.39
          g.rod([u,-.68,v],[b,q*.74,v+.18],q*1.87,rock,6,q*1.36,false)
          g.rod([b,q*.74,v+.18],[b+.18,q,v+.14],q*1.36,rock,6,q*.76)
          g.rod([b-.69,-.27,v-.41],[b-.55,q*.49,v-.58],q*.82,P.dark,5,q*.43)
      }
    }
  }
}
