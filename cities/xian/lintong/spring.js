import {key} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'
import {palaceGardens} from './gardens.js'
import {buildings} from './resort.js'

const {cos,sin,min,max,PI,abs}=Math
const c=cos(.201),s=sin(.201)
export const lake={x:24334,z:-11531,angle:.201,y:459.24}
export const edge={left:-28,right:25.4,front:32,back:-31.4,y:458.4}
export const pond={left:116.87,right:155.68,front:94.38,back:86.87,y:466.18}
export const bridge={u:151.4,v:90.625,width:2.72}
export const bounds={left:-52,right:178,back:-79,front:151}
export const terraces=[lake.y,463.54,467.06,469.54]
const [quay,first,bath,upper]=terraces
const {left,right,front,back}=bounds

// The western pool stays on the regional shoreline. The narrower eastern
// pool has a stone kerb with a level promenade and a sunken water stage.
function dry(u,v){
  return u<edge.left||u>edge.right||v<edge.back||v>edge.front
}

function quayHeight(u,v){
  if(v<37)return quay
  if(v<46)return quay+(first-quay)*(v-37)/9
  if(v<53)return first
  if(v<62)return first+(bath-first)*(v-53)/9
  return bath
}

function levels(u,v){
  if(v< -38)return quay+max(-1.38,(v+38)*.068)
  if(v<62)return blend(quayHeight(u,v),quay+max(0,min(1,(v-9)/39))*(bath-quay),(u-54)/14)
  if(v<86)return bath
  if(v<92)return bath+(upper-bath)*(v-86)/6
  return upper+max(0,v-114)*.56
}

// One path is a low water-stage crossing. The generic bridge has a
// clearance profile for boats and would rise through the boards.
function stageCrossing(data){
  const tile=data.tile(24324,-11518)
  const path=tile.ways?.find(f=>f.type===20&&f.pts[0]===24309.875&&f.pts[1]===-11517.125)
  if(!path)return
  path.profile=undefined
  const keep=f=>f!==path
  for(let a=94;a<=95;a++)for(let b=-46;b<=-45;b++){
    const tile=data.blocks.get(key(a,b))
    if(tile?.ways.includes(path))tile.ways=tile.ways.filter(keep)
  }
  for(const registry of [data.lines,data.bridges])for(let i=379;i<=380;i++){
    for(let j=-181;j<=-180;j++){
      const id=key(i,j),list=registry.get(id)
      if(list?.includes(path))registry.set(id,list.filter(keep))
    }
  }
}

function contains(p,u,v,pad=0){
  return abs(u-p.u)<=p.w/2+pad&&abs(v-p.v)<=p.d/2+pad
}

// U runs along the principal eaves. V follows the hillside up to the
// baths. Corner samples are shared by the mesh and the physical paths.
export class Spring{
  cuts=[]
  halls=[]
  walls=[]
  trees=[]
  constructor(area){
    this.area=area
    this.data=area.data
    this.site=this.add('paving',0,0,0,0,lake.y)
    this.site.terrain=this
    stageCrossing(this.data)
    const [x,z]=this.point((left+right)/2,(front+back)/2)
    const floor=(x,z)=>{
      const u=(x-lake.x)*c+(z-lake.z)*s
      const v=(z-lake.z)*c-(x-lake.x)*s
      return this.open(u,v)?this.height(u,v):-Infinity
    }
    area.plot({x,z,angle:lake.angle},right-left,front-back,floor)
    this.court()
    this.gardenPool()
    buildings(this)
    palaceGardens(this)
  }
  open(u,v){return dry(u,v)&&!this.cuts.some(p=>contains(p,u,v))}
  point(u,v){return this.area.point(lake,u,v)}
  height(u,v){
    const y=levels(u,v)
    const d=max((v-114)/37,(-v-50)/29,(-u-32)/20,(u-151)/27)
    return d>0?blend(y,this.data.shore.land(...this.point(u,v))+.118,d):y
  }
  water(x,z){
    const u=(x-lake.x)*c+(z-lake.z)*s,v=(z-lake.z)*c-(x-lake.x)*s
    if(!dry(u,v))return edge.y
    if(this.pool&&contains(this.pool,u,v))return pond.y
    if(u> -38&&u<164&&v>back&&v<48)return 0
  }
  land(x,z,y){
    const u=(x-lake.x)*c+(z-lake.z)*s,v=(z-lake.z)*c-(x-lake.x)*s
    const d=min(u-left,right-u,v-back,front-v)
    if(d<=0)return y
    if(!dry(u,v))return min(y,edge.y-2.37)
    if(this.pool&&contains(this.pool,u,v,2))return min(y,pond.y-2.17)
    const padding=.082+min(1,d*.057)*2.79
    return min(y,this.height(u,v)-padding)
  }
  add(kind,u,v,w,d,y=this.height(u,v),angle=0){
    const [x,z]=this.point(u,v)
    return this.area.add(kind,x,z,{palace:true,u,v,w,d,angle:lake.angle+angle,y})
  }
  solid(u,v,w,d,top,base=-5){
    return this.area.block(lake,u,v,w,d,top-lake.y,base)
  }
  steps(l,r,a,b,n,bottom,top){
    const u=(l+r)/2,v=(a+b)/2
    const stair=this.area.steps(lake,u,v,r-l,n,(b-a)/n,(top-bottom)/n,PI,top)
    Object.assign(stair,{palace:true,u,v})
    this.cuts.push(stair)
  }
  wall(l,r,v,d,top,style='courtWall'){
    const w=r-l,u=(l+r)*.5
    const piece=this.add(style,u,v,w,d,top)
    this.solid(u,v,w,d,top)
    if(w>2.4)this.solid(u,v-d/2+.17,w,.194,top+1.087)
    this.walls.push(piece)
    return piece
  }
  walk(u,v,a,b,y,spacing=2.68){
    const h=typeof y==='number'?()=>y:(x,z)=>{
      const i=(x-lake.x)*c+(z-lake.z)*s,j=(z-lake.z)*c-(x-lake.x)*s
      return this.height(i,j)
    }
    this.area.visitors(lake,u,v,a,b,h,spacing,false)
  }
  plant(u,v,h,kind='scholar',y=this.height(u,v)){
    const [x,z]=this.point(u,v)
    this.area.trees.push({x,z,h,y,kind})
    if(h>3)this.trees.push({u,v,h,y})
  }
  gardenPool(){
    const {left,right,front,back,y}=pond
    const {u,v,width}=bridge
    const size=front-back
    const p=this.add('lotusPond',(left+right)/2,v,right-left,size,y)
    this.cuts.push(p)
    this.pool=p
    const north=this.height(u,back),south=this.height(u,front)
    const arch=t=>north+t*(south-north)+3.74*t*(1-t)
    p.arch=arch
    p.north=north
    p.south=south
    const top=(x,z)=>arch(((z-lake.z)*c-(x-lake.x)*s-back)/size)
    this.area.approach(lake,u,v,width,size,top)
    for(const i of [-1,1]){
      this.solid(u+i*(width*.5-.061),v,.153,size,south+1.27)
      const a=i<0?left:u+width*.5,b=i<0?u-width*.5:right
      for(const z of [front,back])this.solid((a+b)*.5,z,b-a,.16,this.height(u,z)+.928)
    }
    for(const x of [left,right])this.solid(x,v,.17,size,south+.83)
    this.walk(120,85.37,149,85.37,bath)
  }
  court(){
    const site=this.add('quay',0,0,0,0,quay)
    this.area.deck(site,(edge.left+edge.right)/2,edge.back-.362,edge.right-edge.left,.728,quay+.171)
    this.area.deck(site,-4,.3,4.08,63.4,quay)
    for(const [u,w] of [[-17.02,21.96],[11.72,27.36]])this.area.deck(site,u,17.8,w,3.18,quay)
    this.steps(-32,27,37,46,27,quay,first)
    this.steps(14,54,53,62,22,first,bath)
    this.steps(18,94,86,92,16,bath,upper)
    // Stone cheek walls and planting beds between the flights.
    for(const [l,r] of [[-32,-31.3],[-24,-10],[2,19],[26.3,27]])this.wall(l,r,41.5,9,first+.061)
    for(const [l,r] of [[14,15.2],[22,29],[36,44],[52.5,54]])this.wall(l,r,57.5,9,bath+.065)
    for(const [l,r] of [[18,19],[26,29],[37,41],[47,55],[64,75],[83,94]])this.wall(l,r,89,6,upper+.042)
    for(const j of [-1,1]){
      this.solid(-4+j*10.96,33.21,2.07,1.94,quay+2.11)
      this.solid(-4+j*7.02,44.96,1.924,.83,first+2.76)
    }
    this.add('basin',0,0,0,0,edge.y)
    this.walk(-31,-34.32,32,-34.32,quay,1.91)
    this.walk(-31,-29.88,-31,34.8,quay)
    this.walk(28.03,-29,28.03,34.69,quay)
    this.walk(34,48,53,48,first)
    this.walk(18,66.1,66,66.1,bath)
    this.walk(40,73.4,75,73.4,bath,2.14)
    this.walk(39,83.78,89,83.78,bath,2.04)
    this.walk(47,92.94,93,92.94,upper)
  }
}

export function atSpring(x,z){
  return x>24248&&x<24528&&z> -11624&&z< -11343
}
