import {key} from '../../../src/engine/survey/data.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {entrances,reserved,freeOfWalls,clearOfRoads,sections} from '../streets/verge.js'

const {min,max,abs,floor,ceil,hypot}=Math
const radius={scholar:.021,plane:.021,ginkgo:.015,willow:.024,pine:.017,poplar:.013}
const mature={scholar:10.6,plane:13.35,ginkgo:10.8,willow:9.82,pine:13.65,poplar:16.2}
const keyAt=(x,z)=>key(floor(x/256),floor(z/256))
const growth=(kind,u)=>mature[kind]*(.68+u*.51)

function avenue(x,z,f){
  let name=0
  if(f.name)for(let i=0;i<f.name.length;i++)name=(Math.imul(name,31)+f.name.charCodeAt(i))|0
  const n=spotSeed(name||floor(x/372),name||floor(z/372))%10
  if(x> -2070&&x<2185&&z> -1870&&z<912)return n<6?'scholar':'plane'
  if(z>3240&&x< -2200||z< -7500)return n<4?'ginkgo':n<7?'plane':'poplar'
  return n<4?'plane':n<7?'scholar':n<9?'ginkgo':'poplar'
}

function roadRows(data,tile,plant,inside){
  sections(data,tile,11,(f,x,z,u,v,length,offset)=>{
    if(f.type===16||f.type===20||f.h<4.1)return
    const kind=avenue(x,z,f)
    const step=kind==='poplar'?7.2:f.type<=17?9.74:11.8
    const phase=2.8+(spotSeed(f.pts[0]*8,f.pts[1]*8)%327)/100
    const limit=f.h*.5+(f.type<=17?1.73:1.32)
    const start=ceil((offset-phase)/step)
    for(let i=start,t=i*step+phase-offset;t<length;i++,t+=step){
      for(const side of [-1,1]){
        const a=x+u*t-v*limit*side,b=z+v*t+u*limit*side
        if(!inside(a,b))continue
        // Beside the tower, the two one-way ways share a low divider.
        // Only the outer kerbs carry small trees in the shopping blocks.
        const shops=data.avenue?.besideShops(f,a,b)
        if(shops&&side<0)continue
        const seed=spotSeed(a*8,b*8)
        if(seed%100<(f.type===19?77:f.type===18?24:9))continue
        const size=growth(kind,((seed>>8)&255)/255)*(f.type===19?.74:1)
        plant(a,b,kind,shops?size*.49:size,5.57,'avenue')
      }
    }
  })
}

function grove(data,tile,plant,inside){
  const central=tile.x+128,south=tile.z+128
  const high=data.grade(central,south)
  const cover=data.cover(central,south)
  const region=data.region
  const dense=cover===1&&region&&[1,2].includes(region.biome(central,south))
  const n=cover===3||high>725||dense?31:cover===1?24:19
  const step=256/n
  const scatter=random(spotSeed(tile.x+993,tile.z+724))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=tile.x+step*(i+.08+scatter()*.84),z=tile.z+step*(j+.08+scatter()*.84)
    const test=scatter(),k=scatter(),s=scatter()
    const district=data.zone(x,z),code=data.cover(x,z)
    if(code===5||code===6||district===11||district===13)continue
    const edge=data.shore.signed(x,z)
    const y=data.grade(x,z)
    const mountains=y>780&&z>14000||y>743&&x>21700
    const quiet=code===1&&district===0
    const belt=quiet||mountains?region?.biome(x,z)??0:0
    const coppice=belt===1||belt===2
    const wood=code===3||district===7||mountains||coppice
    const field=belt>=4&&belt<=10||district===9
    const scarcity=belt===15?.124:belt>=11?.018:field?.023:belt===3?.52:.155
    const old=x> -2040&&x<2060&&z> -1840&&z<875
    const bank=edge<12.5
    const density=mountains&&belt===15?.116:mountains&&y>2830?.54:wood?.984:bank?.69:district===5?.465:district===6?.297:
      district===4?.225:district===9?.026:district===1?.182:quiet?scarcity:old?.048:code===2?.089:.043
    if(test>density)continue
    const kind=mountains?k<min(.86,.24+(y-780)*.00038)?'pine':k<.87?'scholar':'poplar':
      bank?k<.7?'willow':k<.85?'poplar':'plane':district===8?'scholar':
      wood?k<.39?'pine':k<.74?'scholar':k<.9?'poplar':'plane':
      k<.36?'scholar':k<.63?'plane':k<.85?'ginkgo':k<.92?'pine':'poplar'
    const h=growth(kind,s)*(mountains?1.35:wood?1.14:district===8?.54:1)
    plant(x,z,kind,h,wood?4.18:5.37,bank?'riparian':'infill')
  }
  // Cluster the understorey in drifts, especially at the transition
  // between deep water and mown grass. It never blocks a footpath.
  for(let i=0;i<n*5;i++){
    const x=tile.x+scatter()*256,z=tile.z+scatter()*256
    const cover=data.cover(x,z),shore=data.shore.signed(x,z)
    if(cover===5||cover===6||cover===2&&shore>9||data.zone(x,z)===9)continue
    const belt=cover===1&&data.zone(x,z)===0?region?.biome(x,z)??0:0
    if(belt>=4&&shore>9)continue
    const kind=shore<4||scatter()<.69?'grass':'shrub'
    const scale=kind==='grass'?(shore<4?.68:.35):1.14
    const a=scatter()*Math.PI*2,u=Math.cos(a),v=Math.sin(a)
    const count=3+floor(scatter()*7)
    for(let j=0;j<count;j++){
      const d=(j-count*.5)*scale*.79
      const xx=x+u*d+.8*(scatter()-.5),zz=z+v*d+.8*(scatter()-.5)
      const h=scale*(.45+scatter())
      if(inside(xx,zz))plant(xx,zz,kind,h,0,'low')
    }
  }
}

function generate(data,tile,approach,authored){
  const items=[],cells=new Map(),spacing=new Map()
  const {x:left,z:top}=tile
  const inside=(x,z)=>x>=left&&z>=top&&x<left+256&&z<top+256
  function plant(x,z,kind,h,gap,origin,y,design){
    const soft=!radius[kind]
    if(origin!=='designed'){
      if(approach(x,z)||reserved(data,x,z))return
      if(data.shore.signed(x,z)<(soft?.22:1.36))return
      if(!freeOfWalls(data,x,z,soft?.31:origin==='survey'?1.15:2.32))return
      if(!clearOfRoads(data,x,z,soft?.46:.79))return
      if(!soft&&!clearOfRoads(data,x,z,h*.313,data.bridges))return
      // Preserve the forecourts and the first view between monuments.
      if(z>4513&&z<4585&&abs(x-1512.7+.728*(z-4570))<5.5)return
      if(z>2227&&z<2276&&abs(x+520.5+.797*(z-2240.6))<4)return
    }
    const gx=floor(x/8),gz=floor(z/8)
    if(gap)for(let b=gz-1;b<=gz+1;b++)for(let a=gx-1;a<=gx+1;a++){
      const near=spacing.get(key(a,b))
      if(near)for(const q of near)if((q.x-x)**2+(q.z-z)**2<gap*gap)return
    }
    y??=data.land(x,z)
    const r=(radius[kind]??0)*h
    const p={x,z,y,kind,h,seed:spotSeed(x*64,z*64),origin,radius:r,height:h*.59}
    if(design){
      p.width=design.width
      p.tint=design.tint
    }
    p.dx=(data.land(x+1,z)-data.land(x-1,z))*.5
    p.dz=(data.land(x,z+1)-data.land(x,z-1))*.5
    items.push(p)
    if(soft)return
    const k=key(gx,gz),id=(gx&31)+32*(gz&31)
    if(!spacing.has(k))spacing.set(k,[])
    const trunks=spacing.get(k)
    trunks.push(p)
    cells.set(id,trunks)
  }
  for(const p of authored)plant(p.x,p.z,p.kind,p.h,0,'designed',p.y,p)
  for(const p of tile.points)if(p.type===28){
    const nearWater=data.shore.signed(p.x,p.z)<10
    const kind=nearWater?'willow':spotSeed(p.x,p.z)%3?'scholar':'plane'
    plant(p.x,p.z,kind,growth(kind,random(spotSeed(p.x*8,p.z*8))()),2.8,'survey')
  }
  roadRows(data,tile,plant,inside)
  grove(data,tile,plant,inside)
  return {items,cells}
}

// The movement query can enter a new tile ahead of its scenery. Caching
// bounds the resident area, never the area where a trunk is solid.
export function groves(data,plan,approaches){
  const protectedSite=entrances(data,plan,approaches)
  const designed=new Map(),cache=new Map()
  for(const p of [...data.districts?.trees??[],...data.zhonglou?.trees??[],...data.modern?.trees??[]]){
    const id=keyAt(p.x,p.z)
    if(!designed.has(id))designed.set(id,[])
    designed.get(id).push(p)
  }
  function at(id,tile){
    let patch=cache.get(id)
    if(patch)cache.delete(id)
    else{
      patch=generate(data,tile,protectedSite,designed.get(id)??[])
      if(cache.size>=300)cache.delete(cache.keys().next().value)
    }
    cache.set(id,patch)
    return patch
  }
  function trunks(x,z,r,u=x,v=z){
    const hits=[]
    const pad=r+.59
    const l=floor((min(x,u)-pad)/8),t=floor((min(z,v)-pad)/8)
    const b=floor((max(z,v)+pad)/8),a=floor((max(x,u)+pad)/8)
    const dx=u-x,dz=v-z,len=hypot(dx,dz)
    for(let j=t>>5;j<=b>>5;j++)for(let i=l>>5;i<=a>>5;i++){
      if(len>96&&abs((i*256+128-x)*dz-(j*256+128-z)*dx)>len*(182+pad))continue
      const id=key(i,j)
      const {cells}=at(id,cache.has(id)?null:data.tile(i*256,j*256))
      for(let q=max(j*32,t);q<=min(j*32+31,b);q++)for(let p=max(i*32,l);p<=min(i*32+31,a);p++){
        const clump=cells.get((p&31)+32*(q&31))
        if(clump)hits.push(...clump)
      }
    }
    return hits
  }
  return {stand:tile=>at(tile.id,tile).items,cached:id=>cache.get(id)?.items,trunks,protectedSite}
}
