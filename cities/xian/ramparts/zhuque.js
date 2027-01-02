import {profile as roadProfile} from '../geo/ribbon.js'
import {index,key} from '../../../src/engine/survey/data.js'
import plaques from './inscriptions.json' with {type:'json'}

const {min,max,abs,floor,hypot,fround}=Math
const profile={sill:-6.02,rise:2.77,rake:.104,plinth:1.75}

// Four modern vaults, west to east. The side passages flare out from
// the first recorded footway vertices south of the wall.
export const zhuque=[
 [-801.2,8,null,{...profile,westReturn:true,path:[-799.125,851.625]}],
 [-789.4,8.4,plaques.zhuque,profile],
 [-777.38,8.4,null,profile],
 [-765.5,8,null,{...profile,path:[-766.125,854.75]}]
]

// The street side of the wall runs straight behind the bastion.
// Only the outside line (549071003) steps 3.375 m at the return.
// Join the installed ends along the line of the inner ring (257224676).
const west=-848.75,east=-752.25,end=-623.25
const cheek=-759.625
export const shoulders=[-812,cheek,cheek+.625,-757]

export function innerFace(x,z){
 if(x<=east||x>=end)return z
 return 833.875+(836.5-833.875)*(x-east)/(end-east)
}

// On the old curtain the foot of the incline runs beside the
// pavement. Retain the two-way walk between the kerb and the drains.
function rake([x,,z],side){
 if(side<0&&x>cheek)return -(z-kerb(x)-2.2)/12*min(1,(end-x)/15.5)
 return side*profile.rake*min(1,(x-west)/(shoulders[0]-west),(east-x)/4.75)
}

export function zhuqueFace(data,floors,place,a,b,side,opening){
 if(a[0]<west||b[0]>(side<0?end:east)||a[0]>=b[0]||a[2]<833||b[2]>849)return
 if(!opening){
  slope(data,floors,a,b,side,14)
  if(side<0&&b[0]<=east)verge(data,floors,place,a,b)
 }
 const drain=side<0&&[-724.65,-673.11].find(x=>x>a[0]&&x<b[0])
 return {batter:[0,0,rake(a,side),rake(b,side)],plinth:profile.plinth,drain}
}

// The overhang ends at the spring or crown. The piers reach below grade.
// Limit the lens overshoot to 21 cm even where the curtain flares.
export function slope(data,floors,a,b,side,drop){
 const [x,y,z]=a,[u,v,w]=b
 const l=rake(a,side),r=rake(b,side)
 const roofY=(p,q)=>{
  const t=(p-x)/(u-x),s=l+t*(r-l)
  return y+t*(v-y)-(s?(q-z-t*(w-z))/s:0)
 }
 // A zero bottom marks a solid obstacle. Keep an open soffit above grade.
 const base=min(y,v)-14
 const n=Math.ceil(drop*max(.5,abs(l)/.21,abs(r)/.21))
 for(let i=0;i<n;i++){
  const h=drop*i/n,k=drop*(i+1)/n
  const pts=[x,z+l*h,u,w+r*h,u,w+r*k,x,z+l*k].map(fround)
  const f=data.obstacle(pts,base,14-h+abs(y-v),14-drop)
  f.roofY=roofY
  index(floors,f,0)
 }
}

// Width and bends of the 9.8 m cross street directly inside the wall.
const road=[[-1068.25,824.125],[-789.75,825.25],[-777.875,825.5],[-457.5,824.5]]
function kerb(x){
 const i=road.findIndex(([u])=>u>=x)
 const [u,z]=road[i-1],[v,b]=road[i]
 return z+(b-z)*(x-u)/(v-u)+4.9
}

function panel(floors,place,points,roofY,kind){
 const pts=points.flatMap(([x,,z])=>[fround(x),fround(z)])
 const left=min(pts[0],pts[6]),right=max(pts[2],pts[4])
 const top=min(pts[1],pts[3]),bottom=max(pts[5],pts[7])
 index(floors,{left,right,top,bottom,pts,roofY},0)
 place(points[0],{kind,points})
}

function verge(data,floors,place,a,b){
 const outer=b[0]<=-805.2||a[0]>=-761.5
 const roofY=(x,z)=>data.land(x,z)+(outer?.121:.067)
 const n=Math.ceil((b[0]-a[0])/4)
 const edge=(i,inside)=>{
  const x=a[0]+(b[0]-a[0])*i/n
  const z=inside?a[2]+(b[2]-a[2])*i/n:kerb(x)+(outer?.204:-.024)
  return [x,roofY(x,z),z]
 }
 for(let i=0;i<n;i++){
  const points=[edge(i,false),edge(i+1,false),edge(i+1,true),edge(i,true)]
  panel(floors,place,points,roofY,outer?'gateVerge':'gateApron')
 }
}

// Match the actual oblique end of the sidewalk ribbon. Its western and
// eastern corners reach different stations along the road.
export function apron(data,floors,place,arch){
 const {lo,hi,profile:{path}}=arch
 const end=path?849.61:850.4
 const roofY=(x,z)=>data.land(x,z)+(path?.065:.046)
 const rows=[832.8,836,840,844,847,end].map(z=>[lo,hi].map(x=>[x,roofY(x,z),z]))
 rows.unshift([lo,hi].map(x=>{
  const z=kerb(x)-.024
  return [x,roofY(x,z),z]
 }))
 if(path){
  const [x,z]=path
  const ways=data.lines.get(key(floor(x/64),floor(z/64)))
  const way=ways.find(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z)
  const dx=way.pts[2]-x,dz=way.pts[3]-z
  // Use the visible end of the adjacent ribbon. Its pavement lies
  // 19 mm below the contact surface, leaving a slit at low eye level.
  const d=hypot(dx,dz)
  const at=roadProfile(data,way,{x,z,ux:dx/d,uz:dz/d,d,step:d,i:2})
  rows.push([at(0,way.h/2),at(0,-way.h/2)])
 }
 // The traffic lanes retain their asphalt and markings. A narrow
 // gutter below the asphalt fills the reveal up to each stone jamb.
 for(let i=1;i<rows.length;i++){
  const [a,b]=rows[i-1],[d,c]=rows[i]
  panel(floors,place,[a,b,c,d],roofY,path?'gateWalk':'gateApron')
 }
}
