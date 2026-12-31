import {index} from '../../../src/engine/survey/data.js'
import names from './labels.json' with {type:'json'}

// Least-squares circle through the OSM carriageway vertices. The platform
// is about 1.4 m to the northeast. Keep its own footprint and orientation.
export const circle={x:-61.494,z:-.272,r:54.778,inner:45.88,outer:63.676}
export const range=(x,z)=>Math.hypot(x-circle.x,z-circle.z)

// East, south, west and north. Offsets in the local cross section include
// the service lanes at the last almost-straight pair of survey nodes.
export const mouths=[
  {left:14.3,right:10.6,middle:-2.35,end:93.4},
  {left:16.7,right:18.25,middle:1.6,end:90.3},
  {left:24.2,right:7.3,middle:-8.65,end:96.7},
  {left:10.5,right:13.9,middle:1.68,end:95}
]
export const tangent=2*Math.PI/11
export const start=circle.outer*Math.cos(tangent)
// The approach slab covers the surveyed ribbons (up to 76 mm).
// Keep a depth margin below the paint and the drop kerb.
export const turnout=.086
const spread=circle.outer*Math.sin(tangent)

// Meet the circular kerb tangentially, then straighten into the avenue.
export function edge(outlet,d,side){
  const {end,left,right}=outlet
  const width=side<0?left:right
  if(d>=end)return side*width
  const bend=(end-start)/(Math.tan(tangent)*(spread-width))
  let offset=width+(spread-width)*((end-d)/(end-start))**bend
  // The southern street flares farther out. Ease both kerbs back
  // before the hotel stair at 87 m, keeping the two end tangents.
  if(outlet===mouths[1]&&d<87){
    const t=(d-start)/(87-start)
    offset+=3.9*(4*t*(1-t))**2
  }
  return side*offset
}

function beyondEdge(x,z,pad){
  const u=x-circle.x,v=z-circle.z
  if(Math.abs(u)>98+pad||Math.abs(v)>98+pad)return Infinity
  const d=Math.max(Math.abs(u),Math.abs(v))
  if(d<start)return Infinity
  const i=d===u?0:d===v?1:d===-u?2:3
  const outlet=mouths[i]
  if(d>outlet.end+pad)return Infinity
  const l=i===0?v:i===1?-u:i===2?-v:u
  return Math.max(edge(outlet,d,-1)-l,l-edge(outlet,d,1))
}

export const apron=(x,z,pad=0)=>beyondEdge(x,z,pad)<=pad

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
  const r=range(x,z)
  if(r>circle.outer){
    const off=beyondEdge(x,z,0)
    if(off<=0)return y+turnout
    if(off<=.294)return y+.18-.033*(off/.294)
    if(r<circle.outer+.32)return y+.22
    return y
  }
  if(r>=circle.inner)return y+.082
  if(r>circle.inner-.39)return y+.218
  return y+.158
}
