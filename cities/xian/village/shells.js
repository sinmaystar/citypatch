import {staircase} from './staircase.js'
import {shop} from './shops.js'
import {ceiling} from './tenancies.js'
import {ShapeUtils,Vector2} from 'three'
import {feeder} from './services.js'
import {storefront} from './storefront.js'
import {cladding,p,sheeting} from './palette.js'
import {shopHeight,dwellingHeight} from './plan.js'

const {max,round,hypot}=Math
const floor=(y)=>y<shopHeight?y/shopHeight:1+(y-shopHeight)/dwellingHeight

export function block(batch,s){
  const g=batch.facade(s),ring=[]
  for(let i=0;i<s.pts.length;i+=2)ring.push(new Vector2(s.pts[i]-s.x,s.pts[i+1]-s.z))
  const roof=sheeting(s.roof,s.id)
  const wall=cladding(s.id,g.level<0?1:7)
  const vertex=({x,y})=>[x,s.h+.34,y]
  for(const [a,b,c] of ShapeUtils.triangulateShape(ring,[])){
    g.quad(roof,vertex(ring[a]),vertex(ring[b]),vertex(ring[c]),vertex(ring[a]))
  }
  for(let i=0;i<ring.length;i++){
    const {x:u,y:v}=ring[i],{x,y:z}=ring[(i+1)%ring.length]
    const length=hypot(x-u,z-v),bays=round(length/3.29)
    const side=(bot,top,color,uv)=>g.quad(color,[u,bot,v],[x,bot,z],[x,top,z],[u,top,v],uv)
    if(g.level<0||length<2.21){
      side(-1.36,s.h+.34,cladding(s.id,1))
      continue
    }
    const phase=(s.id+5*i)%113
    side(-1.36,s.h,wall,[phase,floor(-1.36),phase+bays,s.n])
    side(s.h,s.h+.34,p.cement)
  }
}

export function house(batch,s){
  const g=batch.facade(s),a=s.w*.5,b=s.d*.5
  if(s.shop&&g.level>=0)shop(batch,s.shop)
  feeder(g,s)
  if(s.trade&&g.level>=0)storefront(g,s)
  const roof=sheeting(s.street?12:13,s.seed)
  if(s.flat)staircase(batch,s.flat)
  else g.floor(-a,-b,a,b,s.h+.36,roof)
  for(let i=0;i<4;i++){
    if(s.flat&&i===0)continue
    const f=batch.facade(s,i),x=f.frame.w/2,z=f.frame.d/2+(s.flat?.009:0)
    const bays=max(1,round(x*2/3.18)),phase=(s.seed+11*i)%139
    const opening=s.shop&&g.level>=0&&(i===0||i===2&&s.shop.through)
    if(!opening)f.wall(-x,-.93,x,shopHeight,z,cladding(s.seed,g.level<0?1:7),[phase,floor(-.93),phase+bays,1])
    else f.wall(-x,ceiling,x,shopHeight,z,p.tile)
    f.wall(-x,shopHeight,x,s.h,z,cladding(s.seed,g.level<0?1:7),[phase,1,phase+bays,s.n])
    f.wall(-x,s.h,x,s.h+.36,z,p.cement)
    if(s.flat||g.level<1)continue
    if(i%2===0){
      f.box(0,s.h+.294,z+.027,x*2,.082,.137,p.plaster)
      for(let j=1;j<s.n;j++){
        const y=shopHeight+(j-1)*dwellingHeight
        f.wall(-x+.043,y-.101,x-.043,y+.032,z+.053,p.cement)
      }
    }
  }
}

export function paving(batch,s){
  const g=batch.facade(s)
  const n=Math.ceil(s.w/9),m=Math.ceil(s.d/9)
  const sample=(i,j)=>{
    const x=s.w*(i/n-.5),z=s.d*(j/m-.5),{c,s:b}=g.frame
    return [x,s.grade(s.x+c*x-b*z,s.z+c*z+b*x)-s.y,z]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    g.quad(p.asphalt,sample(i,j+1),sample(i+1,j+1),sample(i+1,j),sample(i,j))
  }
}
