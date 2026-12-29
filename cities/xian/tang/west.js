import {teaGarden} from './courtyard.js'
import {boatyard} from './boatyard.js'
import {court} from './terraces.js'
import {chamber} from './palace.js'
import {walkline} from './walks.js'

const {PI,sin,abs,min}=Math
const sides=[-1,1]
const axis=5303.6875

// The west facade runs north to south. The doglegs by the two outer
// towers turn back towards the visitor before stepping down in height.
function entrance(t){
  const x=2115.1875,z=axis,y=t.data.grade(x,z)+.097
  const angle=PI/2
  const w=32.375,d=16.375
  const posts=[4.29,7.13,11.85,14.86]
  const p=t.add('gatehouse',x,z,{w,d,angle,y,posts,garden:true})
  t.plot(p,w,d)
  t.roof(p,0,0,w,d,18.32,6.18)
  for(const s of sides){
    for(const [a,b] of [[4.29,7.13],[11.85,14.86]]){
      t.block(p,(a+b)*s/2,0,b-a,5.8,6.18)
    }
    for(const u of posts)for(const v of sides)t.block(p,s*u,v*6.08,.692,.692,6.18)
    for(const u of [4.09,11.64])t.block(p,s*u,0,.239,3.21,5.94)
    const corner=z+s*38.13
    walkline(t,[[x,z+s*w*.5],[x,corner],[2091.25,corner]],5.98,
      {raised:false,roof:true,step:5.6})
    const a=2084.25
    for(const [k,off,width,depth,top,base] of [
      [0,40.72,12,16.625,17.64,6.65],[1,51.11,10.5,4.1,11.84,5.91],
      [2,55.12,9,4,9.32,4.21]
    ]){
      const b=z+s*off
      const terrace=t.data.grade(a,b)+base
      const margin=k?.51:1.44
      const core=k?[width-1.6,depth-1]:[7.71,10.76]
      chamber(t,a,b,width,depth,terrace,top-base,'',{
        margin,core,double:k===0,canopy:k?2.76:4.67,guards:k?[]:[[0,0],[2,0],[1,0],[3,0]]
      })
    }
  }
  const postsWest=[]
  for(const s of sides)for(const line of [2076,2094,2105,2126,2146]){
    postsWest.push([line,z+s*(line===2105?21.77:12.83)])
  }
  const walk=court(t,2112.15,z,81.9,64.77,postsWest)
  const bank=431.905
  chamber(t,2053.4,z,35.6,17.64,bank,0,'',{
    base:428.73,landing:true,guards:[[2,0]]
  })
  t.walk([2041,z],[2070,z],()=>bank,6.16,'park')
  walk([2072.4,z],[2105,z],4.53)
  walk([2124,z],[2152,z],5.13)
  for(const s of sides){
    walk([2075,z+s*5.6],[2104,z+s*6.23],5.72)
    walk([2125,z+s*8.14],[2151,z+s*4.24],5.91)
    walk([2089.2,z+s*15.84],[2090,z+s*25.91],6.8)
  }
  for(const v of [0,9.5,-9.5]){
    walk([2107.86,z+v],[2122.52,z+v],5.7)
  }
  for(const s of sides){
    for(const [u,v,l] of [[2061,11.92,7],[2085,21.65,5],[2138.4,18.21,6.3]]){
      const plant=t.add('flowerBed',u,z+v*s,{w:l,d:3.56,h:.48,y:t.data.land(u,z+v*s)+.102})
      t.block(plant,0,0,l,3.56,.59)
      t.trees.push({x:u,z:z+v*s,y:plant.y+.48,kind:v>20?'ginkgo':'scholar',h:v>20?8.2:6.85})
    }
    for(const u of [2054.5,2076.75,2097.16,2131.72,2145.17]){
      const v=z+s*(u<2071?7.29:u>2115?12.79:15.52)
      const p=t.add('standard',u,v,{angle:PI/2,y:u<2071?bank:t.data.land(u,v)+.104,sign:u<2100})
      t.block(p,0,0,.92,.94,6.4)
    }
  }
}

function stoneBridge(t){
  const from=2153.1,to=2249.5,z=axis
  const spans=5,d=to-from,span=d/spans
  const a=t.data.land(from,z)+.095,b=t.data.land(to,z)+.095
  const surface=u=>a+(b-a)*u+1.86*sin(PI*u)
  const pts=Array.from({length:31},(_,i)=>[from+d*i/30,z,surface(i/30)])
  walkline(t,pts,10.08,{stone:true})
  const water=t.data.shore.level((from+to)*.5,z)
  const bridge=t.add('arches',(from+to)*.5,z,{w:d,d:10.08,y:water,spans,pts})
  for(let i=1;i<spans;i++){
    const x=from+i*span
    t.block(bridge,x-bridge.x,0,2.18,11.42,surface(i/spans)-water-.42)
  }
  for(let i=0;i<12;i++){
    const u=i/12,v=(i+1)/12,mid=(u+v)*.5
    const high=surface(mid)
    if(Math.max(abs(high-surface(u)),abs(high-surface(v)))>.155)continue
    for(const s of sides)t.walk([from+d*u,z+s*2.86],[from+d*v,z+s*2.86],()=>high,5.35,'park')
  }
  for(const s of sides)for(const k of [0,1,4,5]){
    const u=from+d*k/spans
    const p=t.add('standard',u,z+s*5.13,{angle:PI/2,y:surface(k/spans),pier:true})
    t.block(p,0,0,.83,.83,5.61)
  }
  for(const s of sides){
    const u=from+span*(2.5+s*.5)
    const p=t.add('standard',u,z+4.91*s,{angle:PI/2,y:surface((u-from)/d),pier:true,sign:true})
    t.block(p,0,0,.84,.84,5.61)
  }
}

function silverBridge(t){
  const x=2276,z=5303
  const lamps=[]
  for(const s of sides)for(const g of [4.65,15.58]){
    lamps.push([2259.63,z+g*s,true])
    if(g>10)lamps.push([2256.57,z+g*s,false])
  }
  court(t,2252.5,axis,6,10.08)
  court(t,2257.7,z,4.4,34.5,lamps)
  for(const s of sides)for(let k=0;k<(s>0?1:2);k++){
    const v=z+s*(.22+k*6.33)
    t.walk([2257.59,v],[2257.59,v+s*6.33],(x,z)=>t.data.land(x,z)+.097,5.15,'park')
  }
  const a=5265.5,b=5331
  const low=t.data.surface(x,a)+.108,high=t.data.surface(x,b)+.11
  const floor=v=>low*(1-v)+high*v+3.32*sin(PI*v)
  const points=Array.from({length:19},(_,i)=>[x,a+(b-a)*i/18,floor(i/18)])
  walkline(t,points,4.11,{stone:true})
  const water=t.data.shore.level(2266,z)
  const site=t.add('cascade',x,z,{points,y:water})
  t.plot(site,14,b-a)
  for(let i=0;i<points.length-1;i++){
    const v=(points[i][1]+points[i+1][1])*.5
    const top=min(points[i][2],points[i+1][2])-water-.41
    t.block(site,-1.54,v-z,6.68,points[1][1]-a,top)
  }
}

export function westGarden(t){
  entrance(t)
  stoneBridge(t)
  silverBridge(t)
  boatyard(t)
  teaGarden(t)
}
