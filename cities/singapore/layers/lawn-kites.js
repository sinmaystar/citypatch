import {P} from '../places/barrage/barrage-plan.js'
import {anchors,lawnHeight,mountKites} from '../places/barrage/barrage-kites.js'

export function layer(scene){
  return {
    frame:P,height:lawnHeight,anchors:scene.barrage?anchors:[],
    mount:stage=>scene.barrage?mountKites(scene,stage):()=>{}
  }
}
