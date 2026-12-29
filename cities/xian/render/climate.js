import {solarPosition,wrapHour} from '../../../src/models/atmosphere/solar.js'
import {blend} from '../geo/grade.js'
import {Vector3} from 'three'

// Autumn equinox week, China Standard Time. The presets are local civil
// hours. Solar noon is later than 12:00 this far west of the zone meridian.
export function solar(hour,out,day=262){
  return solarPosition(hour,out,day,34.261,108.943,8)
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

// A lighting study uses the 19th of each month. The four weather presets
// stay independent, so a pair of photographs can share time and cloud cover.
const months=Array.from({length:12},(_,i)=>i+1)
const ordinal=months.map(m=>1+(Date.UTC(2025,m-1,19)-Date.UTC(2025,0,1))/86400000)
const schedules=new Map()
function moments(month){
  if(!schedules.has(month)){
    const target=new Vector3()
    const at=hour=>solar(hour,target,ordinal[month-1])
    function solve(left,right,before){
      for(let i=0;i<16;i++){
        const hour=(left+right)*.5
        if(before(at(hour)))left=hour
        else right=hour
      }
      return Math.round(30*(left+right))/60
    }
    const noon=solve(11,14,p=>p.x>0)
    const morning=solve(4,noon,p=>p.y<.054)
    const sunset=solve(noon,22,p=>p.y>.038)
    const dusk=solve(noon,22,p=>p.y>-.074)
    const day=Math.round(60*(noon+(sunset-noon)*.616))/60
    schedules.set(month,{morning,noon,day,sunset,dusk})
  }
  return schedules.get(month)
}

export function calendar(){
  let month=9
  return {
    ...season,
    solar:(hour,out)=>solar(hour,out,ordinal[month-1]),
    select:value=>{if(months.includes(value))month=value},
    get month(){return month},
    read(state){
      const at=state.read()
      const twilight=at.hour>12&&at.altitude<0&&at.altitude> -6
      return {...at,months,month,twilight,moments:month===9?undefined:moments(month)}
    }
  }
}
