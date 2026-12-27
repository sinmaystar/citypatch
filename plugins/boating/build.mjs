import {hull} from './motion.js'
import {readFileSync} from 'node:fs'

export const collider=()=>hull
export const vehicleKinds=['boat']

export function check({map}){
  if(!map.vehicles.some(v=>v.kind==='boat'))throw Error('Add a boat placement to this declaration’s vehicles array')
}

export function assets({config,asset}){
  if(!config.dispatch)return
  const image=readFileSync(new URL('./models/dispatch.webp',import.meta.url))
  return {image:asset('boat.webp',image,'image/webp')}
}
