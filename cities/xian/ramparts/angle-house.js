import {paint} from './materials.js'
import {roof} from './roofs.js'

const {PI,sin,cos}=Math
const brick=paint(0x998f84,1,.361),ash=paint(0x77736b,1,.213)
const pale=paint(0xaaa292,5,.248),wood=paint(0x512928,11,.373)
const iron=paint(0x383637,9,.121),brass=paint(0x91734d,10,.73)
const shade=paint(0x282525,0,.046)

// Lower door seen from the wall walk. The wooden leaves are shut.
function entrance({k,block,panel,q},w,lo,hi){
 const r=1.277,spring=lo+1.936,depth=-.353
 const curve=(i,r,d)=>q(r*cos(i*PI/20),spring+r*sin(i*PI/20),d)
 for(const s of [-1,1]){
  const u=r*s
  panel(brick,s*w/2,u,lo,hi,0)
  block(ash,u+s*.171,(spring+lo)/2,.041,.343,spring-lo+.016,.122)
  k.face(ash,q(u,lo),q(u,spring),q(u,spring,depth),q(u,lo,depth))
 }
 panel(wood,-r,r,lo,spring,depth)
 for(let i=0;i<20;i++){
  const a=r*cos(i*PI/20),b=r*cos((i+1)*PI/20)
  k.face(brick,curve(i,r,0),curve(i+1,r,0),q(b,hi),q(a,hi))
  k.face(wood,curve(i,r,depth),curve(i+1,r,depth),q(0,spring,depth))
  k.face(ash,curve(i,r,0),curve(i+1,r,0),curve(i+1,r,depth),curve(i,r,depth))
  for(const [d,r0,r1] of [[.088,r,r+.319],[.069,r+.319,r+.412]]){
   k.face(i%5?ash:brick,curve(i,r0,d),curve(i+1,r0,d),curve(i+1,r1,d),curve(i,r1,d))
  }
 }
 panel(shade,-.026,.026,lo,spring+r,depth+.006)
 block(pale,0,lo-.14,.177,3.29,.223,.673)
 if(!k.fine)return
 for(const s of [-1,1]){
  const point=(u,h,v)=>q(s*u,lo+h,depth+v)
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
   const u=.174+.225*i,v=.224+.377*j
   k.rod(iron,point(u,v,0),point(u,v,.034),.045,.013,6)
  }
  k.rod(brass,point(.198,1.345,.003),point(.198,1.345,.042),.137,.098,8)
  const ring=t=>point(.198+.092*cos(t),1.247+.109*sin(t),.073)
  for(let j=0;j<10;j++)k.rod(iron,ring(j*.2*PI),ring((j+1)*.2*PI),.016,.016,5)
 }
}

function openings({k,q,panel,block},w,lo,hi){
 const sill=lo+1.25,top=lo+2.745,step=w*.294
 const depth=-.436
 if(!k.near){
  panel(brick,-w/2,w/2,lo,hi,0)
  for(const x of [-step,0,step])panel(shade,x-.531,x+.531,sill,top,.026)
  return
 }
 panel(brick,-w/2,w/2,lo,sill,0)
 panel(brick,-w/2,w/2,top,hi,0)
 let start=-w/2
 for(const x of [-step,0,step]){
  const l=x-.531,r=x+.531
  panel(brick,start,l,sill,top,0)
  panel(shade,l,r,sill,top,depth)
  for(const u of [l,r])k.face(ash,q(u,sill),q(u,top),q(u,top,depth),q(u,sill,depth))
  for(const h of [sill,top])k.face(ash,q(l,h),q(r,h),q(r,h,depth),q(l,h,depth))
  block(pale,x,sill-.047,.017,1.19,.094,.134)
  block(wood,x,top+.053,.016,1.33,.113,.141)
  if(k.fine)for(let j=1;j<6;j++)block(iron,l+(r-l)*j/6,(sill+top)/2,-.232,.03,top-sill,.038)
  start=r
 }
 panel(brick,start,w/2,sill,top,0)
}

// Two storeys, masonry outward, an upper gallery on the city side.
// The same framing is visible on both 2022 and 2023 photographs.
export function angleHouse(frame,w,d,{facade,cornice,lattice,railing}){
 const {k,box}=frame
 for(const upper of [false,true]){
  const lo=upper?5.431:.471,hi=upper?10.176:5.431
  const width=upper?w-.914:w,depth=upper?d-.914:d
  box(pale,0,lo+.065,0,width+.114,.149,depth+.114)
  for(const end of [false,true])for(const sign of [-1,1]){
   const span=end?depth:width
   const wall=facade(frame,sign,end,(end?width:depth)/2)
   const {panel,q}=wall
   const inside=sign<0&&!end
   if(inside&&!upper&&k.level>=0)entrance(wall,span,lo,hi)
   else if(inside&&upper){
    panel(brick,-span/2,span/2,lo,hi,0)
    if(k.level>=0){
     railing(wall,span,3,lo+1.114,.467)
     for(let i=0;i<4;i++){
      const u=span*(i/3-.5)
      k.rod(wood,q(u,lo+.893,.613),q(u,hi-.541,.613),.144,.133,8)
      if(i<3)lattice(wall,u+span/6,lo+1.804,span*.233,1.569,true)
     }
    }
   }else openings(wall,span,lo,hi)
   if(k.level>=0)cornice(wall,span,hi,3,.244,false)
  }
  const eave=upper?3.528:3.242
  roof(frame,width+eave,depth+eave,hi,upper?3.64:1.536,upper?1.07:.846,upper)
 }
}
