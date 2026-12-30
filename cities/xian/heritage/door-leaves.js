import {paint,M} from './finishes.js'

const iron=paint(0x42372a,.44,3,.49)
const vermilion=paint(0x85281b,.73,3,.177)
const sunk=paint(0x621a11,.372,3,.118)
const rivet=paint(0xa88342,.817,3,.68)
const join=paint(0x3d1913,.24,3,.114)

function pull(g,x,y,z){
 g.box(x,y-.108,z,.15,.21,.034,iron)
 const knot=[x,y+.039,z+.063]
 g.rod([x,y+.039,z],knot,.044,rivet,8,.037)
 const at=i=>[x+.081*Math.cos(i*Math.PI/6),y-.036+.091*Math.sin(i*Math.PI/6),z+.074]
 for(let j=0;j<12;j++)g.rod(at(j),at(j+1),.011,rivet,4,.011,false)
}

export function leaf(g,l,r,z,h,open=false){
 const w=r-l,x=(l+r)/2
 g.box(x,.079,z-.054,w,h-.079,.108,vermilion)
 if(g.level<1)return
 const min=.184,max=h-.12
 g.wall(l+.082,min,r-.082,max,z+.002,sunk)
 const count=Math.max(3,Math.round(w/.219))
 for(let j=0;j<count;j++){
  const u=l+.082+(w-.164)*j/count,v=l+.082+(w-.164)*(j+1)/count
  g.wall(u+.003,min,v-.003,max,z+.004,j%3===2?M.red:vermilion,[u,.083,v,h])
 }
 for(const a of [l+.031,r-.031])g.box(a,.077,z+.007,.058,h-.084,.038,vermilion)
 for(const y of [.149,h*.376,h-.103])g.box(x,y-.047,z+.016,w,.094,.048,vermilion)
 if(g.level<2)return
 const n=w>1.042?5:3
 for(let row=0;row<5;row++){
  const y=min+.116+(max-min-.232)*row/4
  for(let i=0;i<n;i++){
   const v=l+.131+(w-.262)*i/(n-1)
   g.rod([v,y,z+.003],[v,y,z+.046],.032,rivet,5,.016)
  }
 }
 for(const t of [l+.077,r-.077])g.wall(t-.004,min,t+.004,max,z+.026,join)
 if(open||w>1.06)pull(g,open?l+.172:x+.061,1.17,z+.037)
}
