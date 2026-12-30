import {closest,key} from '../../../src/engine/survey/data.js'
import {overpass} from '../xiaozhai/islands.js'
import {approaches,walkways} from './crossings.js'

const {abs,floor,hypot,max}=Math

function opposite(data,q,x,z){
  const {ux,uz,half,f}=q
  let best=Infinity,other
  // Only extend across a median to a matching, parallel carriageway.
  // Paint the two asphalt surfaces separately, leaving the island clear.
  for(const extra of [4,10,17]){
    const u=x+uz*(half+extra),v=z-ux*(half+extra)
    const lines=data.lines.get(key(floor(u/64),floor(v/64)))
    if(!lines)continue
    for(const g of lines){
      if(g===f||!(g.flags&4)||g.flags&3||g.type>18||g.arc||g.gate)continue
      if(g.name&&f.name&&g.name!==f.name)continue
      const maxGap=half+g.h*.5+11.25
      const p=closest(g,x,z,maxGap**2)
      if(!p)continue
      const i=p.i,a=g.pts,dx=a[i]-a[i-2],dz=a[i+1]-a[i-1]
      const len=hypot(dx,dz)
      if(dx*ux+dz*uz>-.965*len)continue
      const d=uz*(p.x-x)-ux*(p.z-z)
      if(d<half*.72||d>=best||abs(ux*(p.x-x)+uz*(p.z-z))>2.1)continue
      if(abs(data.roadY(f,x,z)-data.roadY(g,p.x,p.z))>1)continue
      other={g,d}
      best=d
    }
  }
  return other
}

function crossing(data,q){
  const {stop,span,x,z,ux,uz,half,f}=q
  if(stop&&span<stop+.4)return
  const centre=stop?1.75-stop:.12
  const depth=stop?1.44:1.55
  const a=x+ux*centre,b=z+uz*centre
  const surfaces=[{from:-half,to:half,f}]
  if(f.flags&4){
    const road=opposite(data,q,a,b)
    if(road){
      const {d,g}=road
      surfaces.push({from:-d-g.h*.5,to:Math.min(-half-.04,-d+g.h*.5),f:g})
    }
  }
  return {x:a,z:b,ux,uz,depth,surfaces,left:surfaces.at(-1).from,right:half}
}

export function crossingPlan(data){
  const tiles=new Map()
  function get(tile){
    if(tiles.has(tile.id))return tiles.get(tile.id)
    const lights=approaches(data,tile),stripes=walkways(data,tile,lights)
    const crossings=[]
    for(const q of [...lights,...stripes]){
      if(overpass(q.x,q.z))q.overpass=true
      else q.crossing=crossing(data,q)
      if(q.crossing)crossings.push(q.crossing)
    }
    const section={lights,stripes,crossings}
    if(tiles.size>=512)tiles.delete(tiles.keys().next().value)
    tiles.set(tile.id,section)
    return section
  }
  function at(x,z,pad=.52,reach=3.15){
    const radius=52+max(pad,reach)
    const ix=floor((x+radius)/256),iz=floor((z+radius)/256)
    for(let j=floor((z-radius)/256);j<=iz;j++)for(let i=floor((x-radius)/256);i<=ix;i++){
      const plan=tiles.get(key(i,j))??get(data.tile(i*256,j*256))
      for(const q of plan.crossings){
        const dx=x-q.x,dz=z-q.z,s=dx*q.ux+dz*q.uz
        if(abs(s)>q.depth+pad)continue
        const r=dz*q.ux-dx*q.uz
        if(r>q.left-reach&&r<q.right+reach)return q
      }
    }
    return null
  }
  return {at,get}
}
