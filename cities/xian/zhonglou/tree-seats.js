import {forecourt} from './layout.js'
import {P,paint} from './material.js'

const {PI,sin,cos,min}=Math
const plum=paint(0x834132,.087,1),loam=paint(0x4b3521,.026,1)
const cast=paint(0x483528,.035,0,.32),cord=paint(0xeeb64a,5.27,0,0,2)
const lights=[P.red,paint(0x38ab85,4.84,0,0,2),cord,paint(0x745be4,3.88,0,0,2)]

function paving(m,rise){
 const {left,right,end}=forecourt
 const pt=(x,z)=>[x,rise(x,z),z]
 const skirt=(x,z)=>[x,rise(x,z)-.285,z]
 const bands=[9.5,13,17.8,18.04,22.99,23.23,26.36,end]
 for(let x=left;x<right;){
  const b=min(x+3.42,right)
  for(let i=1;i<bands.length;i++){
   const z=bands[i-1],t=bands[i]
   const material=t-z<.4?P.dark:t===end?P.ash:P.paving
   const dim=z===18.04?[.92,.92,.92,.92]:null
   m.quad(material,pt(x,t),pt(b,t),pt(b,z),pt(x,z),undefined,dim)
   for(const a of [left,right])if(x===a||b===a)
    m.quad(P.granite,skirt(a,z),skirt(a,t),pt(a,t),pt(a,z))
  }
  m.quad(P.granite,skirt(x,end),skirt(b,end),pt(b,end),pt(x,end))
  x=b
 }
}

// Warm wire wraps spiral up the guards. Coloured pendants hang below
// the first fork, with the same positions across changes in detail.
function stringLights(m,u,v,y,index){
 const near=m.level===2
 const point=(a,r,h)=>[u+r*cos(a),y+h,v+r*sin(a)]
 const bulb=(a,r,h,tint)=>{
  const p=point(a,r,h)
  m.rod(p,point(a,r,h+.176),.104,tint,near?7:4,.088)
  if(near)m.rod(point(a,r,h+.176),point(a,r,h+.213),.051,cast,5)
 }
 const n=near?10:6
 for(let i=0;i<4;i++){
  const a=PI*(i*.5+.154)
  m.rod(point(a,.281,0),point(a,.281,1.46),.019,cast,4)
 }
 const turns=near?13:8
 for(let j=0;j<turns*n;j++){
  const p=i=>point(i*2*PI/n,.303,.084+1.37*i/(turns*n))
  m.rod(p(j),p(j+1),near?.017:.036,cord,4,near?.017:.036,false)
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3+index*.69
  const r=.967+.443*sin(i*3.88+index),h=1.757+.263*cos(3.6*i)
  if(near)m.rod(point(a,r,h+.18),point(a,r,2.644),.007,cast,3)
  bulb(a,r,h,lights[(i*3+index)%4])
 }
}

export function treeSeats(m,site){
 paving(m,site.paving)
 for(const [i,{u,v,base}] of site.seats.entries()){
  const part=(x,h,z,w,r,d,tint)=>m.box(u+x,base+h,v+z,w,r,d,tint)
  part(0,-.09,0,3.14,.692,2.14,plum)
  part(0,.568,0,3.38,.107,2.32,P.dark)
  part(0,.673,0,3.03,.023,1.98,loam)
  for(const side of [-1,1])part(1.24*side,.0,1.315,.203,.417,.493,P.steel)
  part(0,.294,1.367,3.29,.079,.323,P.dark)
  if(m.level===2){
   for(let j=0;j<5;j++)part(0,.37,1.215+j*.092,3.38,.086,.083,P.wood)
   for(const side of [-1,1]){
    for(let j=-2;j<=2;j++)part(j*.614,.081,1.074*side,.59,.442,.034,plum)
    part(1.573*side,.071,0,.039,.48,1.977,plum)
    part(1.57*side,.498,0,.024,.021,2.16,P.brass)
   }
  }else part(0,.37,1.393,3.38,.086,.46,P.wood)
  if(m.level>=1)stringLights(m,u,v,base+.693,i)
 }
}
