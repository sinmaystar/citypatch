import cranePoses from '../transit/marine-cranes.json' with {type:'json'}
import {ferryGuest} from '../people/people.js'
import {wharves} from '../transit/marine-yards.js'
import {marineModels} from '../transit/marine-model.js'

export function layer(scene){
  const cranes=cranePoses.map(([x,y,z,yaw,kind,scale,id])=>({x,y,z,yaw,kind,scale,id}))
  const yards=wharves(scene,cranes)
  return {
    models:stage=>marineModels(stage,yards,cranes),
    guest:ferryGuest,cast:pose=>scene.submitGuest(pose)
  }
}
