import {index,key} from '../../../src/engine/survey/data.js'

const {abs,floor,max,min,fround}=Math

// West and east bridges in southward station order. Match the surveyed
// road and footway endpoints before sharing a single arch between them.
// The outer edges follow OSM outlines 1411195212 and 1411195211.
export const crossings=[
 {road:[-137.625,966.375,-137.5,1004],walk:[-144.625,1003.875,-143.875,966.25],
  west:-147.09,east:-121.95,skew:-.65},
 {road:[6,1007.25,6.125,968.875],walk:[17.125,968.875,16.875,1007.25],
  west:-3.93,east:21.42,skew:-.25}
]

// An east shoulder leaves the marked lanes in place, and preserves a
// clear path along the surveyed footways at both ends. The approaches
// carry pedestrians over the coarse shore down to the existing paths.
const shoulder=4.1,apron=12,rise=.129
function section(data,plan,road){
 const [x,start,u,end]=road.pts
 const north=min(start,end),south=max(start,end)
 const length=south-north
 const top=(x,z)=>data.roadY(road,x,z)
 const kerb=z=>rise-.098*min(1,max(0,north-z,z-south)/apron)
 const walk=(x,z)=>top(x,z)+kerb(z)
 const row=z=>{
  const t=max(0,min(1,(z-north)/length))
  const offset=plan.skew*t
  const center=x+(u-x)*(z-start)/(end-start)
  const west=plan.west+offset,east=plan.east+offset
  const lo=center-road.h/2,hi=center+road.h/2
  // The shallow crown steepens towards the two buried abutments.
  const depth=.89+3.84*abs(2*t-1)**3
  const at=(x,h=0)=>[x,walk(x,z)+h,z]
  const taper=1-max(0,north-z,z-south)/apron
  return {z,west,east,lo,hi,edge:hi+shoulder*taper,depth,at}
 }
 const rows=[]
 for(let i=-6;i<=30;i++)rows.push(row(i<0?north+i*2:i>24?south+(i-24)*2:north+length*i/24))
 return {rows,north,south,top,walk}
}

export function vehicleBridges(data,floors,place){
 const decks=new Map()
 for(const plan of crossings){
  const find=(points,type)=>{
   const candidates=data.bridges.get(key(floor(points[0]/64),floor(980/64)))
   return candidates?.find(f=>f.profile&&f.type===type&&f.pts.length===4&&points.every((n,i)=>n===f.pts[i]))
  }
  const road=find(plan.road,17),path=find(plan.walk,20)
  if(!road||!path)continue
  const piece=section(data,plan,road)
  const {rows,north,south,top,walk}=piece
  path.crossingHeight=walk
  decks.set(path,0)
  decks.set(road,road.pts[1]<road.pts[3]?-shoulder:shoulder)
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   const span=a.z>=north&&b.z<=south
   function slab(l,r,u,v,roof,guard=0){
    const points=[a.at(l),a.at(r),b.at(v),b.at(u)]
    const low=min(...points.map(p=>p[1]))
    const high=max(...points.map(p=>p[1]))
    const base=low-6
    const depth=guard?.08:max(a.depth,b.depth)
    const f=data.obstacle(points.flatMap(([x,,z])=>[fround(x),fround(z)]),
     base,high+guard-base,low-depth-base)
    f.roofY=guard?(x,z)=>roof(x,z)+guard:roof
    if(!guard){
     f.platform=true
     index(floors,f,0)
    }
   }
   slab(a.west,a.lo,b.west,b.lo,walk)
   slab(a.lo,a.edge,b.lo,b.edge,top)
   slab(a.edge,a.east,b.edge,b.east,walk)
   if(!span)continue
   for(const dir of [-1,1]){
    const edge=dir<0?'west':'east'
    slab(a[edge],a[edge]-dir*.39,b[edge],b[edge]-dir*.39,walk,1.06)
    const kerb=dir<0?'lo':'edge'
    slab(a[kerb]+dir*.12,a[kerb]+dir*.53,b[kerb]+dir*.12,b[kerb]+dir*.53,walk,.724)
   }
  }
  place(rows[18].at(road.pts[0]),{kind:'roadBridge',...piece})
 }
 return decks
}
