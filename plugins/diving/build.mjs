import {readFileSync} from 'node:fs'
import {clearColumn,waterEntry} from './arrival.js'

export function arrival({site,space}){
  const level=(x,z)=>space.map.water(x,z)
  const entry=waterEntry(site,level)
  for(const {x,z} of [site,entry]){
    const bottom=space.map.seaFloor?.(x,z)??space.land(x,z)-level(x,z)
    if(!clearColumn(bottom,space.ground(x,z,level(x,z)+6),level(x,z))){
      throw Error(site.id+' — expected clear open water over the recorder and dive entry')
    }
  }
  return entry
}

export function assets({asset}){
 const source=new URL('../../art/sounds/cavern.mp3',import.meta.url)
 return {cavern:asset('dive-cavern.mp3',readFileSync(source),'audio/mpeg')}
}
