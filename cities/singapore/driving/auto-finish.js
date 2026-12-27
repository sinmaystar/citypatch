import {bindScenery} from '../../../src/models/stage-material.js'
import {garageGlints} from './garage-glints.js'
import {blockFragment,blockUniforms} from '../places/buildings/glass.js'
import {weatherUniforms} from '../render/weather.js'

export function lighting(sg){
  return Object.freeze({
    fragment:blockFragment+garageGlints,
    bind:shader=>bindScenery(shader,program=>blockUniforms(program,sg))
  })
}

export function roadWeather(sg){
  const {sgNight,sgWet}=weatherUniforms(sg)
  const scalar=uniform=>Object.freeze({get value(){return uniform.value}})
  return Object.freeze({sgNight:scalar(sgNight),sgWet:scalar(sgWet)})
}
