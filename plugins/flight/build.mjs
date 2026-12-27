import {deckSlabs,parkedBoxes} from './volumes.js'
import {readFileSync} from 'node:fs'

export function layoutVolumes({config:{base,home}}){
 return [...deckSlabs(base),...home.flatMap(plane=>parkedBoxes(plane,base.yaw))]
}

export function check({map,survey,config,layers}){
 if(layers?.has('flight-deck')&&!config.base.slabs)throw Error('A flight deck needs /config/base/slabs')
 if(config.base.slabs&&!layers?.has('flight-deck'))throw Error('A raised airfield requires a flight-deck scenery layer')
 for(const slab of config.base.slabs??[]){
   if(slab.bottom>=config.base.y)throw Error('Expected the bottom of each slab below /config/base/y')
 }
 const bounds=survey?.bounds??map.bounds
 const names=new Set()
 for(const {x,z,name} of [config.base,...config.home]){
   if(bounds&&(x<=bounds.west||x>=bounds.east||z<=bounds.north||z>=bounds.south)){
     throw Error(name+' is outside the map')
   }
 }
 for(const {name} of config.home){
   if(names.has(name))throw Error('Repeated aircraft name '+name)
   names.add(name)
 }
 if(config.dispatch&&!config.home.some(aircraft=>aircraft.model==='vtol')){
   throw Error('Dispatch needs a VTOL aircraft in config.home')
 }
}

export function assets({asset,config}){
 const source=path=>readFileSync(new URL(path,import.meta.url))
 return {
   ...(config.dispatch?{dispatch:asset('flight-dispatch.webp',source('../../design/dispatch/plane.webp'),'image/webp')}:{}),
   turbine:asset('flight-turbine.mp3',source('../../art/sounds/turbine.mp3'),'audio/mpeg'),
   bolt:asset('flight-bolt.mp3',source('../../art/sounds/bolt.mp3'),'audio/mpeg')
 }
}
