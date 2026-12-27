import * as T from 'three'
import {leafMaterials} from '../../../../src/models/plants/model.js'
import {weatherUniforms} from '../../render/weather.js'
export {plant} from '../../../../src/models/plants/model.js'

export const wind={value:0},observer={value:new T.Vector3(0,1e4,0)}
let shared
export function materials(sg) {
  return shared??=leafMaterials(weatherUniforms(sg),wind,observer,true)
}
