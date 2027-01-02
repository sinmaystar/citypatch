// CityPatch survey v1. East/south metres, eight metre rasters, delta-coded
// rings and lines, a dense 256 m tile index and 64 m movement bins. No DOM.
import {coordinates} from './projection.js'
import {traceGrid} from '../trace-grid.js'
const {min,max,floor,round,abs,sqrt}=Math
export const key=(x,z)=>x+z*4096
const tileKey=(x,z)=>key(floor(x/256),floor(z/256))
const binKey=(x,z)=>key(floor(x/64),floor(z/64))
const empty=[]
export function contains(f,x,z){
 if(x<f.left||x>f.right||z<f.top||z>f.bottom)return false
 if(!ringContains(f.pts,x,z))return false
 if(f.innerRings)for(const hole of f.innerRings)if(contains(hole,x,z))return false
 return true
}
export function ringContains(a,x,z){
 let inRing=false
 for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)
   if((a[i+1]>z)!==(a[j+1]>z)&&x<a[i]+(z-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1]))inRing=!inRing
 return inRing
}
// Closest point for a projected line or closed ring. Also used by route
// matching and collision resolution so all three see exactly the same edge.
export function closest(f,x,z,best=Infinity,ring=false,out={}){
 const a=f.pts
 let hit=false
 for(let i=ring?0:2,j=ring?a.length-2:0;i<a.length;j=i,i+=2){
  const ux=a[j],uz=a[j+1],dx=a[i]-ux,dz=a[i+1]-uz
  const l2=dx*dx+dz*dz
  if(!l2)continue
  const t=max(0,min(1,((x-ux)*dx+(z-uz)*dz)/l2))
  const px=ux+t*dx,pz=uz+t*dz
  const d2=(px-x)**2+(pz-z)**2
  if(d2>=best)continue
  best=d2;out.x=px;out.z=pz;out.f=f;out.d2=best;out.i=i;out.t=t
  hit=true
 }
 // Return the ring owning the edge so callers can also index its vertices.
 if(ring&&f.innerRings)for(const hole of f.innerRings){
  if(!closest(hole,x,z,best,true,out))continue
  best=out.d2
  hit=true
 }
 return hit?out:null
}

// A courtyard has its own vertical faces. Bridging it to the exterior
// would introduce a camera obstruction and a collision edge at that seam.
function traceEdges(a,o,d,bottom,roof,len,profile){
 for(let u=0,v=a.length-2;u<a.length;v=u,u+=2){
  const dx=a[u]-a[v],dz=a[u+1]-a[v+1],det=d.x*dz-d.z*dx
  if(abs(det)<1e-9)continue
  const sx=a[v]-o.x,sz=a[v+1]-o.z,t=(sx*dz-sz*dx)/det
  if(t<0||t>=len||o.y+t*d.y<bottom||o.y+t*d.y>roof)continue
  const along=(sx*d.z-sz*d.x)/det
  if(along>=0&&along<=1&&(!profile||o.y+t*d.y<=profile.height(o.x+t*d.x,o.z+t*d.z)+1e-6))len=t
 }
 return len
}
function insert(map,i,j,f){
 const k=key(i,j),items=map.get(k)
 if(!items)map.set(k,[f]);else items.push(f)
}
export function index(map,f,pad){
 const x0=floor((f.left-pad)/64),x1=floor((f.right+pad)/64)
 const z0=floor((f.top-pad)/64),z1=floor((f.bottom+pad)/64)
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)insert(map,i,j,f)
}

// Transient obstacles stay in the mutable bins. Cities can add
// read-only geometry from a spatially indexed survey at query time.
export function wallsAt(data,cell){
 const bin=data.walls.get(cell)
 return data.additionalWalls?data.additionalWalls(cell,bin):bin
}

export class Survey{
 blocks=new Map()
 walls=new Map()
 lines=new Map()
 bridges=new Map()
 buildings=[]
 ways=[]
 points=[]

 constructor(bytes,description){
  const {grid,projection}=description
  this.grid=grid
  Object.assign(this,coordinates(grid,projection))
  const {width:W,height:H}=grid
  this.uplands=grid.encoding==='uplands'
  if(bytes.byteLength<W*H*2+8)throw Error('Truncated survey grid')
  this.dem=bytes.subarray(0,W*H)
  this.classes=bytes.subarray(W*H,W*H*2)
 }
 readVectors(bytes,offsetBytes=this.grid.width*this.grid.height*2){
  const buildings=this.buildings.length,ways=this.ways.length
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let k=offsetBytes
  const n=data.getUint32(k,true),np=data.getUint32(k+4,true)
  k+=8
  if(n>1500000||np>1500000||n*18+np*9>bytes.length-k)throw Error('Invalid survey vector count')
  const get=(x,z)=>{
   const i=floor(x/256),j=floor(z/256),id=key(i,j)
   let tile=this.blocks.get(id)
   if(!tile){
    tile={id,x:i*256,z:j*256,buildings:[],ways:[],points:[]}
    this.blocks.set(id,tile)
   }
   return tile
  }
  // One backing store, so streaming geometry never requires 400,000
  // independent ArrayBuffers to be allocated, transferred or collected.
  const coords=new Float32Array((bytes.length-k-n*14-np*9)>>1)
  let offset=0
  for(let i=0;i<n;i++){
   const type=bytes[k],flags=bytes[k+1],h=data.getUint16(k+2,true)*.1,bot=data.getUint16(k+4,true)*.1
   const name=data.getUint16(k+6,true),len=data.getUint16(k+8,true)
   if(len<(type<16?3:2)||offset+len*2>coords.length)throw Error('Invalid survey feature '+i)
   let x=data.getInt32(k+10,true)/8,z=data.getInt32(k+14,true)/8
   let left=x,right=x,top=z,bottom=z,sx=x,sz=z
   k+=18
   const pts=coords.subarray(offset,offset+len*2)
   offset+=len*2
   pts[0]=x;pts[1]=z
   for(let j=2;j<len*2;j+=2){
    x+=data.getInt16(k,true)/8;z+=data.getInt16(k+2,true)/8;k+=4
    pts[j]=x;pts[j+1]=z
    left=min(left,x);right=max(right,x);top=min(top,z);bottom=max(bottom,z)
    sx+=x;sz+=z
   }
   x=sx/len;z=sz/len
   const f={type,flags,h,bot,name,x,z,pts,left,right,top,bottom,baseY:-Infinity}

   const tile=get(x,z)
   if(this.omitFeature?.(f))continue
   if(type<16){
    this.buildings.push(f);tile.buildings.push(f)
    if(type!==5||bot>=1)index(this.walls,f,2.4)
   }else{
    this.ways.push(f);tile.ways.push(f)
    if(flags&2)continue
    if(type<=20||type===21)index(this.lines,f,min(34,h/2+.4))
    if(f.flags&1&&type<=20)index(this.bridges,f,h/2+.4)
   }
  }
  for(let i=0;i<np;i++,k+=9){
   const p={type:bytes[k],x:data.getInt32(k+1,true)/8,z:data.getInt32(k+5,true)/8}
   this.points.push(p);get(p.x,p.z).points.push(p)
  }
  const [names,dest]=JSON.parse(new TextDecoder().decode(bytes.subarray(k)))
  if(this.names){
   this.names.push(...names.slice(1))
   for(const [name,point] of Object.entries(dest))if(!Object.hasOwn(this.dest,name))this.dest[name]=point
  }else{
   this.dest=dest;this.names=names
  }
  for(const [list,first] of [[this.buildings,buildings],[this.ways,ways]]){
   for(let i=first;i<list.length;i++){
    const f=list[i]
    f.name=names[f.name]
    this.amendFeature?.(f)
   }
  }
 }
 tile(x,z){return this.blocks.get(tileKey(x,z))??{id:tileKey(x,z),x:floor(x/256)*256,z:floor(z/256)*256,buildings:empty,ways:empty,points:empty}}
 cover(x,z){
  const {x:X,z:Z,width:W,height:H}=this.grid
  const a=round((x-X)/8),b=round((z-Z)/8)
  return a<0||b<0||a>=W||b>=H?0:this.classes[b*W+a]
 }
 water(){return 0}
 sample(i){
  const v=this.dem[i]
  if(!this.classes[i])return -.86-v*.1
  return this.uplands?(v<=30?v*.5:15+(v-30)*4.25):v/1.5
 }
 land(x,z){return this.raw(x,z)}
 raw(x,z){
  const {x:X,z:Z,width:W,height:H}=this.grid
  const u=(x-X)/8,v=(z-Z)/8,i=floor(u),j=floor(v)
  if(i<0||i>=W-1||j<0||j>=H-1)return -16
  const k=i+j*W,a=u-i,b=v-j
  return a+b<=1?this.sample(k)*(1-a-b)+this.sample(k+1)*a+this.sample(k+W)*b:
   this.sample(k+W+1)*(a+b-1)+this.sample(k+1)*(1-b)+this.sample(k+W)*(1-a)
 }
 base(f){
  if(f.baseY===-Infinity){
   let y=this.land(f.x,f.z)
   const pts=f.pts
   for(let i=0;i<pts.length;i+=2)y=max(y,this.land(pts[i],pts[i+1])-.45)
   f.baseY=max(.6,y)
  }
  return f.baseY
 }
 roadY(f,x,z){
  if(f.civicY)return f.civicY(x,z)
  const y=this.land(x,z)
  if(f.flags&32)return max(this.water(x,z)+1.78,y+.065)
  if(!(f.flags&1))return max(this.water(x,z)+.75,y+.065)
  // Approach from the bank elevation, with room underneath for a boat.
  const a=f.pts,n=a.length
  const start=Math.hypot(x-a[0],z-a[1]),end=Math.hypot(x-a[n-2],z-a[n-1])
  const ay=max(this.water(a[0],a[1])+2,this.land(a[0],a[1])),by=max(this.water(a[n-2],a[n-1])+2,this.land(a[n-2],a[n-1]))
  const lift=min(1,min(start,end)/54)
  return max(y,(ay*end+by*start)/max(.01,start+end)+min(12,max(1,f.bot)*3.65)*lift)+.065
 }
 road(x,z,radius=20,paths=false){
  const out={}
  let best=radius*radius
  for(let i=floor((x-radius)/64);i<=floor((x+radius)/64);i++)
  for(let j=floor((z-radius)/64);j<=floor((z+radius)/64);j++){
   const list=this.lines.get(key(i,j));if(!list)continue
   for(const f of list){
    if(f.type>(paths?20:19)||x<f.left-radius||x>f.right+radius||z<f.top-radius||z>f.bottom+radius)continue
    if(closest(f,x,z,best,false,out))best=out.d2
   }
  }
  if(!out.f)return null
  const {f,i}=out,a=f.pts
  out.d=sqrt(best);out.yaw=Math.atan2(a[i]-a[i-2],a[i-1]-a[i+1])
  out.y=this.roadY(f,out.x,out.z)
  return out
 }
 surface(x,z,upTo=Infinity){
  const court=this.courts?.at(x,z,0,upTo)
  if(court)return court.y
  let y=this.land(x,z)
  return this.roadSurface(x,z,upTo,y)
 }
 roadSurface(x,z,upTo,y){
  const height=this.roadHeight(x,z,upTo,y)
  return this.destruction?.asphalt?.elevation(x,z,height)??height
 }
 roadHeight(x,z,upTo,y){
  const list=this.lines.get(binKey(x,z))
  if(list)for(const f of list){
   const w=f.h*.5+.12
   if(x<f.left-w||x>f.right+w||z<f.top-w||z>f.bottom+w)continue
   if(!closest(f,x,z,w*w))continue
   const top=this.roadY(f,x,z)
   if(top<=upTo||y>=0&&top-y<.2)y=max(y,top)
  }
  return y
 }
 // Supplemental physical pieces (pillars and storefront infill) occupy
 // the same spatial bins as original footprints without inflating map counts.
 obstacle(pts,y,h,bot=0){
  // Group the many small railing and kerb rings into 32 KiB pages.
  // Bounds use the input precision, even at the edge of a movement bin.
  let page=this.wallPage
  const n=pts.length
  if(!page||page.end+n>page.data.length){
   page=this.wallPage={data:new Float32Array(max(8192,n)),end:0}
  }
  const ring=page.data.subarray(page.end,page.end+n)
  page.end+=n
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(let i=0;i<n;i+=2){
   const x=pts[i],z=pts[i+1]
   left=min(left,x);right=max(right,x);top=min(top,z);bottom=max(bottom,z)
   ring[i]=x;ring[i+1]=z
  }
  const f={pts:ring,left,right,top,bottom,baseY:y,bot,h}
  index(this.walls,f,2.65)
  return f
 }
 inside(x,z){
  const list=wallsAt(this,binKey(x,z))
  const structures=this.destruction?.structures
  // Outdoor placement needs a reachable floor. A broken window or roof
  // changes the solid hull without giving a pedestrian a way out.
  if(list)for(const f of list)if(!f.platform&&f.bot<2&&contains(f,x,z)&&
    (!structures?.hides(f)||structures.encloses(f)))return f
  return this.destruction?.solids.inside(x,z)??null
 }
 ground(x,z,upTo=Infinity){
  let y=this.surface(x,z,upTo)
  const list=wallsAt(this,binKey(x,z))
  if(list)for(const f of list)if(contains(f,x,z)&&!this.destruction?.structures.hides(f)){
    const roof=f.roofY?.(x,z)??this.roofProfile?.(f)?.height(x,z)??this.base(f)+f.h
    if(roof<=upTo)y=max(roof,y)
  }
  return this.destruction?.solids.ground(x,z,upTo,y)??y
 }
 soffit(x,z,y){
  const walls=wallsAt(this,binKey(x,z))
  let limit=Infinity
  if(walls)for(const f of walls){
    if(!(f.bot>0)&&!f.voidDeck)continue
    if(x<f.left||x>f.right||z<f.top||z>f.bottom)continue
    if(this.destruction?.structures.hides(f))continue
    const ceiling=f.voidDeck?.ceiling??this.base(f)+f.bot
    if(ceiling>=y+1.51&&ceiling<limit&&contains(f,x,z))limit=ceiling
  }
  if(this.destruction)limit=this.destruction.solids.soffit(x,z,y,limit)
  if(limit!==Infinity)return limit
 }
 treesNear(x,z,radius){
  return this.streetTrees?.some(t=>(x-t.x)**2+(z-t.z)**2<(t.radius+radius)**2&&!t.disabled)
 }
 push(pos,y,r,h,step){
  let hit=this.bankWalk?.push(pos,y,r,h,step)??false
  const trunks=this.trunks?.(pos.x,pos.z,r)??this.streetTrees
  if(trunks)for(const tree of trunks){
   const dx=pos.x-tree.x,dz=pos.z-tree.z,limit=r+tree.radius
   if(abs(dx)>=limit||abs(dz)>=limit||y+h<tree.y||y+step>tree.y+tree.height||tree.disabled)continue
   const d=sqrt(dx*dx+dz*dz)
   if(d<limit){
    pos.x=tree.x+(d?dx/d:1)*(limit+.001);pos.z=tree.z+(d?dz/d:0)*(limit+.001)
    hit=true
   }
  }
  const list=wallsAt(this,binKey(pos.x,pos.z))
  const edge={}
  if(list)for(const f of list){
   const {x,z}=pos
   if(x<f.left-r||x>f.right+r||z<f.top-r||z>f.bottom+r)continue
   if(this.destruction?.structures.hides(f))continue
   const base=this.base(f)
   const top=f.roofY?.(x,z)??this.roofProfile?.(f,base+f.h-y-step)?.height(x,z)??base+f.h
   if(top<=y+step||f.bot>0&&base+f.bot>=y+h)continue
   if(f.voidDeck&&y+h<=f.voidDeck.ceiling){
    if(f.voidDeck.push(pos,r))hit=true
    continue
   }
   if(pushPrism(f,pos,r,edge))hit=true
  }
  return this.destruction?.solids.push(pos,y,r,h,step)||hit
 }
 // Ray / polygon prism intersections. Test floor and roof caps separately
 // from vertical walls, including almost-parallel shots along façades.
 trace(o,d,len){
  const dd=d.x*d.x+d.z*d.z
  const trunks=dd>1e-8&&(this.trunks?.(o.x,o.z,0,o.x+d.x*len,o.z+d.z*len)??this.streetTrees)
  if(trunks)for(const tree of trunks){
   const x=o.x-tree.x,z=o.z-tree.z,s=x*d.x+z*d.z
   if(s>=0||-s>dd*len+tree.radius||tree.noLens||tree.disabled)continue
   const disc=s*s-dd*(x*x+z*z-tree.radius*tree.radius)
   if(disc<0)continue
   const t=(-s-sqrt(disc))/dd,y=o.y+t*d.y
   if(t>.001&&t<len&&y>=tree.y&&y<=tree.y+tree.height)len=t
  }
  len=traceGrid(this.walls,64,key,o,d,len,traceWalls,this,this.additionalWalls?wallsAt:undefined)
  return this.destruction?.solids.trace(o,d,len)??len
 }
}

// Test only footprints that overlap this stretch of the shot. A long
// descending ray may meet the same building again in the next bin.
function traceWalls(list,o,d,len,entry,exit,data){
 const x=o.x+entry*d.x,z=o.z+entry*d.z,u=o.x+exit*d.x,v=o.z+exit*d.z
 const left=min(x,u)-1e-6,right=max(x,u)+1e-6,near=min(z,v)-1e-6,far=max(z,v)+1e-6
 const minY=min(o.y,o.y+d.y*len),maxY=max(o.y,o.y+d.y*len)
 for(const f of list){
  if(f.noLens||f.left>right||f.right<left||f.top>far||f.bottom<near)continue
  if(data.destruction?.structures.hides(f))continue
  const base=data.base(f),deck=f.voidDeck
  if(deck&&minY<=deck.ceiling)len=deck.trace(o,d,len)
  const bottom=deck?deck.ceiling:f.bot>0?base+f.bot:-10,roof=base+f.h
  const profile=data.roofProfile?.(f,roof-maxY,minY-roof)
  const top=profile?.peak??roof
  if(bottom>maxY||top<minY)continue
  len=tracePrism(f,o,d,len,bottom,top,profile)
 }
 return len
}

export function pushPrism(f,pos,r,edge){
 const {x,z}=pos
 if(x<f.left-r||x>f.right+r||z<f.top-r||z>f.bottom+r)return false
 const inside=contains(f,x,z)
 if(!closest(f,x,z,inside?Infinity:r*r,true,edge))return false
 if(edge.d2<1e-10)return true
 const factor=(inside?-1:1)*(r+.0001)/sqrt(edge.d2)
 pos.x=edge.x+(x-edge.x)*factor
 pos.z=edge.z+(z-edge.z)*factor
 return true
}

export function tracePrism(f,o,d,len,bottom,roof,profile){
 if(profile)len=profile.trace(o,d,len)
 if(d.y>0||d.y<0&&!profile){
  const time=((d.y<0?roof:bottom)-o.y)/d.y
  if(time>0&&time<len&&contains(f,o.x+time*d.x,o.z+time*d.z))len=time
 }
 len=traceEdges(f.pts,o,d,bottom,roof,len,profile)
 if(f.innerRings)for(const hole of f.innerRings)len=traceEdges(hole.pts,o,d,bottom,roof,len,profile)
 return len
}
