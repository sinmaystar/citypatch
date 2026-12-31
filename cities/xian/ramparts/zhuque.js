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

// Taper the sloping cheeks back to the upright curtain before the
// adjoining bastions. The slope is constant across all four arches.
const west=-848.75,east=-752.25
export const shoulders=[-812,-757]
const rake=x=>profile.rake*min(1,(x-west)/(shoulders[0]-west),(east-x)/(east-shoulders[1]))

export function zhuqueFace(data,floors,place,a,b,side,opening){
 if(a[0]<west||b[0]>east||a[0]>=b[0]||a[2]<833||b[2]>849)return
 if(!opening){
  slope(data,floors,a,b,side,14)
  if(side<0)verge(data,floors,place,a,b)
 }
 return {batter:[0,0,side*rake(a[0]),side*rake(b[0])],plinth:profile.plinth}
}

// The overhang ends at the spring or crown. The piers reach below grade.
// Two-metre drops bound camera overshoot to 21 cm along the wall.
export function slope(data,floors,a,b,side,drop){
 const [x,y,z]=a,[u,v,w]=b
 const l=side*rake(x),r=side*rake(u)
 const roofY=(p,q)=>{
  const t=(p-x)/(u-x),s=l+t*(r-l)
  return y+t*(v-y)-(s?(q-z-t*(w-z))/s:0)
 }
 // A zero bottom marks a solid obstacle. Keep an open soffit above grade.
 const base=min(y,v)-14
 for(let h=0;h<drop;h+=2){
  const k=min(drop,h+2)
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
