import {lighting} from '../parking/glazing.js'
import {roadConditions} from '../../../src/engine/destruction/traffic.js'
import {key} from '../../../src/engine/survey/data.js'
import {junctions,laneCount,signalPhase,usableLanes} from '../transit/signals.js'
import {demand} from '../transit/demand.js'
import {eastTurn} from '../transit/east-apron.js'
import {marketLane} from '../transit/market.js'

const empty=Object.freeze([])

export function layer(map){
  const {data}=map
  const observations=new WeakMap(),sources=new WeakMap()
  const roads=roadConditions(data,way=>sources.get(way))
  function observe(f){
    if(observations.has(f))return observations.get(f)
    const view=Object.freeze({
      points:Object.freeze(eastTurn(f)??[...f.pts]),name:f.name,type:f.type,width:f.h,
      lanes:laneCount(f),usable:usableLanes(data,f),oneWay:!!(f.flags&4),bridge:!!(f.flags&1),ring:!!f.arc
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
    if(!cells.has(ways))cells.set(ways,Object.freeze(ways.filter(f=>street(f)&&!marketLane(f)).map(observe)))
    return cells.get(ways)
  }
  return Object.freeze({
    cell,
    lighting:()=>lighting(map),
    demand:()=>map.weather&&demand(map.weather.hour),
    way(id){const f=data.ways[id];if(street(f))return observe(f)},
    roadY:roads.roadY,
    get laneBlocked(){return roads.laneBlocked},
    laneHazards:roads.laneHazards,
    get roadRevision(){return data.destruction?.asphalt.revision??0},
    obstructed(x,z,h){
      const wall=data.inside(x,z)
      if(!wall)return false
      const floor=data.land(x,z),base=data.base(wall)
      return base<floor+h&&base+wall.h>floor+.13
    },
    signal:data.junctions.signal,signalPhase,junction:junctions(data)
  })
}
