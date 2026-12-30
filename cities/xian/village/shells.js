import {street} from './street.js'
import {phase} from './street-plan.js'
import {fixtures,rooftop} from './roofs.js'
import {staircase} from './staircase.js'
import {shop} from './shops.js'
import {ceiling} from './tenancies.js'
import {frontage} from './fronts.js'
import {feeder} from './services.js'
import {storefront} from './storefront.js'
import {cladding,p,sheeting} from './palette.js'
import {shopHeight,dwellingHeight} from './plan.js'

const {round,hypot}=Math
const floor=(y)=>y<shopHeight?y/shopHeight:1+(y-shopHeight)/dwellingHeight

export function block(batch,s){
  const g=batch.facade(s),{pts,starts,tris}=s
  const roof=sheeting(s.roof,s.id,27)
  const {c,b,l,t,w,d}=s.grid
  const uv=([x,,z])=>[(x*c+z*b-l)/w+s.id%59,(z*c-x*b-t)/d+s.id%79]
  const wall=cladding(s.id,g.level<0?1:7)
  const vertex=i=>[pts[2*i]-s.x,s.h+.34,pts[2*i+1]-s.z]
  for(let i=0;i<tris.length;i+=3){
    const a=vertex(tris[i]),b=vertex(tris[i+1]),c=vertex(tris[i+2])
    g.quad(roof,a,b,c,a,[...uv(a),...uv(b),...uv(c),...uv(a)])
  }
  for(let j=1;j<starts.length;j++)for(let i=starts[j-1];i<starts[j];i++){
    const k=i+1===starts[j]?starts[j-1]:i+1
    const [u,,v]=vertex(i),[x,,z]=vertex(k)
    const length=hypot(x-u,z-v),bays=round(length/3.29)
    const side=(bot,top,color,uv)=>g.quad(color,[u,bot,v],[x,bot,z],[x,top,z],[u,top,v],uv)
    if(g.level<0||length<2.21){
      side(-1.36,s.h+.34,cladding(s.id,1))
      continue
    }
    const offset=phase(s.id,i)
    const base=i===s.shopEdge?shopHeight:-1.36
    side(base,s.h,wall,[offset,floor(base),offset+bays,s.n])
    side(s.h,s.h+.34,p.cement)
  }
  if(g.level>0)for(const a of s.loads){
    roofShade(g,a,s,uv,roof)
  }
  if(g.level>0)for(const a of s.addresses)street(batch,a)
  fixtures(batch,s)
}

// Continue the roof joints through the darker band where a stair head
// meets its roof. The border fits within the free space in roof-plan.
function roofShade(g,a,s,uv,tone){
  const c=Math.cos(a.angle),b=Math.sin(a.angle)
  const edge=pad=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>{
    const x=i*(a.w*.5+pad),z=j*(a.d*.5+pad)
    return [a.x-s.x+x*c-z*b,s.h+.352,a.z-s.z+x*b+z*c]
  })
  const inner=edge(-.011),outer=edge(.413)
  if(a.type==='collector')g.quad(tone,...inner,inner.flatMap(uv),[.34,.34,.34,.34])
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const pts=[inner[i],inner[j],outer[j],outer[i]]
    g.quad(tone,...pts,pts.flatMap(uv),[.34,.34,1,1])
  }
}

export function south(batch,s){
  const g=batch.facade(s)
  shop(batch,s.shop)
  storefront(g,s)
  g.wall(-s.w*.5,ceiling,s.w*.5,s.lintel,s.d*.5,p.tile)
}

export function house(batch,s){
  const g=batch.facade(s),a=s.w*.5,b=s.d*.5
  if(s.shop&&g.level>=0)shop(batch,s.shop)
  feeder(g,s)
  if(s.trade&&g.level>=0)storefront(g,s)
  if(s.flat)staircase(batch,s.flat)
  else rooftop(g,s)
  for(let i=0;i<4;i++){
    if(s.flat&&i===0)continue
    const f=batch.facade(s,i)
    const opening=s.shop&&g.level>=0&&(i===0||i===2&&s.shop.through)
    if(opening)f.wall(-a,ceiling,a,shopHeight,b,p.tile)
    frontage(f,s,opening)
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
