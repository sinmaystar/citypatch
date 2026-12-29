import {quayWater} from '../quay.js'
import {contains} from './data.js'
import {kerbHeight} from './kerbs.js'

// Replace only the named footprint that contains the authored anchor. A
// similarly named building in another ward must keep both mesh and collision.
export function replaceFootprints(data,sites,reserved){
  const originals=new Set()
  for(const site of sites){
    if(!site.replaces)continue
    const ring=data.buildings.filter(f=>f.name===site.replaces&&contains(f,site.x,site.z))
    if(ring.length!==1||originals.has(ring[0]))throw Error('Expected one original footprint under '+site.id)
    if(reserved?.(ring[0]))throw Error('A custom model already replaces '+site.replaces+' under '+site.id)
    originals.add(ring[0])
  }
  if(!originals.size)return
  for(const tile of data.blocks.values()){
    if(tile.buildings.some(b=>originals.has(b)))tile.buildings=tile.buildings.filter(b=>!originals.has(b))
  }
  for(const [id,walls] of data.walls){
    if(walls.some(b=>originals.has(b)))data.walls.set(id,walls.filter(b=>!originals.has(b)))
  }
}

export function surveySurface(plan,data){
  const {wave}=quayWater({...plan,bounds:data.bounds})
  const kerb=(x,z,maxY,y)=>data.destruction?.asphalt?.depression(x,z)?y:kerbHeight(data,x,z,maxY,y)
  const surface=(x,z,maxY=Infinity)=>kerb(x,z,maxY,data.surface(x,z,maxY))
  return {
    data,bounds:data.bounds,
    land:(x,z)=>data.land(x,z),water:(x,z)=>data.water(x,z),
    ground:(x,z,maxY=Infinity)=>kerb(x,z,maxY,data.ground(x,z,maxY)),surface,wave,
    seaFloor:(x,z)=>Math.min(-.3,data.land(x,z)),
    navigable(x,z,top,kind){return kind==='pedestrian'||top>data.water(x,z)+.08},
    push:(...args)=>data.push(...args),
    trace:(...args)=>data.trace(...args),
    occluded(x,y,z){
      const raw=data.land(x,z),land=data.destruction?.asphalt?.elevation(x,z,raw)??raw
      return y<Math.max(data.water(x,z)-.08,land)
    },
    street(x,z){
      const road=data.road(x,z,20,true)
      return road?.f.name&&road.d<road.f.h/2+6?road.f.name:null
    }
  }
}
