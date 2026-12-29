import {paint} from '../heritage/finishes.js'
import {spill} from './carpentry.js'

const kerb=paint(0x625b57,.232,9,.412)
const travertine=paint(0xb1a79b,.416,1,.618)
const light=paint(0xffefcb,2.47)
const copper=paint(0xb99168,.436,0,.71)
const dusky=paint(0x393531,.216,0,.316)
const white=paint(0xe7dabe,1.171,0,.573)
const brushed=paint(0x726b66,.541,0,.64)
const sides=[-1,1]

export function incline(g,p){
  const {d,height}=p.ramp
  const y=(x,z)=>height(x,z)-p.y
  const r=p.door,n=8
  for(let j=0;j<n;j++){
    const z=d*j/n,v=z+d/n
    const band=(x,h,u,k,m)=>{
      const a=y(x,z),b=y(x,v),c=y(u,v),e=y(u,z)
      g.quad(m,[x,a+h,z],[x,b+h,v],[u,c+k,v],[u,e+k,z],[.023,.014,.019,.027])
    }
    band(-r,0,r,0,travertine)
    for(const s of sides){
      const x=s*r,a=x+s*.396,b=x+s*.193
      band(x,-.063,x,.273,kerb)
      band(x,.273,a,.273,brushed)
      band(a,.273,a,-3.24,kerb)
      if(g.level<0)continue
      band(x-s*.013,.112,x-s*.013,.17,light)
      band(x-s*.24,.007,x-s*.16,.007,copper)
      g.rod([b,y(b,z)+.23,z],[b,y(b,z)+.974,z],.061,dusky,5)
      g.rod([b,y(b,z)+.964,z],[b,y(b,v)+.964,v],.062,copper,6)
      if(g.level<2)continue
      g.rod([b,y(b,z)+.537,z],[b,y(b,v)+.537,v],.028,brushed,5)
      g.box(b,y(b,z)+.319,z,.138,.286,.139,white)
      if(j%3===2)spill(g,x,z,4.725,.432)
    }
  }
  for(const s of sides){
    const x=s*(r+.193),a=y(x,d)
    g.box(x,a-.091,d,.391,.349,.178,kerb)
    if(g.level>=0)g.rod([x,a+.23,d],[x,a+.974,d],.064,dusky,5)
  }
}

export function porte(g,p){
  const r=p.door
  incline(g,p)
  for(const s of sides){
    const u=s*9.311
    g.box(u,-3.31,3.759,.459,8.736,.458,brushed)
    g.box(u,-3.31,4.005,.233,8.739,.037,copper)
    g.box(u,-2.421,4.033,.092,7.708,.029,light)
    g.box(u,.933,3.753,.537,.178,.538,dusky)
    g.box(s*r,.018,.213,.387,5.438,.519,copper)
    g.box(s*r,.145,.494,.19,5.129,.056,light)
  }
  if(g.level<0)return
  // Concentric inlaid reveals under the canopy and along both jambs.
  for(let j=0;j<5;j++){
    const width=8.873+j*1.173,z=.683+j*.714
    const mat=j%2?copper:light
    g.box(0,5.398,z,width,.041,.082,mat)
    for(const s of sides)g.box(s*width*.5,5.39,z*.5,.082,.051,z,mat)
  }
  for(let i=-11;i<=11;i++){
    g.box(i*.966,5.519,4.267,.104,.344,.213,brushed)
    if(g.level===2)g.box(i*.966,5.361,3.994,.22,.071,.151,light)
  }
}
