import {cycles} from './motion.js'
import {readFileSync} from 'node:fs'

export const collider=({kind})=>cycles[kind]
export const vehicleKinds=['bike','moto']

export function check({map}){
  if(!map.vehicles.some(v=>vehicleKinds.includes(v.kind))){
    throw Error('Add a bike or moto placement to this declaration’s vehicles array')
  }
}

export function assets({config,asset}){
  if(!config.dispatch)return
  return Object.fromEntries(vehicleKinds.map(kind=>{
    const name=kind+'.webp'
    const picture=new URL('../../design/dispatch/'+name,import.meta.url)
    return [kind,asset(name,readFileSync(picture),'image/webp')]
  }))
}
