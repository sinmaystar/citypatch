import {key,contains,closest} from '../../../src/engine/survey/data.js'

const {max,min,ceil,abs,floor}=Math
export const platform=1.43,deck=9.3,street=.13
export const signs=[-1,1]

// South Square fountain, OSM way 1414616238. Rim and fill are estimated.
export const pool={x:-9.16,z:390.19,w:14.66,d:14.93,rim:street+.46,water:street+.32}

// Four metre shoreline samples west of Jiefangmen. The landing keeps
// 2.86 m between the parapet axis and the mapped building at v=216.1.
export const bankBase=-2.82
export const channel={west:-64,east:-8.5,near:205.47,far:216.14,turn:-51.8,landing:213.24}
const {west,east,near,far,turn,landing}=channel
export const banks=[
  [west,near,east-west,0],[east,near,0,far-near],
  [turn,far,east-turn,0],[turn,landing,0,far-landing],
  [west,landing,turn-west,0],[west,near,0,landing-near]
]

function paving(s,x,z,y){
  if(s.id!=='old'||z<180||z>219.6)return y+street
  const back=max(0,west-x,x-east,near-z,2.5*(z-far))
  return max(y,-.11*back)+street
}

export const ground=(s,x,z)=>paving(s,x,z,s.data.land(...s.world(x,z))-s.y)

export const folds=7

// East and west entrances share a profile but meet different curbs.
export const gallery={reach:44,half:4.33,landing:7.13,west:96.48,east:86.74,eave:86.16,soffit:16.13}

// Southern elevated waiting hall. The completed project record at
// sprda.org (11 February 2026) gives a 36.4 m crest.
export function vault(s,x,z=0){
  const t=abs(x)/s.half
  if(s.id==='old')return 36.4-6.4*t*t
  const k=z*folds/(2*s.span)
  const rise=1-2*abs(k-Math.round(k))
  return 35.22-5.66*t*t+8.38*(1-.34*t*t)*rise
}

export function shelterHeight(s,x){
  // Raise the inner pitch by 1.89 m over the transfer gate. The
  // photographed crossbeam spans the gap below this part of the roof.
  if(s.id==='old')return 12.94+.002*Math.abs(x)+1.89*Math.max(0,(145-Math.abs(x))/71)
  const t=(Math.abs(x)-120)/106
  return 15.8-5.3*t+2.8*t*t
}

export function foyerTop(s,side){
  return s.id==='old'?side>0?19.72:21.8:19.35
}

// u and v are always station metres. Vertical extents are above the
// railbed, including for upper-storey walls with a public passage below.
export class Station{
  floors=[]
  footprints=[]
  runs=[]
  constructor(data,table,plan){
    Object.assign(this,plan,{data,table,y:data.land(plan.x,plan.z)})
  }
  part(type,x,z,options){
    const id=this.data.tile(...this.world(x,z)).id
    const {tiles}=this.table
    if(!tiles.has(id))tiles.set(id,{site:this,parts:[]})
    tiles.get(id).parts.push({type,x,z,...options})
  }
  block(x,z,w,d,bottom,top,skew=0){
    const a=x-w/2,b=x+w/2,m=z-d/2,n=z+d/2
    const points=[...this.world(a,m+a*skew),...this.world(b,m+b*skew),
      ...this.world(b,n+b*skew),...this.world(a,n+a*skew)]
    const wall=this.data.obstacle(points,this.y,top,max(0,bottom))
    if(bottom<=deck&&top>bottom+.3&&w>.23&&d>.23)this.footprints.push({x,z,w,d,wall})
    return wall
  }
  solid(x,z,w,d,lo,hi,color,finish){
    this.block(x,z,w,d,lo,hi)
    this.part('solid',x,z,{w,d,lo,hi,color,finish})
  }
  floor(x,z,w,d,lo,y,finish,skew=0){
    this.floors.push({x,z,w,d,y,skew})
    if(lo!=null){
      const slab=this.block(x,z,w,d,lo,y,skew)
      slab.platform=true
      if(y>platform)slab.roofY=(a,b)=>{
        const u=this.across(a,b),v=this.along(a,b)
        // Collision also tests points just outside the footprint within
        // body radius. At a stair landing use the tread under those feet.
        if(abs(u)>this.half||abs(v)>this.span){
          for(const run of this.runs)if(run.top===y&&run.covers(u,v))return run.height(a,b)
        }
        return this.y+y
      }
    }
    this.part('floor',x,z,{w,d,y,lo,finish,skew})
  }
  plaza(x,z,w,d,lift=street,bank=false){
    this.floors.push({x,z,w,d,lift,skew:0})
    this.part('plaza',x,z,{w,d,lift,bank})
  }
  path(x,z,u,v,height,spacing=5.2,social=false){
    const from=this.world(x,z),to=this.world(u,v)
    const path={from,to,open:0,close:24,kind:'centre',indoor:height!=null,spacing,social,overlook:true}
    if(typeof height==='function'){
      path.height=height
      path.stairs=true
    }else if(height!=null)path.y=this.y+height
    else path.height=(a,b)=>this.y+paving(this,this.across(a,b),this.along(a,b),this.data.land(a,b)-this.y)
    this.table.paths.push(path)
    return path
  }
  stair(x,z,dx,dz,w,base,top,split){
    const length=Math.hypot(dx,dz),c=dx/length,s=dz/length
    const at=(t,side)=>[x+c*t-s*side,z+s*t+c*side]
    const rise=(top-base)/length
    const distance=(u,v)=>(u-x)*c+(v-z)*s
    const height=(a,b)=>this.y+base+rise*min(length,max(0,distance(this.across(a,b),this.along(a,b))))
    const run={x,z,c,s,length,w,base,top,at,rise,distance,height,split,
      covers:(u,v)=>abs((u-x)*s-(v-z)*c)<=w*.5&&distance(u,v)>=0&&distance(u,v)<=length}
    const rails=[-w*.5,w*.5]
    if(split!=null)rails.push(split)
    const count=ceil(length/1.7)
    for(let i=0;i<count;i++){
      const a=i*length/count,b=(i+1)*length/count
      const [u,v]=at((a+b)*.5,0)
      const wall=this.block(u,v,c?b-a:w,c?w:b-a,base+rise*a-.48,base+rise*b)
      wall.roofY=height
      wall.platform=true
      for(const offset of rails){
        const [l,t]=at((a+b)*.5,offset)
        this.block(l,t,c?b-a:.13,c?.13:b-a,base+rise*a-.21,base+rise*b+1.05)
      }
    }
    this.runs.push(run)
    this.part('stair',x+dx/2,z+dz/2,{run})
    return run
  }
  // Height queries are position-only. upper is the player's foot plus
  // step allowance or infinity for a map landing.
  surface(u,v,upper,y){
    for(const f of this.floors){
      if(abs(f.x-u)>f.w/2||abs(f.z-v+u*f.skew)>f.d/2)continue
      const h=f.y==null?ground(this,u,v)+f.lift-street:f.y
      if(h<=upper)y=max(y,h)
    }
    for(const f of this.runs){
      if(!f.covers(u,v))continue
      const h=f.base+f.rise*f.distance(u,v)
      if(h<=upper)y=max(y,h)
    }
    return y
  }
}

export function finishPlan(table,sites){
  const blocks=new Map()
  for(const site of sites){
    const r=site.id==='old'?425:610
    for(let i=floor((site.x-r)/256);i<=floor((site.x+r)/256);i++){
      for(let j=floor((site.z-r)/256);j<=floor((site.z+r)/256);j++)blocks.set(key(i,j),site)
    }
  }
  const at=(x,z)=>blocks.get(key(floor(x/256),floor(z/256)))
  function surface(x,z,upTo,y){
    const s=at(x,z)
    if(!s)return y
    const u=s.across(x,z),v=s.along(x,z)
    // Pre-opening footpaths still provide road heights over the moat.
    // Only the open water inside the coping supersedes those surfaces.
    if(s.id==='old'&&u>west&&u<east&&v>near&&v<(u<turn?landing:far)){
      return s.data.land(x,z)
    }
    return s.y+s.surface(u,v,upTo-s.y,y-s.y)
  }
  function reserve(x,z,r=0){
    for(const yard of table.yards)if(yard.covers(x,z,r+4))return true
    const s=at(x,z)
    if(!s)return false
    const u=s.across(x,z),v=s.along(x,z)
    if(s.garages?.some(f=>contains(f,x,z)||closest(f,x,z,(5+r)**2,true)))return true
    if(u>s.start-r&&u<s.end+r&&abs(v)<s.span+r)return true
    return s.floors.some(f=>abs(f.x-u)<f.w*.5+r+2&&abs(f.z-v+u*f.skew)<f.d*.5+r+2)
  }
  function overTracks(x,z){
    const s=at(x,z)
    if(!s)return false
    return abs(s.across(x,z))<s.end+12&&abs(s.along(x,z))<=s.span+1
  }
  function indoors({x,y,z}){
    const s=at(x,z)
    if(!s||y<s.y-1)return false
    const u=abs(s.across(x,z)),v=s.along(x,z)
    if(s.garages?.some(f=>y<f.baseY+f.bot&&contains(f,x,z)))return true
    if(s.id==='old'&&u>71&&u<140&&v>147.5&&v<150.5&&y<s.y+3.18)return true
    if(abs(v)<s.span){
      if(u<s.half)return y<s.y+vault(s,u,v)-1
      const along=s.across(x,z)
      if(s.id==='north'&&u<120){
        if(abs(v)<gallery.reach){
          if(u<gallery.eave)return y<s.y+gallery.soffit
          if(u<(along<0?gallery.west:gallery.east))return y<s.y+gallery.landing-.58
        }
        if(u<84)return y<s.y+13.2
        return y<s.y+5.5
      }
      return along>s.start&&along<s.end&&y<s.y+shelterHeight(s,u)-.83
    }
    return u<(s.id==='old'&&v<0?110:s.edge)&&v> -s.north&&v<s.south&&y<s.y+foyerTop(s,v<0?-1:1)
  }
  function stairs({x,y,z}){
    const s=at(x,z)
    return !!s&&s.runs.some(r=>r.covers(s.across(x,z),s.along(x,z))&&abs(y-r.height(x,z))<.52)
  }
  return Object.assign(table,{surface,reserve,overTracks,indoors,stairs})
}
