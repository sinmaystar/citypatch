// The six-storey building between Xiangzimiao Street and Shuncheng
// Lane. Keep all 44 surveyed vertices, including the recessed shop bays.
// The upper eaves bridge those recesses and enclose a roof garden.
import {paint} from './materials.js'
import {shopWalls,shopSigns,terraceGarden} from './jade-front.js'

const {min,max,hypot}=Math
const tile=paint(0x414755,4,.169),lip=paint(0x706e69,1,.27)
const soffit=paint(0x4b3835,14,.564),timber=paint(0x694331,11,.718)
const mainLamp=paint(0xcf9a58,10,-1.982),bulb=paint(0xffdf98,0,-5.11)
const paving=paint(0xad9e85,2,.217),bronze=paint(0x8e6f47,10,.474)

export function claimsJade(f){
 return f.left===-197.375&&f.top===733.375&&f.right===-160.25&&f.bottom===818.875
}

// Use the intersection of the two offset edges, including at the
// chamfered entrance, so the illuminated cornice has no open joins.
function cornice(wall){
 const rim=[0,1,2,8,9,13,17,22,28,35,37,43].map(i=>wall[i])
 const normals=rim.map(([x,z],i)=>{
  const [a,b]=rim[(i+1)%rim.length],len=hypot(a-x,b-z)
  return [(z-b)/len,(a-x)/len]
 })
 return rim.map(([x,z],i)=>{
  const [a,b]=normals[i],[u,v]=normals[(i+rim.length-1)%rim.length]
  const w=1+a*u+b*v
  return {x,z,dx:(a+u)/w,dz:(b+v)/w,lift:min(.65,1.78*(2-w))}
 })
}
const point=({x,z,dx,dz},width,h)=>[x+dx*width,h,z+dz*width]
function slope(data,a,b,c,base){
 const hi=max(a[1],b[1],c[1])
 const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],d=u*t-v*s
 const m=(t*(b[1]-a[1])-v*(c[1]-a[1]))/d
 const n=(u*(c[1]-a[1])-s*(b[1]-a[1]))/d
 const f=data.obstacle([a[0],a[2],b[0],b[2],c[0],c[2]],base,hi-base,min(a[1],b[1],c[1])-base-.27)
 f.roofY=(x,z)=>a[1]+(x-a[0])*m+(z-a[2])*n
}

function eave(data,rim,y,out,run,start,h){
 const rows=[]
 for(let j=0;j<=4;j++){
  const t=j/4,w=out-t*run
  const level=y+start+h*(.31*t+.69*t*t)
  const row=rim.map(q=>point(q,w,level+q.lift*(1-t)**3))
  if(j)for(let i=0;i<row.length;i++){
   const next=(i+1)%row.length,prev=rows[j-1]
   slope(data,prev[i],prev[next],row[next],y)
   slope(data,prev[i],row[next],row[i],y)
  }
  rows.push(row)
 }
 return rows
}

// Keep the mapped shell at the first lintel. The lower shop windows
// sit behind it so the north footpath clears the traffic on the lane.
const inset=1.71,lintel=4.661
const beds=[
 [-186.5,764,3,13],[-186.5,788,3,17],[-170.6,773,2.7,11],[-170.6,790,2.7,11],
 [-179.1,810.53,9,2.61],[-180,743.4,10,2.64]
]
export function placeJade(data,place,f,trees){
 const wall=[]
 for(let j=0;j<f.pts.length;j+=2)wall.push([f.pts[j],f.pts[j+1]])
 const y=data.land(-166,810)+.092
 const rim=cornice(wall)
 const middle=eave(data,rim,y,1.403,4.97,10.237,1.093)
 const upper=eave(data,rim,y,2.14,6.04,14.896,4.46)
 const garden=upper.at(-1),level=garden[0][1]
 f.h=level-y
 const street=wall.map(([x,z],i)=>[x,i===1||i===2?z-inset:z])
 data.obstacle(street.flat(),y,lintel)
 data.obstacle(f.pts,y,14.996,lintel)

 for(let i=1;i<wall.length;i++){
  const [x,z]=street[i],[a,b]=street[(i+1)%wall.length]
  const length=hypot(a-x,b-z)
  if(length<1.96)continue
  const q=width=>{
   const u=(z-b)*width/length,v=(a-x)*width/length
   return [x,z,a,b,a+u,b+v,x+u,z+v]
  }
  data.obstacle(q(.218),y,5.1)
  if(shopSigns.has(i))data.obstacle(q(1.422),y,5.48,5.085)
 }
 for(let i=0;i<garden.length;i++){
  const [x,,z]=garden[i],[a,,b]=garden[(i+1)%garden.length]
  const scale=.104/hypot(a-x,b-z),u=(b-z)*scale,v=(x-a)*scale
  data.obstacle([x,z,a,b,a+u,b+v,x+u,z+v],y,level-y+1.114,level-y-.068)
 }
 data.obstacle(garden.flatMap(([x,,z])=>[x,z]),y,level-y,14.92)
 for(const [x,z,w,d] of beds){
  data.obstacle([x-w/2,z-d/2,x+w/2,z-d/2,x+w/2,z+d/2,x-w/2,z+d/2],y,level-y+.51,level-y)
  const n=Math.ceil(max(w,d)/1.66)
  for(let j=0;j<n;j++){
   const t=(j+.5)/n-.5
   trees.push({x:x+t*(w>d?w:0),z:z+t*(w>d?0:d),y:level+.45,kind:'shrub',h:1.27+.16*(j%3),width:1.32,tint:[.72,1.15,.47]})
  }
  trees.push({x,z,y:level+.47,kind:'ginkgo',h:3.217,width:.86,tint:[.84,1.06,.451]})
 }
 place([f.x,y,f.z],{kind:'jade',wall,y,middle,upper,beds})
}

const down=([x,h,z],d)=>[x,h-d,z]
function strip(k,tone,a,b,l,r){
 k.face(tone,down(a,l),down(b,l),down(b,r),down(a,r))
}
function roofEdges(k,rows){
 const rim=rows[0]
 for(let i=0;i<rim.length;i++){
  const n=(i+1)%rim.length,a=rim[i],b=rim[n]
  for(let j=1;j<rows.length;j++){
   const top=rows[j],foot=rows[j-1]
   k.tread(tile,foot[i],foot[n],top[n],top[i])
   if(k.near)k.rod(lip,foot[i],top[i],.11,.107,6)
  }
  strip(k,lip,a,b,0,.14)
  strip(k,mainLamp,a,b,.14,.206)
  strip(k,timber,a,b,.206,.354)
  if(k.level<0)continue
  const c=rows[3][n],d=rows[3][i]
  k.face(soffit,down(a,.354),down(b,.354),[c[0],b[1]-.38,c[2]],[d[0],a[1]-.38,d[2]])
  if(!k.near)continue
  const len=hypot(b[0]-a[0],b[2]-a[2]),count=Math.ceil(len/.86)
  for(let j=0;j<count;j++){
   const t=(j+.5)/count,q=a.map((p,i)=>p+t*(b[i]-p))
   k.glow(down(q,.212),.63,.036,.014,.002)
   k.rod(bulb,down(q,.181),down(q,.245),.06,.081,5)
  }
 }
}

export function jade(k,data,{wall,y,middle,upper,beds}){
 shopWalls(k,data,wall,y,inset,lintel)
 roofEdges(k,middle)
 roofEdges(k,upper)
 const garden=upper.at(-1),h=garden[0][1]
 for(let i=0;i<garden.length;i++){
  const a=garden[i],b=garden[(i+1)%garden.length]
  k.face(paving,a,b,[-178,h,775])
  k.rod(bronze,a,b,.146,.146,5)
  strip(k,mainLamp,a,b,-.12,.031)
 }
 terraceGarden(k,garden,h,beds)
}
