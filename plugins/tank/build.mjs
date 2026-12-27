import {readFileSync} from 'node:fs'

import {hull} from './chassis.js'

export const collider=()=>hull
export const vehicleKinds=['tank']

export function check({map,config}){
  if(!config.dispatch&&!map.vehicles.some(v=>v.kind==='tank')){
    throw Error('Add a tank placement to this declaration’s vehicles array or enable config.dispatch')
  }
}

export function assets({config,asset}){
  if(config.dispatch)return {dispatch:asset('dispatch.webp',
    readFileSync(new URL('./art/dispatch.webp',import.meta.url)),'image/webp')}
}
