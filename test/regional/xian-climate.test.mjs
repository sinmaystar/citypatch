import assert from 'node:assert/strict'
import {DirectionalLight,FogExp2,HemisphereLight,Scene,Vector3} from 'three'
import {calendar,season} from '../../cities/xian/render/climate.js'
import {weather} from '../../src/models/atmosphere/weather.js'

const scene=new Scene()
scene.fog=new FogExp2()
const light=new DirectionalLight()
const climate=weather(scene,new HemisphereLight(),light,season)
const pose=new Vector3(0,1.78,0)
function set(hour,mode='clear'){
  climate.set({hour,mode,rate:0})
  climate.update(0,pose)
  return climate.read()
}

const morning=set(6.86)
assert(morning.bearing>85&&morning.bearing<100)
assert(morning.altitude>0&&morning.altitude<9)
const noon=set(12.63)
assert(Math.abs(noon.bearing-180)<2)
assert(noon.altitude>56&&noon.altitude<59)
const dry=light.intensity
set(12.63,'squall')
assert(climate.rain===1&&climate.wet===1&&light.intensity<dry*.1)
set(13.02,'auto')
assert(climate.rain>.8)
set(14.1,'auto')
assert(climate.wet>.65&&climate.rain===0)
const dusk=set(19.03,'damp')
assert(dusk.twilight&&dusk.altitude<0&&dusk.bearing>265)
assert(climate.night>.8&&climate.rain===0&&climate.wet>.8)
set(24)
assert.equal(climate.local,'00:00')
assert.equal(climate.night,1)

const date=calendar(),other=calendar()
const clock=weather(scene,new HemisphereLight(),light,date)
function time(month,hour){
  date.select(month)
  clock.set({hour,mode:'damp',rate:0})
  clock.update(0,pose)
  const at=date.read(clock)
  assert.equal(at.month,month)
  assert.equal(at.mode,'damp')
  assert.equal(clock.wet,.93)
  assert.equal(other.month,9)
  return at
}
const june=time(6,6.75),december=time(12,6.75)
assert(june.altitude>12&&june.altitude<14&&june.bearing>65&&june.bearing<74)
assert(december.altitude< -10)
assert(june.moments.sunset>december.moments.sunset+2)
for(const month of june.months){
  if(month===9)continue
  const {morning,noon,day,sunset,dusk}=time(month,0).moments
  assert(0<morning&&morning<noon&&noon<day&&day<sunset&&sunset<dusk&&dusk<24)
  assert(Math.abs(time(month,noon).bearing-180)<1)
  assert(Math.abs(time(month,morning).altitude-3)<.3)
  assert(Math.abs(time(month,sunset).altitude-2)<.4)
  assert(time(month,dusk).twilight)
  assert(!time(month,dusk+1).twilight)
}
assert.equal(time(9,6.86).altitude,morning.altitude)
date.select(13)
assert.equal(date.month,9)
