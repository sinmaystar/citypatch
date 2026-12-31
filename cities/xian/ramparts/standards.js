import {paint} from './materials.js'

const {sin,cos,PI,hypot}=Math
const iron=paint(0x3b3e45,9,.16)
const lanternSilk=paint(0xa82121,28)
const fineSilk=[[-.248,.103],[-.012,.224],[.123,.204],[.242,.132]]
const farSilk=[[-.354,.149],[.32,.188]]

const oldSilk=paint(0x762635,28)
function lantern(k,[x,y,z],folded){
 const skin=k.fine?fineSilk:farSilk,n=k.fine?8:5
 const point=([h,r],u)=>[x+sin(2*PI*u)*r,y+h,z+cos(2*PI*u)*r]
 for(let j=1;j<skin.length;j++){
  const a=skin[j-1],b=skin[j]
  for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n
   k.face(folded?oldSilk:lanternSilk,point(a,u),point(a,v),point(b,v),point(b,u),1,[u,v,v,u],[a[0],a[0],b[0],b[0]])
  }
 }
}

// Cut iron scrolls at the top of the pole. Each strip tapers from
// the arm towards an open curl. Dimensions are in the plane of the flag.
const scrolls=[
 [[-.152,4.84,.018],[-.083,4.82,.054],[.004,4.78,.106],[.094,4.69,.08],[.217,4.665,.051],
  [.392,4.668,.056],[.59,4.69,.044],[.736,4.731,.026],[.794,4.815,.026],[.881,4.843,.021],[.981,4.977,.012]],
 [[.081,4.8,.034],[.244,4.748,.022],[.221,4.703,.021],[.34,4.661,.021]],
 [[.02,4.83,.033],[.048,4.92,.026],[.109,4.952,.026],[.161,4.932,.021],[.129,4.877,.015],[.08,4.884,.011]],
 [[.529,4.706,.054],[.439,4.779,.04],[.38,4.856,.031],[.403,4.917,.027],[.469,4.947,.025],
  [.568,4.916,.037],[.658,4.835,.041],[.722,4.811,.009]],
 [[.582,4.886,.019],[.47,4.997,.016],[.394,5.078,.005]],
 [[-.018,4.77,.059],[-.142,4.762,.032],[-.215,4.718,.029],[-.231,4.656,.025],[-.203,4.62,.024],
  [-.165,4.651,.019],[-.161,4.69,.011]],
 [[-.026,4.702,.043],[-.106,4.65,.023],[-.098,4.598,.018],[-.048,4.57,.01]],
 [[.016,4.626,.03],[.054,4.561,.022],[.106,4.54,.017],[.131,4.578,.008]]
].map(curve=>curve.map(([x,y,r],i)=>{
 const [l,a]=curve[i-1]??curve[i],[u,b]=curve[i+1]??curve[i]
 const t=r/hypot(u-l,b-a)
 return [[x+(b-a)*t,y-(u-l)*t],[x-(b-a)*t,y+(u-l)*t]]
}))

function scrollwork(k,q){
 for(const strip of scrolls)for(let i=1;i<strip.length;i++){
  const [a,b]=strip[i-1],[c,d]=strip[i]
  k.face(iron,q(...a),q(...c),q(...d),q(...b))
 }
 k.rod(iron,q(.009,4.772),q(.145,4.684),.091,.043,4)
 k.rod(iron,q(.356,4.633),q(.702,4.633),.029,.02,4)
 k.rod(iron,q(0,6.087),q(0,6.172),.043,.016,5)
}

const tassel=paint(0x9d1c1d,7,.73),collar=paint(0xb1392b,12,1.31)
function fringe(k,[x,y,z]){
 const f=(t,h,r)=>[x+r*sin(t),y+h,z+r*cos(t)]
 for(let i=0;i<9;i++){
  const t=i*2*PI/9,h=-.196+.019*sin(i*5)
  k.face(tassel,f(t,0,.119),f(t+.687,0,.119),f(t+.656,h,.126),f(t+.115,h,.131),1,[0,0,.18,.18])
 }
}

export function standard(k,p,t,folded=false){
 const q=(x,y,d=-.78)=>p(t+x,y,d)
 k.glow(q(.69,.081,-1.96),-3.8,.177,.064,.018)
 k.rod(iron,q(0,0),q(0,3.761),.066,.044)
 if(k.fine){
  k.rod(iron,q(0,0),q(0,.25),.16,.15,7)
  k.rod(iron,q(0,.25),q(0,.54),.14,.078,7)
  const bend=u=>q(-.263*sin(PI*u)**2,3.761+.811*u)
  for(let j=0;j<6;j++)k.rod(iron,bend(j/6),bend((j+1)/6),.044,.046)
  scrollwork(k,q)
 }else k.rod(iron,q(0,3.761),q(0,4.572),.044)
 k.rod(iron,q(0,4.589),q(.69,4.632),.062,.046)
 k.rod(iron,q(0,4.514),q(0,6.391),.028,.013,4)
 k.rod(iron,q(.69,4.409),q(.69,4.655),.019,.021,4)
 for(let i=0;i<3;i++){
  const y=4.11-.674*i
  k.glow(q(.69,y),.946,.277,.071,.012)
  lantern(k,q(.69,y),folded)
  if(k.fine){
   k.rod(iron,q(.69,y+.242),q(.69,y+.32),.132,.137,7)
   k.rod(iron,q(.69,y-.354),q(.69,y-.248),.121,.108,7)
   k.rod(collar,q(.69,y-.317),q(.69,y-.291),.126,.127,6)
  }
 }
 if(k.fine)fringe(k,q(.69,2.426))
 else k.rod(collar,q(.69,2.42),q(.69,2.225),.091,.138,6)
 const silk=folded?paint(0xa34743,50,q(0,0)[0]):paint(0xc53422,7,.46)
 const patch=(l,r,y,h)=>{
  const f=(u,v)=>{
   if(!folded)return q(.739*u,5.175+.793*v-u*(.105+.129*v))
   const fall=u*(.094+.262*v)+.058*sin(7*u)*v
   const fold=(1-v)*sin(u*9)+v*sin(u*9+.714)
   return q(.691*u,5.229+.793*v-fall,-.78+.119*u*fold)
  }
  k.face(silk,f(l,y),f(r,y),f(r,h),f(l,h),1,[l,r,r,l])
 }
 const n=k.fine?6:2
 for(let j=0;j<n;j++){
  const l=j/n,r=(j+1)/n
  patch(l,r,0,1)
 }
 if(k.fine)for(const y of [0,.219,.748])patch(1,folded?1.357-y*.19:1.396,y,y+.086)
}
