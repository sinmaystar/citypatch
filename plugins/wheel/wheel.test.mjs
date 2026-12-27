import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create} from './index.js'
import {shuttleSDK} from '../../test/support/shuttle-sdk.js'

const frame=Object.freeze({
  x:49,y:2,z:70,angle:0,hub:83,radius:69,count:22,period:1300,floor:-1.421,
  platform:12.579,lobby:-67.2,lobbyZ:-2.4,stair:-51.36,landing:-17.76,lane:-6.32
})
const config={
  title:'观景舱',banner:'B A Y   W H E E L',boarding:'搭乘海湾摩天轮',
  panorama:5,view:Array.from({length:9},()=>[2.6,-.1]),landmarks:[],stampHeight:60,
  photo:{profile:'bay-wheel',title:'海湾观景舱'},station:{name:'海湾登舱站',en:'Bay Wheel Boarding',label:'登上观景舱'}
}
function harness({record,touch}={}){
  const rig={
    rig:frame,
    stationWorld:(out,x,y,z)=>out.set(frame.x+x,frame.y+y,frame.z+z),
    stationLocal:(out,p)=>out.set(p.x-frame.x,p.y-frame.y,p.z-frame.z),
    cabinPosition:(out,angle)=>out.set(frame.radius*Math.sin(angle),frame.hub-frame.radius*Math.cos(angle),0),
    animate(){}
  }
  const sdk=shuttleSDK({layer:{wheel:rig},config,record,touch})
  return {sdk,wheel:sdk.use(create)}
}
function advance(sdk,ticks,key){
  if(key)sdk.input.taps.add(key)
  for(let i=0;i<ticks;i++)sdk.step()
}
function board(sdk,wheel){
  const {x,y,z}=wheel.destinations[0]
  sdk.state.position.set(x,y,z)
  assert.equal(wheel.near().text,'搭乘海湾摩天轮')
  wheel.near().fn()
  assert.equal(sdk.ctx.focus.owns,true)
  assert.equal(sdk.state.visible,false)
  assert.equal(wheel.location(),'观景舱 · 登舱站')
}
test('viewpoint, movement and shutter remain inside one capsule session',()=>{
  const {sdk,wheel}=harness()
  assert.equal(wheel.near(),undefined)
  assert.deepEqual(wheel.buttons,{})
  board(sdk,wheel)
  advance(sdk,1,'KeyJ')
  assert.deepEqual(sdk.prints,[])
  advance(sdk,240,'KeyQ')
  assert.equal(wheel.state.stage,'flight')
  assert.equal(wheel.buttons.Mouse0,'拍照')
  assert.ok(sdk.state.camera.position.y>sdk.state.position.y+1.57)
  advance(sdk,1,'KeyF')
  assert.equal(wheel.state.chart,true)
  advance(sdk,1,'KeyC')
  assert.equal(wheel.state.hide,true)
  const before=sdk.state.position.clone()
  sdk.input.mx=1
  advance(sdk,33)
  sdk.input.mx=0
  assert.ok(sdk.state.position.distanceTo(before)>.2)
  advance(sdk,1,'KeyJ')
  assert.deepEqual(sdk.record,{window:{src:'window-1'}})
  assert.equal(sdk.sounds.at(-1),'snap')
  assert.deepEqual(sdk.events.at(-1),{topic:'camera.shutter',payload:{profile:'bay-wheel'}})
  advance(sdk,1,'KeyJ')
  assert.equal(sdk.prints.length,1)
  advance(sdk,111,'ArrowRight')
  advance(sdk,111,'ArrowRight')
  advance(sdk,111,'ArrowRight')
  assert.equal(sdk.events.filter(e=>e.topic==='travel.height').length,1)
  wheel.near().fn()
  advance(sdk,40)
  assert.equal(sdk.ctx.focus.owns,false)
  assert.equal(sdk.state.visible,true)
  assert.ok(sdk.state.position.distanceTo(wheel.destinations[0])<.001)
  assert.equal(wheel.eye(sdk.state.camera),false)
  assert.deepEqual(wheel.buttons,{})
})
test('a fresh ride reads its own saved photograph and touch shutter uses its own input',()=>{
  const {sdk,wheel}=harness({record:{window:{src:'existing-window'}},touch:true})
  wheel.collection('collection')
  assert.deepEqual(sdk.mounted,[{parent:'collection',key:'window',title:'海湾观景舱',print:{src:'existing-window'}}])
  board(sdk,wheel)
  advance(sdk,240,'KeyQ')
  advance(sdk,1,'Mouse0')
  assert.equal(sdk.record.window.src,'window-1')
  assert.equal(sdk.ctx.focus.end('reset'),true)
  assert.deepEqual(wheel.buttons,{})
  assert.deepEqual(harness().sdk.record,{})
})

test('scenic shortcut moves to the authored bay angle, hides the labels and returns to normal speed',()=>{
  const {sdk,wheel}=harness({touch:true})
  board(sdk,wheel)
  advance(sdk,240,'KeyQ')
  advance(sdk,1,'KeyF')
  advance(sdk,1,'KeyQ')
  assert(wheel.buttons.KeyR)
  advance(sdk,1,'KeyR')
  assert.equal(wheel.buttons.Mouse0,undefined)
  advance(sdk,262)
  assert(wheel.buttons.Mouse0)
  assert.equal(wheel.state.chart,false)
  assert.equal(wheel.state.rate,1)
  assert(Math.abs(wheel.state.phase-5*Math.PI/4)<.01)
  assert(Math.abs(sdk.state.yaw-2.6)<.01)
})
