import {streetFleet} from '../../tools/build/fleet.mjs'
import {garage} from '../../src/models/vehicles/fleet/cars.js'

export function assets({asset}){
  const fleet=streetFleet(garage.map(({id})=>({kind:'car',fleet:id})))
  return {fleet:asset('fleet.gz',fleet,'application/gzip')}
}

export function check({config}){
  const {shuttle}=config
  if(shuttle&&shuttle.routes.length!==shuttle.bays.length)throw Error('shuttle/routes and shuttle/bays must have equal counts')
  if(shuttle&&!shuttle.bays.some(bay=>bay.boarding))throw Error('shuttle/bays must include a boarding bay')
}
