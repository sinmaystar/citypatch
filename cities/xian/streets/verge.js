import {contains,closest,key,wallsAt} from '../../../src/engine/survey/data.js'
import {apron} from '../geo/roundabout.js'
import {runwayArea} from '../airport/layout.js'

const {min,max,abs,floor}=Math
const bin=(x,z)=>key(floor(x/64),floor(z/64))

export function entrances(data,map,approaches){
  const keep=new Map()
  function open(x,z,r){
    if(!Number.isFinite(x+z))return
    const area={x,z,r:r*r}
    for(let j=floor((z-r)/64);j<=floor((z+r)/64);j++){
      for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++){
        const k=key(i,j)
        if(!keep.has(k))keep.set(k,[])
        keep.get(k).push(area)
      }
    }
  }
  for(const p of [map.spawn,...map.stops,...map.vehicles??[],...map.piers??[],...approaches])open(p.x,p.z,6)
  for(const p of data.overhead?.arrivals??[])open(p.x,p.z,5.93)
  for(const [x,z,kind] of data.places)if(kind==='subway_entrance')open(x,z,4)
  if(data.kerbside)for(const list of data.kerbside.tiles.values()){
    for(const p of list)open(p.x,p.z,p.kind===2?4.86:2.23)
  }
  for(const {x,z,type} of data.points){
    if(type===24||type===27)open(x,z,3.75)
    if(type===25||type===26)open(x,z,1.73)
  }
  return function inUse(x,z){
    const areas=keep.get(bin(x,z))
    if(areas)for(const a of areas)if((x-a.x)**2+(z-a.z)**2<a.r)return true
    return !!(data.crossings?.at(x,z)||data.parking?.at(x,z,.656))
  }
}

export function reserved(data,x,z){
  if(data.overhead?.onPlaza(x,z,3.29)||runwayArea(x,z)||data.avenue?.between(x,z))return true
  if(x> -161&&x<35&&abs(z)<98&&((x+61.5)**2+z*z<71*71||apron(x,z,1.28)))return true
  if(x>=-336&&x<=-100&&z>=-90&&z<=-15)return true
  if(data.cien?.reserve(x,z))return true
  if(data.zhonglou?.reserve(x,z))return true
  if(data.southShops?.reserve(x,z))return true
  if(data.ramparts?.reserve(x,z))return true
  if(data.pedestrianHall?.(x,z)?.reserve(x,z))return true
  if(data.mall?.reserve(x,z))return true
  if(data.districts?.reserve(x,z))return true
  if(data.life?.reserve(x,z)||data.modern?.reserve(x,z))return true
  if(x>=-121&&x<=-2&&z>=827&&z<=1032)return true
  if(x>=-2044&&x<=-2020&&abs(z)<22)return true
  if(x>=-407&&x<=-362&&z>=-119&&z<=-31)return true
  if(z>4380&&z<4864&&abs(x-1512.7)<11)return true
  if(z>2170&&z<2340&&abs(x+520)<5)return true
  return false
}

export function freeOfWalls(data,x,z,r,floorY=-Infinity){
  const walls=wallsAt(data,bin(x,z))
  if(walls)for(const f of walls){
    if(f.baseY+f.h<floorY)continue
    if(x<f.left-r||x>f.right+r||z<f.top-r||z>f.bottom+r)continue
    if(contains(f,x,z)||closest(f,x,z,r*r,true))return false
  }
  return true
}

export function clearOfRoads(data,x,z,r,index=data.lines){
  for(let j=floor((z-r)/64);j<=floor((z+r)/64);j++)for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++){
    const lines=index.get(key(i,j))
    if(!lines)continue
    for(const f of lines){
      const pad=f.h*.5+r
      if(x<f.left-pad||x>f.right+pad||z<f.top-pad||z>f.bottom+pad)continue
      if(closest(f,x,z,pad*pad))return false
    }
  }
  return true
}

// Clip a row to one tile without changing its phase at a streaming seam.
export function sections(data,tile,pad,visit){
  const seen=new Set()
  const x0=tile.x-pad,x1=tile.x+256+pad,z0=tile.z-pad,z1=tile.z+256+pad
  for(let j=floor(z0/64);j<=floor(z1/64);j++)for(let i=floor(x0/64);i<=floor(x1/64);i++){
    const lines=data.lines.get(key(i,j))
    if(!lines)continue
    for(const f of lines){
      if(seen.has(f))continue
      seen.add(f)
      if(f.type>20||f.flags&3||f.arc||f.gate)continue
      const a=f.pts,w=f.h*.5
      let offset=0
      for(let k=2;k<a.length;k+=2){
        const x=a[k-2],z=a[k-1],dx=a[k]-x,dz=a[k+1]-z
        const length=Math.hypot(dx,dz)
        if(length<.001)continue
        if(max(x,a[k])>=x0-w&&min(x,a[k])<x1+w&&max(z,a[k+1])>=z0-w&&min(z,a[k+1])<z1+w){
          visit(f,x,z,dx/length,dz/length,length,offset)
        }
        offset+=length
      }
    }
  }
}
