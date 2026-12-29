import {block,solid} from './shape.js'

const {PI,floor}=Math
const north=PI,west=PI/2,east=-west
export const liftCourt={x:66.05,z:3973.9,w:3.56,d:5.47,door:68.08}

// Rows follow the glass line, leaving clear transverse aisles to every
// door. Stock and concessions vary by department, not by camera distance.
export function fitOut(data,floors){
 const shops=[],islands=[],columns=[],plant=[],cars=[]
 for(const f of floors.slice(0,9)){
  const {i,y,ceiling}=f
  function row(a,b,axis,d,angle){
   const side=angle===east||angle===west
   const n=Math.max(1,floor((b-a)/12)),w=(b-a)/n
   for(let j=0;j<n;j++){
    const u=a+(j+.5)*w,x=side?axis:u,z=side?u:axis
    const seed=shops.length
    const grocery=i===8&&[0,2,7].includes((seed*3+i)%8)
    const dining=i>=7&&!grocery
    const booths=dining&&d>=11
    const ends=[],sign=angle===north||angle===east?-1:1
    if(j===0)ends.push(-sign)
    if(j===n-1)ends.push(sign)
    const entrance=2.741+seed%3*.156
    const shop={x,z,angle,d,w,f,seed,dining,booths,grocery,ends,entrance}
    const clothes=i>=3&&i<=5
    const front=clothes?1.92:i===6?1.32:1.58
    const back=clothes?1.92:dining?1:i===6?1.66:1.88
    shops.push(shop)
    const panel=(u,v,width,depth,h=ceiling)=>solid(data,shop,u,v,width,depth,y,h)
    for(const s of [-1,1]){
     panel(s*(w/2-.075),-d/2,.15,d)
     panel(s*w*.345,0,w*.31,.12)
     panel(s*w*.32,-1.19,w*.28,1.37,y+front)
     panel(s*w*.24,-d*.59,w*.205,1.27,y+back)
    }
    solid(data,shop,0,-.993,w,1.986,y+entrance-.038,ceiling)
    if(booths){
     for(const s of [-1,1])for(const t of [.32,.78])panel(s*w*.387,-d*t,2.18,2.13,y+1.22)
    }
    panel(0,-d+.3,w,.6)
   }
  }
  if(i<2){
   row(-5,124,3962.7,6.5,0)
   row(-5,124,4003.7,8,north)
  }else{
   row(-27,-7,3959,10,0)
   row(7,138,3959,16.9,0)
   row(4,17,4011,18,north)
   row(27,46,4011,18,north)
   row(60,102,4011,18,north)
   row(114,142,4011,18,north)
   row(3962,3979,-17,14,east)
   row(3991,4016,-17,14,east)
   row(-46,9,3913,14.6,0)
   row(-44,-10,3927,12.3,north)
   row(3977,3992,157,13,west)
   row(4000,4029,157,13,west)
   row(3971,4005,133,5.2,west)
  }
  function kiosk(x,z,kind){
   const w=kind==='bench'?3.48:kind==='diamond'?5.82:4.15
   const d=kind==='bench'?1.32:kind==='diamond'?4.73:2
   block(data,x,z,w,d,y,y+(kind==='bench'?.94:kind==='diamond'?3.26:1.24))
   islands.push({x,z,y,i,w,d,kind})
  }
  if(i===1)kiosk(53,3999.5,'diamond')
  for(const x of [19,43,62,91,114]){
   if(i>=2)kiosk(x,3963.3,x===62?'bench':'goods')
   if(i>=2&&x!==19)kiosk(x,4006.3,x===43||x===91?'bench':'goods')
  }
  if(i>=2){
   kiosk(-6,3974,'goods')
   kiosk(-6,3994,'bench')
   kiosk(-24,3920,'goods')
   kiosk(149,3981,'bench')
  }
 }
 function column(x,z,y,top){
  columns.push({x,z,y,top})
  block(data,x,z,.87,.87,y,top)
 }
 const roof=floors.at(-1).y
 for(const x of [3,16,30.8,37.2,48,59,68.8,75.2,91,106,124]){
  for(const z of [3970.57,3995.3]){
   if(x>37.2&&x<68.8)column(x,z<3980?3969.24:3996.76,floors[0].y,roof)
   else column(x,z,floors[x===3&&z>3994?1:0].y,roof)
  }
 }
 for(const x of [-14,131,155])for(const z of [3971,3992,4009])column(x,z,floors[2].y,roof)
 for(const [x,z,w,d,kind] of [[50,3983,18.8,8.75,'pool'],[50,3976.1,20,3.47,'grove'],
  [40.9,3986.25,2.17,6.4,'garden'],[59,3986.25,2.17,6.4,'garden']]){
  const y=floors[0].y,h=kind==='pool'?y+.72:y+.9
  block(data,x,z,w,d,y,h)
  plant.push({x,z,w,d,y,h,kind})
 }
 const lift={...liftCourt,kind:'lift',y:floors[0].y,h:roof}
 block(data,lift.x,lift.z,lift.w,lift.d,lift.y,lift.h)
 block(data,lift.door-.04,lift.z,.416,lift.d,lift.y,floors[8].ceiling)
 plant.push(lift)
 block(data,49,3981.5,22,2.21,floors[8].y-.98,floors[8].y)
 // Station wall recessed into the westernmost basement bay.
 block(data,1,3997,9.94,5.88,floors[0].y,floors[0].ceiling)
 for(const [x,z,w,d,h] of [[-19,3911,20,8,3.44],[17,3954,30,7,2.87],
  [73,3953,17,8,3.7],[130,4022,16,6,3.2],[-8,4021,11,6,2.83]]){
  block(data,x,z,w,d,roof,roof+h)
  plant.push({x,z,w,d,y:roof,h:roof+h,kind:'vent'})
 }
 // The stair finishes under a canopy just beyond the last return.
 for(const s of [-1,1]){
  for(const t of [-1,0,1])block(data,148+t*5.86,3996+s*2.102,.143,.167,roof,roof+2.76)
  block(data,148,3996+s*2.102,12.213,.219,roof+2.686,roof+3.349)
 }
 block(data,148,3996,12.264,4.566,roof+3.316,roof+3.52)
 for(const {i,y} of floors.slice(-2)){
  for(const z of [3964,4004])for(let j=0;j<20;j++){
   if((j*7+i*5+z)%4!==0)continue
   const x=3.2+j*6.56
   block(data,x,z,1.93,4.61,y,y+1.53)
   cars.push({x,z,y})
  }
 }
 return {shops,islands,columns,plant,cars}
}
