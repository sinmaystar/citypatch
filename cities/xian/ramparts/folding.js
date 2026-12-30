import {paint} from './materials.js'

// The turns and the irregular stone spacing follow the view looking
// south-west across the square. The shorter east turn follows the kerb.
const wings=[
 [[-65.93,1180.04],[-76.44,1180.04],[-86.31,1177.25],[-94.69,1170.72]],
 [[-60.07,1180.04],[-49.56,1180.04],[-43.71,1177.52],[-37.57,1170.32]]
]
const blocks=[
 [-67.27,1178.93],[-72,1178.91],[-75.04,1178.86],[-77.68,1178.52],
 [-80.08,1177.84],[-83.08,1176.99],[-85.78,1176.22],[-88.11,1174.42],[-91.53,1171.74],
 [-58.73,1178.93],[-54.3,1178.92],[-51.24,1178.89],[-48.28,1178.21],[-45.54,1177.09],
 [-43.09,1175.41],[-41.29,1173.29],[-39.49,1171.21]
]

export function perimeter(data,height){
 const panels=[],drums=[]
 for(const wing of wings)for(let i=1;i<wing.length;i++){
  const [x,z]=wing[i-1],[u,v]=wing[i]
  const d=Math.hypot(u-x,v-z),a=(u-x)/d,b=(v-z)/d
  const y=height(x,z),rise=height(u,v)-y
  const w=.167*b,f=.167*a
  data.obstacle([x+w,z-f,u+w,v-f,u-w,v+f,x-w,z+f],y+rise*.5,1.162)
  panels.push({x,y,z,d,a,b,rise,end:i===1})
 }
 for(const [x,z] of blocks){
  const y=height(x,z),points=[]
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6
   points.push(x+.538*Math.cos(angle),z+.538*Math.sin(angle))
  }
  data.obstacle(points,y,.483)
  drums.push({x,y,z})
 }
 return {panels,drums}
}

const iron=paint(0x202125,9,.012),metal=paint(0x38373b,9,.025)
const pin=paint(0xb4976a,10,.09),tyre=paint(0x151414),key=paint(0xbe743d,0,.23)
const base=paint(0x736c69,13,.048),marble=paint(0xb5aca3,13,.092)
const ring=paint(0x928984,13,.073)

function scissors(k,{x,y,z,d,a,b,rise,end}){
 const yaw=Math.atan2(b,a)
 const p=(u,h,w=0)=>[x+a*u-b*w,y+h+rise*u/d,z+b*u+a*w]
 const n=Math.round(d/.318),s=d/n
 const box=(tone,u,h,w,l,t,r)=>k.box(tone,...p(u,h,w),l,t,r,yaw)
 if(end){
  box(iron,.098,.618,0,.218,1.102,.344)
  box(metal,.098,1.182,0,.235,.054,.373)
  box(key,.098,.997,0,.231,.035,.356)
  if(k.near)box(pin,-.016,.712,0,.012,.213,.127)
 }
 for(const side of [-1,1]){
  k.shadow(p(0,.009),p(d,.009),p(d,.009,side*.39),p(0,.009,side*.39),.38)
 }
 box(metal,d/2,1.141,0,d,.048,.067)
 if(!k.near){
  for(let i=0;i<=n;i++)box(iron,i*s,.607,0,.081,1.087,.074)
  box(iron,d/2,.578,0,d,.189,.048)
  return
 }
 for(let i=0;i<=n;i++){
  const t=i*s
  box(iron,t,.607,0,.046,1.071,.051)
  if(i%2===0){
   box(iron,t,.111,0,.084,.064,.349)
   if(k.fine)for(const side of [-1,1]){
    k.rod(tyre,p(t,.056,side*.138-.029),p(t,.056,side*.138+.029),.055,.055,6)
    box(metal,t,.056,side*.138,.06,.065,.066)
   }
  }
  if(i===n)break
  for(const side of [-1,1]){
   const u=side===1?t:t+s,v=side===1?t+s:t
   const w=side*.052
   k.face(iron,p(u,.24,w),p(v,.819,w),p(v,.928,w),p(u,.349,w))
   if(k.fine){
    k.face(metal,p(u,.349,w),p(v,.928,w),p(v,.928,w+.033*side),p(u,.349,w+.033*side))
    k.face(iron,p(u,.24,w+.033*side),p(v,.819,w+.033*side),p(v,.928,w+.033*side),p(u,.349,w+.033*side))
    box(pin,t+s*.5,.583,side*.081,.042,.042,.022)
   }
  }
 }
}

export function crowdRails(k,{drums,panels}){
 for(const panel of panels)scissors(k,panel)
 for(const {x,y,z} of drums){
  const p=h=>[x,y+h,z]
  const n=k.near?14:8
  k.rod(base,p(0),p(.066),.446,.483,n)
  k.rod(ring,p(.066),p(.136),.483,.538,n)
  k.rod(marble,p(.136),p(.408),.538,.532,n)
  k.rod(marble,p(.408),p(.483),.532,.478,n)
  k.rod(marble,p(.483),p(.489),.478,0,n)
  if(k.fine)k.rod(ring,p(.368),p(.38),.539,.539,n)
  if(k.near)for(let i=0;i<8;i++){
   const at=(j,d)=>[x+Math.sin(j*Math.PI/4)*d,y+.01,z+Math.cos(j*Math.PI/4)*d]
   k.shadow(at(i,.439),at(i+1,.439),at(i+1,.918),at(i,.918),.59)
  }
 }
}
