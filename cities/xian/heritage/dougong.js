import {M,paint} from './finishes.js'

const edges=paint(0xb99a51,2.44,3,.23)
const timber=paint(0x634833,1.78,3)
const dullGold=paint(0x846139,1.56,3,.13)
const green=paint(0x486759,1.79,3,.11)
const underside=paint(0x413024,.96,3)
const endgrain=paint(0xb08545,1.97,3,.15)
const half=[.82,.82,.48,.48]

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
