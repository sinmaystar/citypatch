import {weather as daylight} from '../../../src/models/atmosphere/weather.js'
import {solar,skyMotion} from './solar.js'
export {atmosphereFields,skyCurve,weatherUniforms} from '../../../src/models/atmosphere/weather.js'

export const startHour=16.16
export function weather(scene,hemi,sun,sg){
 const state=daylight(scene,hemi,sun,{solar,skyMotion,startHour,twilightEnd:19.49,active:!!sg})
 if(sg)sg.weather=state
 return state
}
