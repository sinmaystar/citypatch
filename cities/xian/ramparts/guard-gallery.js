import {porch,postX} from './sentry.js'
import {paint} from './materials.js'
import {roof} from './roofs.js'

const stone=paint(0x9e9b94,5,.153),wall=paint(0x797984,1,.391)
const ash=paint(0x6f6d69,1,.14),shadow=paint(0x2f2d2c,0,.173)
const timber=paint(0x582628,11,.647),iron=paint(0x42393a,9,.102)
const ochre=paint(0x84775a,10,.629),blue=paint(0x2e414d,8,.752)
const edge=paint(0x7c7366,5,.226)

// The lower room opens onto the city. Three small windows face out.
// The upper lookout has three windows along both of the long faces,
// with the narrow ends closed by brick and timber gables.
function openings({k,panel,q,block},length,low,top,door,upper){
 const step=length/3
 const facing=upper?wall:paint(0x505060,1,.372)
 const windows=door?[0]:[-step,0,step]
 const sill=door?low:upper?4.731:low+.976
 const head=door?low+2.249:upper?5.807:low+2.062
 const depth=k.near?-.273:-.014
 const half=door?1.103:.484
 if(sill>low)panel(facing,-length/2,length/2,low,sill,0)
 panel(facing,-length/2,length/2,head,top,0)
 let begin=-length/2
 for(const u of windows){
  const l=u-half,r=u+half
  panel(facing,begin,l,sill,head,0)
  panel(shadow,l,r,sill,head,depth)
  for(const x of [l,r])k.face(ash,q(x,sill),q(x,head),q(x,head,depth),q(x,sill,depth))
  for(const y of [sill,head])k.face(ash,q(l,y),q(r,y),q(r,y,depth),q(l,y,depth))
  begin=r
  if(!k.near)continue
  const width=half*2
  block(ash,u,head+.079,.027,width+.427,.162,.125)
  block(edge,u,sill+.016,.018,width+.171,.082,.16)
  for(const x of [l,r])block(ash,x,(head+sill)/2,.017,.113,head-sill,.085)
  const bars=door?8:5
  if(door)panel(timber,l,r,sill,head,depth+.037)
  for(let j=0;j<=bars;j++){
   const x=l+j*width/bars
   block(door?iron:timber,x,(head+sill)/2,depth+.121,.053,head-sill,.082)
  }
  if(door)for(const dir of [-1,1]){
   const x=u+dir*.173
   k.rod(ochre,q(x,1.651,depth+.073),q(x,1.651,depth+.166),.081,.037,6)
   block(iron,x,1.593,depth+.116,.077,.254,.054)
  }
 }
 panel(facing,begin,length/2,sill,head,0)
}

export function guardGallery(frame,facade,cornice){
 const {p,box,k}=frame
 const {width,depth,half,tread,step,post,low,high,h,base,room,upper,hall}=porch
 box(stone,0,.274,0,width,.552,depth)
 for(let i=0;i<2;i++){
  const z=-depth/2-(1.5-i)*tread,y=(i+1)*step
  box(edge,0,y/2,z,half*2,y,tread)
 }
 for(const up of [false,true]){
  const w=up?upper:base,d=up?hall:room
  const y=up?low:.55,top=up?high:low
  if(k.level<0)box(wall,0,(y+top)/2,0,w,top-y,d)
  else for(const sign of [-1,1]){
   const front=facade(frame,sign,false,d/2)
   const end=facade(frame,sign,true,w/2)
   openings(front,w,y,top,!up&&sign<0,up)
   end.panel(up?wall:paint(0x505060,1,.263),-d/2,d/2,y,top,0)
   if(up){
    cornice(front,w,high,3,.364,false)
    cornice(end,d,high,1,.339,false)
    for(const u of [-w/2,-w/6,w/6,w/2]){
     const size=Math.abs(u)>2?.215:.112
     front.block(timber,u,(low+high)/2,.017,size,high-low,size)
    }
    for(const y of [4.637,5.968])front.block(ash,0,y,.027,w,.083,.135)
   }
  }
 }
 if(k.level>=0){
  const radius=k.fine?10:6
  for(const sign of [-1,1]){
   const v=sign*post
   for(const u of postX){
    k.rod(timber,p(u,.591,v),p(u,low-.25,v),.167,.148,radius)
    if(!k.near)continue
    k.rod(stone,p(u,.55,v),p(u,.703,v),.226,.198,radius)
    box(blue,u,low-.47,v,.37,.253,.564)
    box(timber,u,low-.382,v,.858,.138,.341)
   }
   box(blue,0,low-.155,v,11.451,.301,.376)
   box(timber,sign*5.572,low-.155,0,.376,.301,2*post)
   if(k.near)box(ochre,0,low-.316,v,11.438,.033,.194)
  }
  box(shadow,0,low-.037,0,11.617,.077,7.61)
  box(shadow,0,high-.056,0,upper,.123,hall)
 }
 roof(frame,14.14,10.211,low,1.304,.401,false)
 roof(frame,12.33,7.946,high,h-high-.398,.519,true)
}
