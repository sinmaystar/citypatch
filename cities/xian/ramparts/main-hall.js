import {paint} from './materials.js'
import {roof} from './roofs.js'
import {bays,hall,tiers,pillars,steps} from './hall-plan.js'

const {round,max}=Math
const ledge=paint(0x9e998e,5,.234),paving=paint(0x877f79,2,.224),stepside=paint(0x817e79,5,.126)
const wall=paint(0x555462,1,.326),upper=paint(0x563230,11,.344),recess=paint(0x191b25,0,.117)
const red=paint(0x86362f,11,.614),bar=paint(0x6f322c,8,.471)
const gold=paint(0xaea16c,10,.91),teal=paint(0x39585b,8,.657)
const blue=paint(0x314663,8,.618),dim=paint(0x2b2831,14,.267)
const trim=paint(0x844736,8,.454),cap=paint(0x787571,5,.209)
const light=paint(0xf4dc89,0,-1.412)

function stage({k,p,box}){
 const {span,depth,base,room,side,stone,platform}=hall
 box(stepside,0,(base-.176)/2,0,stone,base-.176,platform)
 box(paving,0,base-.086,0,stone+.038,.172,platform+.038)
 for(const [u,v,w,d,h] of steps){
  box(ledge,u,h/2,v,w,h,d)
  if(k.near){
   const side=w<d
   const dx=side?Math.sign(u)*.018:0,dz=side?0:Math.sign(v)*.018
   box(cap,u+dx,h-.032,v+dz,w,.062,d)
  }
 }
 // The first ceiling is above the two side walks. Only the inner
 // room is filled. There is space behind each of the outer columns.
 const top=tiers[0].y
 box(wall,0,(base+top)/2,0,room,top-base,side)
 if(k.level<0){
  box(dim,0,top-.208,0,span+.74,.462,depth+.761)
  return
 }
 box(dim,0,top-.241,0,span+.86,.49,depth+.846)
 box(stepside,0,base+.086,0,room+.193,.172,side+.193)
 const n=k.fine?12:k.near?7:4
 for(const [u,v] of pillars){
  k.rod(red,p(u,base+.13,v),p(u,top-.453,v),.201,.177,n)
  k.rod(ledge,p(u,base,v),p(u,base+.152,v),.242,.229,n)
  if(!k.near)continue
  k.rod(gold,p(u,base+.152,v),p(u,base+.181,v),.216,.222,n)
  for(const dy of [.887,.843])k.rod(teal,p(u,top-dy-.046,v),p(u,top-dy,v),.185,.181,n)
 }
 for(const sign of [-1,1]){
  // The corner brackets stand outside the two central end bays.
  const x=sign*span/2
  box(blue,x,top-.488,0,.462,.593,depth+.792)
  box(teal,x,top-.774,0,.519,.096,depth+.654)
  box(bar,x,top-.846,0,.442,.067,depth+.471)
  if(!k.near)continue
  for(const z of [-depth/2,depth/2]){
   box(blue,x,top-.423,z,.836,.437,.771)
   box(gold,x,top-.558,z,.907,.062,.827)
   box(teal,x,top-.257,z,.973,.141,.948)
  }
  const q=(i,v)=>p(i*(room/2+.059),base+.018,sign*v)
  k.shadow(q(-1,side/2),q(1,side/2),q(1,depth/2+.46),q(-1,depth/2+.46),.583)
  const edge=(i,u)=>p(sign*u,base+.018,i*(side/2+.078))
  k.shadow(edge(-1,room/2),edge(1,room/2),edge(1,span/2+.45),edge(-1,span/2+.45),.583)
 }
}

function balustrade({k,block,panel},w,n){
 const pitch=w/n,y=hall.floor
 block(bar,0,y+.097,0,w+.243,.208,.281)
 block(red,0,y+.944,0,w+.261,.148,.236)
 for(let i=0;i<=n;i++){
  const u=(i/n-.5)*w
  block(red,u,y+.56,0,.166,1.092,.161)
  if(i===n||!k.near)continue
  const count=max(1,round(pitch/.628)),step=pitch/count
  for(let j=0;j<count;j++){
   // The gable has a pale, linked fret between the red posts.
   const x=u+(j+.5)*step
   const line=(l,r,b,t)=>panel(gold,x+l*step,x+r*step,y+b,y+t,.048)
   line(-.5,.5,.277,.314)
   line(-.5,.5,.745,.783)
   line(-.442,-.384,.287,.594)
   line(.392,.452,.477,.772)
   line(-.408,.19,.565,.602)
   line(-.191,.405,.462,.499)
   if(k.fine){
    line(-.192,-.139,.374,.485)
    line(.132,.19,.583,.684)
   }
  }
 }
}

function gallery(frame,tools){
 const {k,box}=frame
 const {facade,cornice,lattice,studdedDoor}=tools
 const {span,depth,side,room,base,balcony,balconyDepth,upper:w,gable:d,floor}=hall
 const [low,mid,high]=tiers
 const neck=37.32
 box(wall,0,(low.y+floor)/2,0,neck,floor-low.y,9.28)
 box(bar,0,floor-.108,0,balcony+.341,.247,balconyDepth+.314)
 box(upper,0,(floor+high.y)/2,0,w,high.y-floor,d)
 if(k.level<0)return
 for(const end of [false,true])for(const sign of [-1,1]){
  const n=end?2:7
  const lower=facade(frame,sign,end,(end?span:depth)/2)
  cornice(lower,end?side:span,low.y,n,.253,false,true)
  const inside=facade(frame,sign,end,(end?room:side)/2)
  if(end){
   for(const v of [-side/2,0,side/2])inside.block(red,v,(low.y+base)/2,.032,.216,low.y-base,.177)
  }else{
   for(let i=0;i<7;i++){
    const x=(bays[i]+bays[i+1])/2
    if(i===3||i===1||i===5)studdedDoor(inside,x,base,3.383,2.254)
    else lattice(inside,x,base+.759,2.879,1.442,true)
   }
  }
  const length=end?d:w
  const face=facade(frame,sign,end,(end?w:d)/2)
  const hand=facade(frame,sign,end,(end?balcony:balconyDepth)/2)
  balustrade(hand,end?side:balcony,n)
  const total=end?side:balcony
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*total
   hand.block(red,u,(floor+mid.y)/2,0,.244,mid.y-floor,.243)
   if(i===n)break
   const step=total/n,x=u+step*.5
   lattice(face,x,floor+.369,step-.374,1.662,true)
   face.panel(recess,x-step*.467,x+step*.467,mid.y+.654,high.y-.779,.059)
   face.block(bar,x,high.y-.858,.112,step,.119,.166)
   if(k.near)for(let j=0;j<4;j++){
    const t=x+(j-1.5)*step*.24
    face.panel(trim,t-.107*step,t+.107*step,mid.y+.663,high.y-.809,.088)
   }
  }
  if(end)for(const u of [-balconyDepth/2,balconyDepth/2]){
   hand.block(red,u,(floor+mid.y)/2,0,.237,mid.y-floor,.254)
  }
  cornice(hand,end?balconyDepth:balcony,mid.y,n,.241,false,true)
  cornice(face,length,high.y,n,.36,false,true)
  if(k.near)for(const h of [mid.y,high.y]){
   const skirt=h===mid.y?hand:face
   skirt.block(gold,0,h-.826,.383,length,.045,.069)
   skirt.block(light,0,h-.709,.477,length,.024,.047)
  }
 }
}

export function mainHall(frame,tools){
 stage(frame)
 gallery(frame,tools)
 for(const {w,d,y,rise,lift,crown,run} of tiers){
  roof(frame,w,d,y,rise,lift,!!crown,run)
 }
}
