import {streetFleet} from '../../tools/build/fleet.mjs'
import {cars} from './vehicles.js'
import {platform} from './platform.js'
import {busRoute} from './lanes.js'

export function assets({asset}){
  const bytes=streetFleet(cars.map(({id})=>({kind:'car',fleet:id})))
  return {fleet:asset('urban-fleet.gz',bytes,'application/gzip')}
}

export function check({config,sites}){
  const used=new Set(),names=new Set()
  for(const line of config.lines){
    if(names.has(line.id))throw Error('Duplicate route ID '+line.id)
    names.add(line.id)
    for(const id of line.stops){
      if(used.has(id)||!sites.some(s=>s.id===id))throw Error('Duplicate or unknown platform '+id)
      used.add(id)
    }
  }
  if(used.size!==sites.length)throw Error('Every platform needs a service')
}

export const layoutVolumes=({sites})=>sites.flatMap(platform)

export function checkLayout({space,config,sites}){
  const data=space.map.data
  const map={
    signal:()=>false,
    way(index){
      const f=data.ways[index]
      if(!f||f.type>18||f.flags&2||f.h<3.1)return
      return {points:f.pts,width:f.h,oneWay:!!(f.flags&4),lanes:Math.max(1,Math.round(f.h/3.6))}
    }
  }
  for(const line of config.lines)busRoute(map,line,sites)
}
