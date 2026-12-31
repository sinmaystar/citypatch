import {index} from '../../../src/engine/survey/data.js'

const {abs,min,max}=Math
// Dimensions from the west gable and the plan at Yongning. All heights
// above the wall walk. See README for the pillar and eave fits.
export const hall={
 span:40.26,depth:12,base:1.148,room:36.81,side:8.556,
 stone:41.59,platform:13.14,tread:.314,steps:7,
 balcony:36.64,balconyDepth:10.498,upper:35.56,gable:8.46,
 floor:6.588,crest:16.45,hip:.50
}
export const tiers=[
 {w:44.36,d:16.232,y:4.349,rise:1.496,lift:.902,run:3.656},
 {w:40.26,d:13.57,y:9.406,rise:1.294,lift:.68,run:3.02},
 {w:38.6,d:12.99,y:11.871,rise:hall.crest-11.871-.401,lift:.734,crown:true}
]
export const bays=Array.from({length:8},(_,i)=>hall.span*(i/7-.5))
export const pillars=[]
export const steps=[]
for(const sign of [-1,1]){
 const {span,depth,side,base,tread,stone,platform}=hall
 for(const u of bays)pillars.push([u,sign*depth/2])
 // Both short ends have two central openings framed by three posts.
 for(const v of [-side/2,0,side/2])pillars.push([sign*span/2,v])
 for(let i=1;i<hall.steps;i++){
  const offset=(hall.steps-i-.5)*tread,h=i*base/hall.steps
  steps.push([sign*(stone/2+offset),0,tread,platform,h])
  for(const u of [-span*2/7,0,span*2/7]){
   steps.push([u,sign*(platform/2+offset),u===0?6.24:4.29,tread,h])
  }
 }
}

export function placeHall(data,floors,place,center){
 const [x,y,z]=center
 function box(u,v,w,d,h,bot=0){
  const a=x+u-w/2,b=x+u+w/2,c=z+v-d/2,e=z+v+d/2
  // A zero underside would extend the platform through the gate vault.
  return data.obstacle([a,c,b,c,b,e,a,e],y-1,h+1,bot+1)
 }
 function foot(u,v,w,d,h){
  const f=box(u,v,w,d,h)
  f.platform=true
  f.roofY=()=>y+h
  index(floors,f,0)
 }
 const {span,depth,stone,platform,base,room,side,crest,balcony,balconyDepth,upper,gable,floor}=hall
 foot(0,0,stone,platform,base)
 for(const step of steps)foot(...step)
 box(0,0,room,side,tiers[0].y)
 for(const [u,v] of pillars){
  box(u,v,.482,.482,base+.164)
  box(u,v,.384,.384,tiers[0].y)
 }
 // The eaves overhang the stairs. Keep the side passages open below
 // the first ceiling and follow the hip profile when flying down to it.
 box(0,0,span+.51,depth+.51,tiers[0].y,tiers[0].y-.832)
 box(0,0,37.32,9.28,floor,tiers[0].y)
 box(0,0,balcony+.341,balconyDepth+.314,floor,floor-.232)
 box(0,0,upper,gable,tiers[2].y,floor)
 for(const {w,d,y:h,rise,lift,crown,run=d/2} of tiers){
  const a=w/2,b=d/2,hip=crown?hall.hip:1
  const roof=box(0,0,w,d,h+rise,h-.411)
  roof.roofY=(X,Z)=>{
   const u=abs(X-x),v=abs(Z-z)
   const end=u>a-run*hip&&a-u<b-v
   const t=min(1,max(0,(end?a-u:b-v)/run))
   const edge=end?v/(b-t*run):u/(a-min(t,hip)*run)
   return y+h+rise*(.41*t+.59*t*t)+lift*min(1,edge)**5*(1-t)**3
  }
 }
 const top=tiers[2],ridge=top.w-top.d*hall.hip
 box(0,0,ridge+.76,.49,crest,crest-.682)
 for(const s of [-1,1])box(s*(ridge/2+.287),0,.441,.38,crest+.917,crest-.421)
 place(center,{kind:'tower',role:'gatehouse',center,side:'S',w:span,d:depth,h:crest+.917})
}
