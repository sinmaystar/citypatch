import {roofHeight} from './hip.js'
import {P} from './material.js'

const {ceil,sin,PI}=Math

function skin(g,r,side,sign){
  const {u,v,w,d,y,h,ridge}=r
  const length=side?d:w,run=side?(w-ridge)*.5:d*.5
  const n=g.level===2?ceil(length/3.16)*2:g.level> -1?12:4
  const rows=g.level===2?6:g.level> -1?4:2
  const point=(j,t,lift=0)=>{
    const a=(w+(ridge-w)*t)*.5,b=d*(1-t)*.5
    const x=(side?sign:j)*a,z=(side?j:sign)*b
    return [u+x,roofHeight(r,x,z)+lift,v+z]
  }
  const tex=(j,t)=>[j*(side?d*(1-t):w+(ridge-w)*t)*.5,t*run]
  for(let i=0;i<n;i++){
    const l=i*2/n-1,r=(i+1)*2/n-1
    for(let k=0;k<rows;k++){
      const a=k/rows,b=(k+1)/rows
      const uv=[...tex(l,a),...tex(r,a),...tex(r,b),...tex(l,b)]
      g.quad(P.shingle,point(l,a),point(r,a),point(r,b),point(l,b),uv)
    }
    const band=(p,a,b)=>g.quad(p,point(l,0,a),point(r,0,a),point(r,0,b),point(l,0,b))
    band(P.tile,0,-.29)
    band(P.iron,-.29,-.62)
    const soffit=j=>{
      const [x,,z]=point(j,0)
      return [u+(x-u)*.42,y-.62,v+(z-v)*.42]
    }
    g.quad(P.walnut,point(l,0,-.62),point(r,0,-.62),soffit(r),soffit(l))
    if(g.level>0)band(P.brass,-.288,-.24)
    if(g.level===2){
      const j=(l+r)*.5
      g.rod(point(j,0,-.22),point(j,.186,-.26),.152,P.tile,5,.123)
      g.rod(point(j,0,-.516),point(j,.29,-.907),.109,P.walnut,4,.137)
    }
  }
  if(!side){
    for(const j of [-1,1])for(let i=0;i<rows;i++){
      const a=point(j,i/rows,.092),b=point(j,(i+1)/rows,.092)
      g.rod(a,b,g.level<0?.214:.182,P.tile,5,.182,false)
      if(i===0&&g.level>0)g.rod(a,[a[0]+.176*j,a[1]+.637,a[2]+.192*sign],.215,P.tile,6,.062)
    }
  }
  if(g.level<1)return
  const brackets=ceil(length/2.4)
  for(let i=0;i<brackets;i++){
    const j=(i+.5)*2/brackets-1
    const [x,b,z]=point(j,.081,-.91)
    const rise=sin((j+1)*PI*.5)*.06
    g.box(x,b-rise,z,side?1.45:.24,.276,side?.24:1.45,P.bronze)
  }
  if(!side&&sign===1){
    for(const j of [-1,1]){
      const x=u+j*ridge/2
      g.rod([x,y+h,v],[x+j*.24,y+h+.79,v],.313,P.tile,6,.087)
    }
  }
}

export function eaves(g,s){
  for(const r of s.hips){
    for(const sign of [-1,1]){
      skin(g,r,false,sign)
      skin(g,r,true,sign)
    }
    const {u,v,ridge,y,h}=r
    g.box(u,y+h-.012,v,ridge+.26,.264,.512,P.tile)
    if(g.level>0)g.box(u,y+h+.237,v,ridge+.134,.087,.224,P.iron)
  }
}
