import {key} from '../../../src/engine/survey/data.js'
import {laneCount,signalPhase} from '../transit/signals.js'

const empty=Object.freeze([])
const vertex=(x,z)=>x+1048576*z

export function layer({data}){
  const signals=new Set()
  for(const p of data.points)if(p.type===25)signals.add(vertex(p.x,p.z))
  const observations=new WeakMap(),sources=new WeakMap()
  function observe(f){
    if(observations.has(f))return observations.get(f)
    const view=Object.freeze({
      points:Object.freeze([...f.pts]),name:f.name,type:f.type,width:f.h,
      lanes:laneCount(f),oneWay:!!(f.flags&4),bridge:!!(f.flags&1),ring:!!f.arc
    })
    observations.set(f,view)
    sources.set(view,f)
    return view
  }
  function street(f){return f&&f.type<=18&&!(f.flags&2)&&f.h>3}
  const cells=new WeakMap()
  function cell(i,j){
    const ways=data.lines.get(key(i,j))
    if(!ways)return empty
    if(!cells.has(ways))cells.set(ways,Object.freeze(ways.filter(street).map(observe)))
    return cells.get(ways)
  }
  return Object.freeze({
    cell,
    way(id){const f=data.ways[id];if(street(f))return observe(f)},
    roadY:(way,x,z)=>data.roadY(sources.get(way),x,z),
    obstructed(x,z,h){
      const wall=data.inside(x,z)
      if(!wall)return false
      const floor=data.land(x,z),base=data.base(wall)
      return base<floor+h&&base+wall.h>floor+.13
    },
    signal:(x,z)=>signals.has(vertex(x,z)),signalPhase
  })
}
