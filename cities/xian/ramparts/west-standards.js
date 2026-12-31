// The lanterns are spaced along the whole curtain, spanning three
// independent road openings. The arms turn inwards over the walk.
import {standard} from './standards.js'
import {paint} from './materials.js'

const posts=[
 [-109.76,846.52],[-124.72,846],[-138.91,846.28],
 [-154.79,846.74],[-170.74,847.56],[-187.74,848.414]
]
const cases=[[-112.34,846.423,4,.467,1.229],[-121.35,845.775,4.54,.47,1.21]]
const ash=paint(0x77777a,20,.181),cap=paint(0x8b8882,1,.147)
const iron=paint(0x353c47,9,.13),cover=paint(0x282831,13,.067)
const bolt=paint(0x9b977c,10,.21),plate=paint(0xb6b1a3,13,.156)

// Continue along the outer wall from the corner of the first western
// bastion to the turn into the court. Stop before the return itself.
export function westStandards(a,b){
 return a[0]>=-199.875&&a[0]<b[0]&&b[0]<=-118&&a[2]>=846.5&&a[2]<850
}

export function placeWestFixtures(data,place,surface){
 const box=(x,z,w,d,h)=>{
  const y=surface(x,z)
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
  data.obstacle([a,c,b,c,b,e,a,e],y-1,h+1,1)
  return [x,y,z,w,d,h]
 }
 const pillars=posts.map(([x,z])=>box(x,z,.278,.278,5.376))
 const cabinets=cases.map(item=>box(...item))
 // Northern edge of OSM 548928528. There is still a passage to
 // the western gallery between this end wall and the court corner.
 const screen=box(-110.96,847.02,7.78,.72,1.164)
 place(pillars[2],{kind:'standards',pillars,cabinets,screen})
}

function cabinet(k,[x,y,z,w,d,h]){
 k.box(cover,x,y+h/2,z,w-.063,h,d-.027)
 k.box(iron,x,y+h-.043,z,w,.086,d)
 k.box(iron,x,y+.072,z,w,.141,d)
 if(!k.near)return
 const count=Math.round(w/1.08)
 for(let i=0;i<=count;i++){
  const u=x+w*(i/count-.5)
  k.box(iron,u,y+h/2,z,.034,h-.11,d)
  if(!k.fine||i===count)continue
  for(let j=1;j<14;j++){
   const v=u+w*j/(14*count)
   k.box(iron,v,y+.305,z-d/2,.023,.299,.021)
  }
  for(const v of [.117,.786])k.box(bolt,u+.064,y+v,z-d/2,.031,.031,.021)
 }
}

export function westFixtures(k,{pillars,cabinets,screen}){
 const [x,y,z,w,d,h]=screen
 k.box(ash,x,y+h*.5,z,w,h,d)
 k.box(cap,x,y+h-.049,z,w+.034,.103,d+.046)
 if(k.level<0)return
 for(let i=0;i<3;i++){
  const u=x+w*(i-1)/3
  k.box(ash,u,y+h+.353,z,1.919,.708,d)
  k.box(cap,u,y+h+.746,z,1.937,.095,d+.017)
 }
 for(const box of cabinets)cabinet(k,box)
 if(!k.near)return
 const [u,b,v]=cabinets[0]
 k.box(iron,u,b+1.431,v+.131,.057,.634,.055)
 k.box(plate,u,b+1.496,v+.087,.49,.367,.048)
 for(const [x,y,z] of pillars){
  const pole=(t,h,d)=>[x+(d+.78)*.46-t*.021,y+h*.841,z-t*.581]
  standard(k,pole,0)
 }
}
