import {ShapeUtils,Vector2} from 'three'
import {at,front,oval,rectangle} from './plan.js'
import {METAL,PAVING,LIMESTONE,WARM} from './finishes.js'

const {atan2,ceil,hypot,max,min,round}=Math
const stone=0xa3998b,slate=0x6c766e,bronze=0x926d48
export const deck=.82
export const local=(u,v)=>[u-11190,v+13377]
const span=([x,z],[u,v])=>hypot(u-x,v-z)

// Triangulate once per streamed level. Subdivide the longest edge to give
// the light pools enough samples near the lake. Midpoints are shared.
function paving(p,ring){
  if(p.level<0)return p.cap(ring,deck,stone)
  const seen=new Map()
  function add([x,z]){
    const key=round(x*1024)+round(z*1024)*1048576
    if(seen.has(key))return seen.get(key)
    const i=p.pos.length/3
    p.pavingVertex(x,p.site.y+deck,z,PAVING,stone)
    seen.set(key,i)
    return i
  }
  const pitch=p.level>0?6.15:12
  function divide(a,b,c){
    const u=span(a,b),v=span(b,c),w=span(c,a)
    if(max(u,v,w)<pitch){
      p.indices.push(add(a),add(b),add(c))
      return
    }
    if(u>=v&&u>=w){
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
      divide(c,a,mid)
      divide(c,mid,b)
    }else if(v>=w)divide(b,c,a)
    else divide(c,a,b)
  }
  const points=ring.map(([x,z])=>new Vector2(x,z))
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[]))divide(ring[c],ring[b],ring[a])
}

function ramp(site,a,b,run){
  const face=front(a,b,0),w=span(a,b)
  const end=at(face,0,run),tip=site.data.land(...end)-site.y+.086
  const c=at(face,w*.5,run),d=at(face,-w*.5,run)
  const ring=[b,a,d,c]
  site.walkway(ring,deck,(x,z)=>{
    const progress=max(0,min(1,((z-face.z)*face.c-(x-face.x)*face.s)/run))
    return site.y+deck+(tip-deck)*progress
  })
  return p=>{
    p.face(p.p(b,deck),p.p(a,deck),p.p(d,tip),p.p(c,tip),LIMESTONE,stone)
    for(const [u,v] of [[a,d],[b,c]]){
      const right=u===a
      p.face(p.p(u,-1.47),p.p(v,-1.47),p.p(v,tip),p.p(u,deck),LIMESTONE,slate,1,1,!right)
      if(p.level<0)continue
      p.link(u,deck,v,tip,.79,slate,METAL,.134)
      p.link(u,deck+.08,v,tip+.08,.139,0xfeda9f,WARM,.035)
    }
    if(p.level<1)return
    for(let j=1;j<9;j++){
      const t=j/9,y=deck+(tip-deck)*t
      p.link(at(face,-w/2,t*run),y,at(face,w/2,t*run),y,.06,slate,METAL,.035)
    }
  }
}

function rail(site,a,b){
  const wall=front(a,b,-.145),w=span(a,b)
  const ring=rectangle(wall.x,wall.z,w,.174,atan2(wall.s,wall.c))
  site.block(ring,deck,deck+1.11)
  const n=ceil(w/2.41)
  for(let i=0;i<n;i+=6)site.pool(...at(wall,(i/n-.5)*w,-1.1),8.15,.273,.26)
  return p=>{
    const a=at(wall,-w/2,0),b=at(wall,w/2,0)
    p.link(a,deck+1.09,b,deck+1.09,.169,bronze)
    p.link(a,deck+.07,b,deck+.07,.382,slate,METAL,.175)
    p.link(a,deck+.22,b,deck+.22,.225,0xffbc67,WARM,.075)
    if(p.level>=1)for(const h of [.48,.77])p.link(a,deck+h,b,deck+h,.042,bronze)
    for(let i=0;i<n;i++){
      const q=at(wall,(i/n-.5)*w,0)
      p.link(q,deck+.07,q,deck+1.12,.103,bronze)
    }
  }
}

function lantern(site,x,z){
  site.posts.push({x,z,h:3.07,base:deck})
  site.block(oval(x,z,.19),deck,deck+3.07)
  site.pool(x,z,9.96,.95,.32)
}

function planters(site){
  for(const [u,v] of [[39,32],[34,52],[30,83],[32,124],[41,157],[55,197],[74,238]]){
    const [x,z]=local(u,v)
    site.solid(oval(x,z,1.58,12),deck,deck+.48,METAL,stone,1,1,0x615339)
    for(let i=0;i<7;i++){
      site.trees.push({x:x+Math.sin(i*.897),z:z+Math.cos(i*.897),y:site.y+deck+.46,h:.75,kind:'shrub'})
    }
    site.trees.push({x,z,y:site.y+deck+.43,h:7.3,kind:'ginkgo'})
    site.pool(x,z,4.81,.12,.62)
  }
}

export function waterfront(site,ring){
  site.walkway(ring,deck,()=>site.y+deck)
  const ramps=[[0,16],[4,13],[9,21],[37,18]].map(([i,d])=>ramp(site,ring[i],ring[i+1],d))
  const rails=[]
  for(let j=10;j<=34;j++)rails.push(rail(site,ring[j],ring[j+1]))
  for(const [u,v] of [[33,42],[32,72],[31,129],[44,172],[58,212],[101,219],[162,217],
    [216,192.92],[249,168],[214,106],[242,45],[111,44],[138,137],[184,144]]){
    lantern(site,...local(u,v))
  }
  planters(site)
  return p=>{
    p.skin(ring,-2.41,ring,deck,LIMESTONE,slate)
    paving(p,ring)
    ramps.forEach(draw=>draw(p))
    if(p.level<0)return
    rails.forEach(draw=>draw(p))
  }
}
