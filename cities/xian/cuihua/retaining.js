import {random,spotSeed} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'
import {kerbSection,kerbWidth} from '../../../src/engine/survey/kerbs.js'
import {profile} from '../geo/ribbon.js'

import {closest,index} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'

const {max,min,hypot,atan2,ceil}=Math

// The height raster samples the whole mountainside at the lakes.
// Average along the actual route, including across survey tile seams.
// Tie each end back to the unmodified road before the next intersection.
function gradeRoad(data,ways,south){
  const [a,b]=ways
  const p=[...a.pts,...b.pts.slice(2)],route={pts:p}
  const samples=[],offset=[]
  for(let i=2;i<p.length;i+=2){
    const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],n=ceil(hypot(dx,dz)/kerbSection)
    offset.push(samples.length)
    for(let j=0;j<n;j++){
      const x=p[i-2]+dx*j/n,z=p[i-1]+dz*j/n
      const raw=data.grade(x,z)*.75+data.shore.land(x,z)*.25
      samples.push({d:hypot(dx,dz)/n,raw})
    }
  }
  offset.push(samples.length)
  samples.push({d:0,raw:data.grade(p.at(-2),p.at(-1))})
  const heights=samples.map(({raw},i)=>{
    let sum=raw,weight=1
    for(const dir of [-1,1]){
      let d=0
      for(let j=i+dir;j>=0&&j<samples.length;j+=dir){
        d+=samples[min(j,j-dir)].d
        if(d>=48)break
        const w=1-d/48
        sum+=samples[j].raw*w
        weight+=w
      }
    }
    return sum/weight
  })
  for(const dir of [1,-1]){
    for(let i=dir>0?1:heights.length-2;i>=0&&i<heights.length;i+=dir){
      heights[i]=min(heights[i],heights[i-dir]+.138*samples[min(i,i-dir)].d)
    }
  }
  // Project onto the joined polyline. Within a kerb width of the
  // split both ways are in the movement query and must agree.
  const margin=south?(x,z)=>min(z-30990,31338-z):(x,z)=>min(z-29805,30168-z)
  a.cuihuaProfile=b.cuihuaProfile=(x,z)=>{
    const base=data.grade(x,z),water=data.water(x,z)+.75
    if(margin(x,z)< -40)return max(base+.065,water)
    const q={}
    closest(route,x,z,Infinity,false,q)
    const i=q.i/2,k=offset[i-1]+q.t*(offset[i]-offset[i-1])
    const j=min(heights.length-2,Math.floor(k))
    const y=heights[j]+(heights[j+1]-heights[j])*(k-j)
    return max(blend(base,y,(margin(q.x,q.z)+24)/24)+.065,water)
  }
}

// Bench the uphill edge for the same road profile. Leave the exposed
// lake face at its surveyed elevation for the stone retaining course.
function cut(area,u,v,dx,dz,length,width,h,rise){
  const r=width+length
  index(area.cuts,{x:u,z:v,w:length,d:width,c:dx,s:dz,y:h,rise,
    left:u-r,right:u+r,top:v-r,bottom:v+r},10)
}
// These two tertiary roads sit on the uncut DEM. Match the edge of the
// street ribbon, including its mitres. Widening the terrain itself here
// would engulf the low walk between the wall and Tianchi.
export function retainRoads(area){
  const {data}=area
  const roads=data.ways.filter(f=>f.type===17&&!(f.flags&3)&&!f.profile&&
    f.right>5100&&f.left<6305&&f.top<31338&&f.bottom>29805)
  for(const [x,z] of [[5280.125,29960.25],[6233.75,31064.375]]){
    const a=roads.find(f=>f.pts.at(-2)===x&&f.pts.at(-1)===z)
    const b=roads.find(f=>f.pts[0]===x&&f.pts[1]===z)
    if(a&&b)gradeRoad(data,[a,b],x>6000)
  }
  for(const f of roads){
    if(!f.cuihuaProfile)continue
    const p=f.pts,half=f.h*.5+kerbWidth
    let offset=0
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,d=hypot(dx,dz)
      if(d<.03)continue
      const steps=ceil(d/kerbSection),step=d/steps
      const at=profile(data,f,{x,z,ux:dx/d,uz:dz/d,i,d,step})
      const side=(u,v)=>{
        const [a,y,b]=at(u,v)
        return [a,y,b,area.land(a,b,data.shore.land(a,b))]
      }
      for(let j=0;j<steps;j++){
        const a=j*step,b=(j+1)*step,u=x+dx*(j+.5)/steps,v=z+dz*(j+.5)/steps
        if(!(u>5010&&u<5375&&v>29772&&v<30200||u>6100&&u<6305&&v>30958&&v<31372))continue
        const h=at(a,0)[1],end=at(b,0)[1]
        cut(area,u,v,dx/d,dz/d,step,2*half,h,end-h)
        const ring=[side(a,-half),side(b,-half),side(b,half),side(a,half)]
        if(!ring.some(([,y,,bed])=>y>bed+.31))continue
        const top=max(...ring.map(q=>q[1])),base=min(...ring.map(q=>q[3]))-2
        const earth=data.obstacle(ring.flatMap(([x,,z])=>[x,z]),base,top-base)
        earth.platform=true
        earth.roofY=(x,z)=>data.roadY(f,x,z)-.021
        const site=area.add('wall',u,v,{y:top,offset:offset+a,ring})
        area.plot({...site,angle:atan2(dz,dx)},step+.15,2*half+.25)
      }
      offset+=d
    }
  }
}

// Keep the wheels on the surveyed carriageway. On an exposed edge the
// W-beam stays beyond the kerb, and the lower walk passes under the trees.
function verge(area,wall,i){
  const {ring}=wall
  const [x,y,z,a]=ring[i],[u,h,v,b]=ring[i+1],length=hypot(u-x,v-z)
  if(length<.05)return
  const nx=(v-z)/length,nz=(x-u)/length
  const cx=(x+u)*.5,cz=(z+v)*.5
  const drop=max(y-a,h-b)
  if(drop<1.42)return
  const site=area.add('barrier',cx,cz,{y,angle:atan2(v-z,u-x),length,rise:h-y,drop})
  const rail=area.block(site,0,-.083,length,.164,max(0,h-y)+.79)
  rail.noLens=true
  rail.roofY=(x,z)=>y+.79+(h-y)*max(0,min(1,.5+((x-cx)*(u-cx)+(z-cz)*(v-cz))*2/(length*length)))
  const seed=random(spotSeed(x*32,z*32))
  if(drop>7.5&&seed()<.64){
    // Between the wall and the inside of the low path there is often
    // only a metre of soil. Leave the trunk clear of both, and let the
    // crown rise above the guard without crossing the lane.
    const d=.85+seed()*.53
    const a=cx+nx*d,b=cz+nz*d
    const size=min(18.54,drop+seed()*5.86)
    if(area.clear(a,b,.81)&&area.soil(a,b)>area.data.shore.level(a,b)-.32){
      brush(area,a,b,seed()<.22?'poplar':'scholar',size,.61)
    }
  }
  for(let j=0;j<3;j++){
    const t=(j+seed())/3
    const d=.59+seed()*.88
    const p=x+t*(u-x)+nx*d,q=z+t*(v-z)+nz*d
    if(!area.clear(p,q,.26))continue
    const ground=area.soil(p,q)
    if(ground>min(y,h)-.79)continue
    const width=1.43+seed()*2.41
    if(j!==1){
      const h=1+seed()*1.34
      brush(area,p,q,'shrub',h,.87)
      if(seed()<.5)brush(area,p+nx*.31,q+nz*.31,'grass',.71)
      continue
    }
    const depth=2*d-.19
    slab(area,p,q,width,depth,site.angle,{
      low:ground-1.71,top:min(y-.46,ground+seed()*min(4.2,drop*.47)+.68),pad:-.06,shade:.77})
    const tree=1.43+d*1.74
    const tx=p+(tree-d)*nx,tz=q+(tree-d)*nz
    if(!area.clear(tx,tz,1.12)||seed()>.78)continue
    const road=area.data.road(tx,tz,9)
    if(road&&road.d<road.f.h*.5+.94)continue
    if(area.soil(tx,tz)<area.data.shore.level(tx,tz)-.47)continue
    brush(area,tx,tz,seed()<.3?'willow':'scholar',6.5+seed()*6,.76)
  }
}

export function verges(area){
  const walls=[...area.tiles.values()].flat().filter(s=>s.kind==='wall')
  for(const wall of walls){
    if(wall.x>6257&&wall.x<6278&&wall.z>31054&&wall.z<31078)continue
    verge(area,wall,0)
    verge(area,wall,2)
  }
}
