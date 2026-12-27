import assert from 'node:assert/strict'
import {test} from 'node:test'
import {venue} from '../../test/support/venue-sdk.mjs'
import {create} from './index.js'
import {t} from './messages.js'

const stand={x:12,y:62.8,z:8}
const seat={
  position:{x:12,y:62.8,z:9},stand,yaw:1,height:.45,
  views:[{yaw:-1.336,pitch:-.087},{yaw:0,pitch:-.043},{yaw:1.336,pitch:-.087}]
}

function setup({position=stand,chairs=[seat],reducedMotion=false}={}){
  return venue(ctx=>create(Object.assign(ctx,{t,reducedMotion})),{
    layers:{'seated-views':{seats:chairs}},position
  })
}

test('a seat can only be used from walking level and from its accessible side',()=>{
  const v=setup()
  assert.ok(v.instance.near())
  v.setBusy(true)
  assert.equal(v.instance.near(),undefined)
  v.setBusy(false)
  v.move({y:68})
  assert.equal(v.instance.near(),undefined)
  v.move({...stand,airborne:true})
  assert.equal(v.instance.near(),undefined)
  v.move({...stand,airborne:false,z:9.1})
  assert.equal(v.instance.near(),undefined)
  v.move({...stand,x:13.16})
  assert.equal(v.instance.near(),undefined)
})

test('the eye descends to the seat, the player can look freely and standing returns to the deck',()=>{
  const v=setup()
  assert.equal(v.action(),'坐下看风景')
  assert.equal(v.instance.steer,false)
  v.step(1)
  assert.equal(v.pose.visible,false)
  assert.ok(v.camera.position.y>stand.y+1.60)
  v.step(16)
  assert.ok(v.camera.position.y<stand.y+1.60)
  assert.ok(v.camera.position.y>stand.y+1.24)
  assert.ok(v.camera.fov>65&&v.camera.fov<67.21)
  v.step(90)
  assert.ok(Math.abs(v.camera.position.y-(seat.position.y+1.236))<.001)
  assert.ok(v.pose.yaw<0)
  assert.equal(v.instance.status(),'观景 1 / 3')
  assert.equal(v.instance.buttons.Space,'换景')

  v.step(72,{tap:'Space'})
  assert.ok(Math.abs(v.pose.yaw-1)<.05)
  assert.equal(v.instance.status(),'观景 2 / 3')
  v.move({yaw:1.45,pitch:.68})
  v.step(45,{dx:4})
  assert.equal(v.pose.yaw,1.45)
  assert.equal(v.pose.pitch,.68)
  assert.equal(v.instance.status(),'自由环顾')

  v.step(72,{tap:'Space'})
  assert.ok(v.pose.yaw>2)
  assert.equal(v.instance.status(),'观景 3 / 3')
  assert.equal(v.action(),'从座位上起身')
  v.step(12)
  assert.ok(v.camera.position.y>stand.y+1.35)
  assert.ok(v.camera.fov>65&&v.camera.fov<67.21)
  assert.equal(v.pose.visible,false)
  v.step(20)
  assert.deepEqual([v.pose.x,v.pose.y,v.pose.z,v.pose.visible],[12,62.8,8,true])
  assert.equal(v.instance.state.seated,false)
  assert.equal(v.messages.at(-1),'')
  assert.equal(v.action(),'坐下看风景')
  assert.equal(v.instance.status(),'观景 1 / 3')
})

test('reduced motion uses the exact eye and stand points without waiting',()=>{
  const v=setup({reducedMotion:true})
  v.action()
  v.step()
  assert.ok(Math.abs(v.camera.position.y-(seat.position.y+1.236))<.001)
  assert.ok(Math.abs(v.pose.yaw+.336)<.001)
  v.action()
  assert.equal(v.instance.state.seated,false)
  assert.equal(v.pose.visible,true)
  assert.deepEqual([v.pose.x,v.pose.y,v.pose.z],Object.values(stand))
})

test('standing reverses a descent already in progress',()=>{
  const v=setup()
  v.action()
  v.step(15)
  const lower=v.camera.position.y
  v.action()
  v.step(1)
  assert.ok(v.camera.position.y>lower&&v.camera.position.y<lower+.008)
  v.step(30)
  assert.equal(v.instance.state.seated,false)
  assert.equal(v.pose.visible,true)
})
