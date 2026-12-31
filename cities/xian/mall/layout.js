import {at,block,solid} from './shape.js'
import {contains,closest} from '../../../src/engine/survey/data.js'
import {fitOut,liftCourt} from './stores.js'

const {min,max,abs,cos,sin,atan2,hypot,ceil}=Math

const podium=f=>f.left===-47&&f.top===3897.625&&f.right===173.25&&f.bottom===4036.25
const tower=f=>f.left===-34.875&&f.top===3945&&f.right===-9.875&&f.bottom===4017
export function claimsMall(f){return podium(f)||tower(f)}

export const ground=417.94
export const metro=408.5
export const west=[12,3972,30,3994]
export const court=[38,3970,68,3996]
export const east=[76,3972,125,3994]
const stair=[142,3994,154,3998]
const basement=[-6,3956,125,4012]
const box=([x,z,u,v])=>[[x,z],[u,z],[u,v],[x,v]]
const inside=([a,b,c,d],x,z)=>x>a&&x<c&&z>b&&z<d
const points=f=>Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])

// Only lower the 8 m samples protected by a solid ground-floor slab.
// The transition to the street lies entirely behind the basement walls.
function land(x,z,y){
 return x>=-8&&x<=128&&z>=3952&&z<=4016?min(y,metro-.36):y
}

function wall(a,b){
 const span=hypot(b[0]-a[0],b[1]-a[1])
 const angle=atan2(b[1]-a[1],b[0]-a[0])
 return {x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,span,angle}
}

function outline(m,t){
 // The office slab meets the mall along three walls. Join at the shared
 // survey vertices, leaving a straight lintel across the bridge door.
 return [...m.slice(0,3),...t.slice(8),...t.slice(0,2),...m.slice(7,12),...m.slice(13)]
}

function frontage(data,ring,top,bridge){
 const walls=[],doors=[]
 function edge(a,b,entry=false,link=false){
  const f=wall(a,b)
  walls.push(f)
  const {span:w}=f
  if(!entry){
   solid(data,f,0,0,w+.035,.36,ground-1.3,top+1.26)
   return
  }
  doors.push(f)
  const h=link?4.05:3.74
  const depth=link?4.35:w>7?5.32:5.68
  const [x,z]=at(f,0,depth)
  Object.assign(f,{entry,link,h,depth,low:data.land(x,z)+.075})
  for(const s of [-1,1]){
   const u=s*(w/2-.45)
   solid(data,f,u,0,.9,.24,ground-.1,ground+h)
   if(link)solid(data,f,u,0,.9,.24,bridge,bridge+3.54)
  }
  const canopy=link?.8:3.58
  solid(data,f,0,canopy/2,w+.7,canopy+.13,ground+h-.18,ground+h+.14)
  solid(data,f,0,canopy-.1,w+.25,.2,ground+h+.12,ground+h+1.03)
  solid(data,f,0,0,w,.36,ground+h,link?bridge:top+1.26)
  if(link){
   solid(data,f,0,.55,w+.7,1.23,bridge+3.36,bridge+3.68)
   solid(data,f,0,1,w+.25,.2,bridge+3.66,bridge+4.57)
   solid(data,f,0,0,w,.36,bridge+3.54,top+1.26)
   solid(data,f,0,.167,w,.61,bridge-.49,bridge)
  }
 }
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length]
  const [x,z]=a
  if(x===-26.875&&z===4029.5){edge(a,b,true,true);continue}
  let entries=[]
  if(z===4036.25&&x===-3.75)entries=[[20,24],[49,57],[105,111]]
  if(z===4034.375&&x===124.125)entries=[[145,151]]
  if(x===-31.625&&z===3959.875)entries=[[3982,3988]]
  if(x===-47&&z===3897.625)entries=[[3917,3923]]
  const p=u=>b[0]===x?[x,u]:[u,z]
  let start=a
  for(const [l,r] of entries){
   edge(start,p(l))
   edge(p(l),p(r),true)
   start=p(r)
  }
  edge(start,b)
 }
 return {walls,doors}
}

function levels(data){
 // B2, B1, 1F … 7F, covered parking and the rooftop.
 const bridge=data.grade(-25.5,4031)+6.145
 const heights=[metro,413.15,ground,bridge,428.45,433.33,438.21,443.09,447.97,453.16,458.14]
 return heights.map((y,i)=>({
  y,i,ceiling:(heights[i+1]??Infinity)-.52,
  holes:i===0?[]:i<3?[west,court]:i===10?[stair]:[west,court,east,stair]
 }))
}

function slab(data,ring,holes,y){
 // Even-odd containment ignores each doubled connecting edge. The shared
 // polygon gives camera rays floor and ceiling caps right up to the wells.
 const anchor=ring.reduce((s,p)=>p[1]>s[1]?p:s)
 const rim=[]
 for(const hole of holes){
  const opening=box(hole)
  const corner=opening[3],elbow=[corner[0],4005]
  const turn=[0,4005]
  rim.push(turn,elbow,corner,...opening,elbow,turn,anchor)
 }
 const cut=ring.indexOf(anchor)
 data.obstacle([...ring.slice(0,cut+1),...rim,...ring.slice(cut+1)].flat(),0,y,y-.52)
}

export function slope(f,x){
 const t=min(1,max(0,(x-f.start)/(f.end-f.start)))
 return f.a+(f.b-f.a)*t
}

function circulation(data,floors){
 const runs=[],rails=[]
 function flight(hole,z,w,lo,hi,reverse=false){
  const [l,,r]=hole
  const a=floors[reverse?hi:lo].y,b=floors[reverse?lo:hi].y
  const stairs=hole===stair
  const run=stairs?10.9:abs(a-b)*Math.sqrt(3)
  const start=(l+r-run)/2,end=start+run
  const count=ceil(abs(a-b)/(stairs?.155:.181))
  const sign=hole===east?z>3986?-1:1:lo%2?-1:1
  const speed=stairs?0:sign*1.51*run/count
  const f={hole,l,r,a,b,z,w,start,end,stairs,count,speed}
  runs.push(f)
  // Subdivide only the slope. The underside must stay open to the level
  // below, including under the long flight across the ground floor.
  const n=ceil(run/1.18)
  for(let j=-1;j<=n;j++){
   const x=j<0?l:start+run*j/n,u=j===n?r:start+run*(j+1)/n
   const low=min(slope(f,x),slope(f,u)),high=max(slope(f,x),slope(f,u))
   block(data,(x+u)/2,z,u-x,w,low-.56,high).roofY=x=>slope(f,x)
   for(const s of [-1,1]){
    block(data,(x+u)/2,z+s*w*.5,u-x,.146,low-.08,high+1.16).roofY=x=>slope(f,x)+1.16
   }
  }
 }
 for(let i=0;i<8;i++){
  flight(west,3978,2.64,i,i+1)
  flight(west,3981.3,2.64,i,i+1,true)
 }
 for(let i=2;i<10;i++)flight(stair,i%2?3996.96:3995.04,1.68,i,i+1,i%2===1)
 flight(east,3985,2.36,2,7)
 flight(east,3987.66,2.36,2,7)
 function rail(a,b,y){
  const frame=wall(a,b)
  solid(data,frame,0,0,frame.span,.105,y-.06,y+1.19)
  rails.push({...frame,y})
 }
 function side(y,x,z,r,gaps){
  let p=z
  for(const [a,b] of gaps){
   if(a>p+.08)rail([x,p],[x,a],y)
   p=b
  }
  if(r>p+.08)rail([x,p],[x,r],y)
 }
 for(const {y,holes,i} of floors)for(const hole of holes){
  const [l,t,r,b]=hole
  for(const x of [l,r]){
   if(hole===court&&x===r&&i<9){
    const {z,d}=liftCourt
    side(y,x,t,b,[[z-d/2,z+d/2]])
    continue
   }
   const doors=runs.filter(f=>f.hole===hole&&(x===l?f.a:f.b)===y).sort((a,b)=>a.z-b.z)
   side(y,x,t,b,doors.map(f=>[f.z-f.w*.5,f.z+f.w*.5]))
  }
  if(hole===court&&i===8){
   block(data,62,3983,4,26,y-.79,y)
   for(const z of [t,b]){
    rail([l,z],[60,z],y)
    rail([64,z],[r,z],y)
   }
   for(const x of [60,64])rail([x,t],[x,b],y)
  }else for(const z of [t,b])rail([l,z],[r,z],y)
 }
 return {runs,rails}
}

function deck(floors,runs,doors,shape){
 return (x,z,upTo,y)=>{
  if(x< -54||x>174||z<3897||z>4043)return y
  for(const f of doors){
   const dx=x-f.x,dz=z-f.z
   if(abs(dx)>8||abs(dz)>8)continue
   const v=cos(f.angle)*dz-sin(f.angle)*dx
   if(v<-.01||v>f.depth||abs(cos(f.angle)*dx+sin(f.angle)*dz)>f.span/2+.48)continue
   if(f.link&&v<.47&&upTo>=floors[3].y)return max(y,floors[3].y)
   return max(y,ground+(f.low-ground)*max(0,v)/f.depth)
  }
  if(!contains(shape,x,z))return y
  for(let i=floors.length-1;i>=0;i--){
   const floor=floors[i]
   if(floor.y>upTo||i<2&&!inside(basement,x,z))continue
   const hole=floor.holes.find(h=>inside(h,x,z))
   if(!hole||i===8&&hole===court&&x>=60&&x<=64){
    y=max(y,floor.y)
    break
   }
  }
  for(const f of runs){
   if(x<f.l||x>f.r||abs(z-f.z)>f.w/2)continue
   const h=slope(f,x)
   if(h<=upTo)y=max(y,h)
  }
  return y
 }
}

export function escalatorTraffic(runs,path,powered,crossing){
 const riders=[]
 for(const run of runs){
  if(run.stairs)continue
  const {l,r,z,a,b}=run
  const deck=path({y:(a+b)/2,i:11+runs.indexOf(run)},[l-2.15,z],[r+2.15,z],4.65)
  deck.height=x=>slope(run,x)
  deck.belt=run
  deck.powered=powered
  riders.push(deck)
 }
 // Link the paired belts by walking around the end of the balustrade.
 for(const deck of riders){
  const {a,b,hole,speed}=deck.belt
  const arrival=speed>0?b:a
  const departures=riders.filter(other=>{
   const run=other.belt
   return run.hole===hole&&arrival===(run.speed>0?run.a:run.b)
  })
  const next=departures.find(other=>{
   const run=other.belt
   return (run.b-run.a)*run.speed*(b-a)*speed>0
  })??departures[0]
  const [end]=speed>0?deck.to:deck.from
  const start=next.belt.speed>0?next.from:next.to
  const via=crossing(arrival)
  const targets=end===start[0]?[start]:[[end,via],[start[0],via],start]
  const first=targets.reduceRight((after,to)=>({
   to,y:arrival,kind:deck.kind,open:deck.open,close:deck.close,indoor:true,next:()=>after
  }),next)
  deck.next=()=>first
 }
}

function shoppers(data,floors,runs){
 function path(f,from,to,spacing){
  const deck={from,to,spacing,kind:'market',open:9,close:22.5,indoor:true,y:f.y,seed:15+f.i}
  data.life.paths.push(deck)
  return deck
 }
 for(const f of floors.slice(0,9)){
  const front=f.i<2?4000:4001
  const density=f.i===2||f.i===7?3.9:6.8
  path(f,[1,front],[119,front],density)
  path(f,[114,3968],[1,3968],density+.6)
  path(f,[34,3970],[34,3999],5.35)
  path(f,[71.5,4000],[71.5,3966],6.2)
  path(f,[8.2,3971],[8.2,3995],4.81)
  if(f.i>=2){
   path(f,[112,4004],[29,4004],density+1.41)
   path(f,[72.5,3965.7],[121,3965.7],density+1.91)
   path(f,[53.8,4034],[53.8,4005],density+1.88)
   path(f,[36.5,4026],[36.5,4001],9.41)
  }
  if(f.i===2||f.i===3){
   path(f,[-24,4029],[4,3999],3.65)
   path(f,[51.6,4002],[51.6,4035],4.21)
   path(f,[-27,3985],[6,3985],4.27)
  }
 }
 escalatorTraffic(runs,path,()=>data.mall.powered,level=>level===metro?3997:3968.8)
 path(floors[0],[20,3986],[26,3998],3.5)
 path(floors[0],[8,3997],[31,3997],2.7)
 path(floors[8],[62,3968],[62,3999],4.12)
}

export function installMall(data){
 const mall=data.buildings.find(podium),office=data.buildings.find(tower)
 const crown=points(office),ring=outline(points(mall),crown)
 const shape={...mall,pts:ring.flat()}
 const floors=levels(data)
 const roof=floors.at(-1).y
 const {walls,doors}=frontage(data,ring,roof,floors[3].y)
 const {runs,rails}=circulation(data,floors)
 for(const f of floors){
  f.ring=f.i<2?box(basement):ring
  slab(data,f.ring,f.holes,f.y)
 }
 // The city-wide block estimator places this untagged tower at 67.4 m.
 // Reserving the footprint bypasses that pass. Keep the same skyline.
 const high=roof+8*3.4
 data.obstacle(crown.flat(),0,high,roof-.1)
 block(data,-19.73,3966,11.93,16,high,high+3.23)
 block(data,-19.73,3992,9.41,16,high,high+1.39)
 for(const [i,a] of floors[0].ring.entries()){
  const f=wall(a,floors[0].ring[(i+1)%4])
  solid(data,f,0,0,f.span,.35,metro-.5,ground)
 }
 const fit=fitOut(data,floors)
 const site={ring,crown,roof,high,walls,doors,runs,rails,floors,...fit}
 const tiles=new Map([[data.tile(mall.x,mall.z).id,site]])
 function reserve(x,z,radius=0){
  const r=radius+1.56
  if(x< -54-r||x>174+r||z<3897-r||z>4043+r)return false
  return contains(shape,x,z)||!!closest(shape,x,z,r*r,true)||
   doors.some(f=>hypot(x-f.x,z-f.z)<f.depth+r)
 }
 if(data.life)shoppers(data,floors,runs)
 function indoors({x,y,z}){
  return y>=metro-.45&&y<roof-.5&&x> -54&&x<174&&z>3897&&z<4043&&
   (y<ground-.65?inside(basement,x,z):contains(shape,x,z))
 }
 function runAt({x,y,z}){
  if(x<west[0]||x>stair[2]||z<3976||z>3998)return
  return runs.find(f=>x>=f.l&&x<=f.r&&abs(z-f.z)<f.w/2&&abs(slope(f,x)-y)<.443)
 }
 const gates=[{code:'307',ref:'SAGA',x:6,z:3997,y:metro,yaw:-Math.PI/2}]
 return data.mall={tiles,land,reserve,runAt,gates,inside:indoors,surface:deck(floors,runs,doors,shape)}
}
