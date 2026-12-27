import {streetFleet} from '../../tools/build/fleet.mjs'
import {carSpec} from '../../src/models/vehicles/fleet/cars.js'
import {placement,showroom} from './fleet.js'

export const collider=placement
export const vehicleKinds=['car']

export function assets({map,config,asset}){
  const cars=showroom(map.vehicles,config).map(spec=>({kind:'car',fleet:spec.id}))
  return {fleet:asset('fleet.gz',streetFleet(cars),'application/gzip')}
}

export function check({map,config,vehiclePath}){
  const cars=map.vehicles.filter(v=>v.kind==='car')
  if(!cars.length)throw Error('Driving needs a car placement in this declaration’s vehicles array')
  for(const [i,row] of map.vehicles.entries()){
    if(row.kind!=='car')continue
    try{placement(row)}
    catch(error){throw Error((vehiclePath?.(row.id)??'/vehicles/'+(row.id??i))+'/fleet — '+error.message,{cause:error})}
  }
  if(Array.isArray(config.fleet))for(const id of config.fleet)carSpec(id)
}
