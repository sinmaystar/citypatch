import {solarPosition,wrapHour} from '../../../src/models/atmosphere/solar.js'
import {blend} from '../geo/grade.js'

// Autumn equinox week, China Standard Time. The presets are local civil
// hours. Solar noon is later than 12:00 this far west of the zone meridian.
export function solar(hour,out){
  return solarPosition(hour,out,262,34.261,108.943,8)
}

export function skyMotion(minutes,mode){
  switch(mode){
    case 'clear':return [0,0,0]
    case 'cloud':return [.91,0,.045]
    case 'squall':return [1,1,1]
    case 'damp':return [.29,0,.93]
  }
  const h=wrapHour(minutes/60)
  const bank=(a,b,c,d)=>blend(0,1,(h-a)/(b-a))*blend(1,0,(h-c)/(d-c))
  const clouds=.52*bank(4.9,6.1,6.7,9.5)+.98*bank(10.7,12.9,13.75,15.64)+.36*bank(19.5,21,22.45,23.9)
  const rain=.86*bank(12.66,12.93,13.17,13.61)
  const wet=.9*bank(12.67,13.04,13.84,15.57)
  return [clouds,rain,wet]
}

export const season={solar,skyMotion,startHour:16.25,twilightEnd:19.25,active:true}
