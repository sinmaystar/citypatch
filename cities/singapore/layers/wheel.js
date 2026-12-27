import {FLYER,stationLocal,stationWorld,cabinPosition} from '../places/resort/orbit.js'
import {loadFlyerDetails} from '../places/resort/flyer-ride.js'

export function layer(scene,{onDispose}){
 return {
   rig:FLYER,stationLocal,stationWorld,cabinPosition,
   ...loadFlyerDetails(scene,onDispose)
 }
}
