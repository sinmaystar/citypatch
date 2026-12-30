import {paint} from './materials.js'

const {abs,sin,cos,ceil,PI}=Math
const stone=paint(0x92928f,16,.16),light=paint(0xa49c90,2,.12),edge=paint(0x777677,16,.126)
const fleck=paint(0xaba79d,5,.14),iron=paint(0x36393d,9,.04),bronze=paint(0x827563,10,.26)
const cut=paint(0x626260,5,.06)

function bollard(k,[x,y,z]){
 const p=h=>[x,y+h,z],sides=k.fine?12:7
 k.rod(cut,p(-.03),p(.073),.225,.224,sides)
 k.rod(fleck,p(.073),p(.49),.219,.159,sides)
 k.rod(cut,p(.49),p(.511),.16,.16,sides)
 k.rod(fleck,p(.511),p(.582),.161,.135,sides)
 k.rod(light,p(.582),p(.609),.135,0,sides)
 if(!k.fine)return
 k.rod(bronze,p(.394),p(.433),.179,.174,sides)
 for(let i=0;i<8;i++){
  const u=i*PI/4
  const ring=(a,r)=>[x+r*sin(a),y+.019,z+r*cos(a)]
  k.shadow(ring(u,.178),ring(u+PI/4,.178),ring(u+PI/4,.424),ring(u,.424),.39)
 }
}

function treeBox(k,t,height){
 const {x,z}=t,y=height(x,z)
 const frame=paint(0x726b61,2,.07)
 k.box(0x52443a,x,y-.006,z,1.61,.067,1.61)
 for(const sign of [-1,1]){
  k.box(frame,x+sign*.867,y+.03,z,.15,.115,1.88)
  k.box(frame,x,y+.03,z+sign*.867,1.584,.115,.15)
 }
 if(!k.fine)return
 for(const sign of [-1,1])for(let j=-5;j<=5;j++){
  const gap=abs(j)<3?.407:0
  k.box(iron,x+j*.138,y+.048,z+sign*(.398+.5*gap),.037,.032,.794-gap)
 }
}

export function forecourt(k,data,{x0,x1,z,w,blocks,roofY}){
 const span=abs(x1-x0),sign=Math.sign(x1-x0),n=ceil(span/3.1)
 const p=(d,u,h=0)=>{
  const x=x0+d*sign
  return [x,roofY(x,z+u)+h,z+u]
 }
 const strip=(tone,a,b,l,r,h=0)=>k.tread(tone,p(a,l,h),p(a,r,h),p(b,r,h),p(b,l,h))
 for(let j=0;j<n;j++){
  const a=span*j/n,b=span*(j+1)/n
  strip(stone,a,b,-5.18,5.18)
  for(const s of [-1,1]){
   strip(edge,a,b,s*5.18,s*5.44)
   strip(iron,a,b,s*5.44,s*5.49)
   strip(light,a,b,s*5.49,s*6.07)
   for(const r of [6.07,10,14,18,22,26]){
    if(r<w)strip(light,a,b,s*r,s*Math.min(w,r===6.07?10:r+4))
   }
   strip(edge,a,b,s*(w-.29),s*w,.019)
   if(k.fine&&j%3===2){
    const v=(a+b)*.5
    strip(iron,v-.428,v+.428,s*5.443,s*5.743,.021)
    for(let i=-7;i<=7;i++){
     const x=v+i*.053
     strip(0x767676,x-.012,x+.012,s*5.46,s*5.721,.026)
    }
   }
  }
 }
 if(k.level<0)return
 for(const block of blocks)bollard(k,block)
 if(!k.near)return
 for(const t of data.plants?.trunks(x0,z,w,x1,z)??[]){
  if(abs(t.z-z)>w-.95||abs(t.x-.5*(x0+x1))>span*.5-.95)continue
  treeBox(k,t,roofY)
 }
 const turns=ceil(w*.66)
 for(let j=0;j<turns;j++){
  const l=(2*j/turns-1)*w,r=l+2*w/turns
  k.shadow(p(0,l,.027),p(0,r,.027),p(3.4,r,.027),p(3.4,l,.027),.57)
 }
}
