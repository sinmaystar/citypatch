import {fingerGrip} from '../../../src/models/mounts/grip.js'

export function driverOutfit(rider){
  return {...rider,apparel:{...rider.apparel,grip:fingerGrip}}
}
