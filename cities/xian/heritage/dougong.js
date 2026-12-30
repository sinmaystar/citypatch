import {M,paint} from './finishes.js'

const edges=paint(0xb99a51,2.44,3,.23)
const timber=paint(0x634833,1.78,3)
const dullGold=paint(0x846139,1.56,3,.13)
const green=paint(0x486759,1.79,3,.11)
const underside=paint(0x413024,.96,3)
const endgrain=paint(0xb08545,1.97,3,.15)
const half=[.82,.82,.48,.48]

// 雀替. The scalloped underside meets the column below the tie.
// Paint both exposed faces because the gallery is open to pedestrians.
export function spandrel(g,x,y,z,side){
 const profile=g.level===2?[[0,.319],[.16,.226],[.29,.176],[.47,.151],[.61,.166],
  [.72,.203],[.756,.251],[.815,.225],[1,.02]]:[[0,.319],[.45,.143],[.77,.243],[1,.02]]
 const at=(t,h,d)=>[x+side*(.169+t*.532),y-h,z+d]
 const depth=.123
 for(let j=1;j<profile.length;j++){
  const [a,h]=profile[j-1],[b,k]=profile[j]
  for(const d of [depth,-depth]){
   const coords=[a,1.-h*3,b,1.-k*3,b,1,a,1]
   g.quad(M.apron,at(a,h,d),at(b,k,d),at(b,0,d),at(a,0,d),coords)
   if(g.level===2)g.quad(edges,at(a,h,d*1.057),at(b,k,d*1.057),
    at(b,k-.019,d*1.057),at(a,h-.019,d*1.057))
  }
  g.quad(underside,at(a,h,-depth),at(b,k,-depth),at(b,k,depth),at(a,h,depth))
 }
}

// From the great bearing block up through three courses of projecting
// arms. The narrow inclined members are seen end-on from the street.
export function brackets(g,x,y,z,s,upper){
 const close=g.level===2
 const wood=upper?dullGold:green
 const point=(u,v,w)=>[x+u*s,y+v*s,z+w*s]
 function block(a,h,d,r,t,f,ink,spread){
  const p=point(a-r,h,d),q=point(a+r,h,d)
  const b=r+spread
  const k=point(a+b,h+t,d),l=point(a-b,h+t,d)
  g.quad(ink,p,q,k,l,undefined,half)
  if(!close)return
  const back=d-f
  for(const sign of [-1,1]){
   const u=a+sign*r,v=a+sign*b
   g.quad(timber,point(u,h,d),point(v,h+t,d),point(v,h+t,back),point(u,h,back),undefined,[1,.81,.42,.61])
  }
  g.quad(underside,p,point(a-r,h,back),point(a+r,h,back),q)
 }
 block(0,0,.176,.158,.171,.303,endgrain,.074)
 for(let j=0;j<3;j++){
  const h=.167+j*.273,d=.309+j*.325,w=.251+j*.134
  // The heart timber runs towards the eave, under the next cantilever.
  const k=d+.183,a=h-.073
  const nose=point(-.092,a,k),tip=point(.092,a,k)
  g.quad(wood,nose,tip,point(.092,a+.167,k),point(-.092,a+.167,k))
  g.quad(underside,nose,point(-.092,a+.203,k-.74),point(.092,a+.203,k-.74),tip)
  if(close){
   g.quad(dullGold,point(-.077,a+.018,k+.004),point(.077,a+.018,k+.004),
    point(.077,a+.152,k+.004),point(-.077,a+.152,k+.004))
   for(const side of [-1,1]){
    const u=side*.092
    g.quad(timber,point(u,a,k),point(u,a+.21,k-.74),point(u,a+.37,k-.74),point(u,a+.167,k))
   }
  }
  // A lowered centre and swept shoulders put the feet of the paired blocks
  // above the centreline of the arm. Overhangs cast a fine shadow on it.
  block(0,h+.021,d,w-.095,.109,.214,wood,0)
  for(const side of [-1,1]){
   const near=side*(w-.096),far=side*(w+.117)
   const f=point(near,h+.02,d),b=point(far,h+.144,d)
   g.quad(wood,f,b,point(far,h+.208,d),point(near,h+.131,d),undefined,[1,.71,.59,.76])
   if(close){
    g.quad(underside,f,point(near,h+.02,d-.211),point(far,h+.144,d-.211),b)
    g.quad(dullGold,point(near,h+.043,d+.005),point(far,h+.157,d+.005),
     point(far,h+.181,d+.005),point(near,h+.066,d+.005))
   }
   const center=w+.021
   block(side*center,h+.173,d+.035,.075,.117,.217,upper?timber:endgrain,.024)
  }
  if(close)g.quad(upper?edges:M.azure,point(-w+.095,h+.042,d+.005),point(w-.095,h+.042,d+.005),
   point(w-.095,h+.103,d+.005),point(-w+.095,h+.103,d+.005))
 }
}
