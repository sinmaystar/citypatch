import {index} from '../../../src/engine/survey/data.js'
import names from './labels.json' with {type:'json'}

// Least-squares circle through the OSM carriageway vertices. The platform
// is about 1.4 m to the northeast. Keep its own footprint and orientation.
export const circle={x:-61.494,z:-.272,r:54.778,inner:45.88,outer:63.676}
export const range=(x,z)=>Math.hypot(x-circle.x,z-circle.z)

export function roundabout(data){
  const ring=data.ways.filter(f=>f.name===names.roundabout&&range(f.x,f.z)<62)
  for(const f of ring){
    f.arc=true
    f.h=circle.outer-circle.inner
    f.noKerb=true
  }
  const arcs=new Set(ring)
  for(const [k,list] of data.lines){
    if(list.some(f=>arcs.has(f)))data.lines.set(k,list.filter(f=>!arcs.has(f)))
  }
  for(const f of ring)index(data.lines,f,f.h/2+.4)
}

export function plaza(x,z,y){
  if(x< -127||x>4||z< -66||z>66)return y
  const r=range(x,z)
  if(r>circle.outer)return y
  if(r>=circle.inner)return y+.082
  if(r>circle.inner-.39)return y+.218
  return y+.158
}
