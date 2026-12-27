import assert from 'node:assert/strict'
import test from 'node:test'
import {transitTest} from './test/context.mjs'
import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import cn from './locales/zh-CN.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}

const messages={en,'zh-CN':cn,'zh-TW':tw}

const channel={
  id:'channel',name:'Channel',craft:'ferry',speed:9,dwell:9,
  path:[[0,10],[50,10],[100,30],[100,90],[50,110],[0,110],[-64,79],[-52,22]],
  stops:[{id:'one',name:'One',at:0,x:0,z:0},{id:'two',name:'Two',at:5,x:0,z:120}]
}

test('a player can call, cancel, ride, look around, and leave at the next berth',()=>{
  const {api,camera,player,store,tick,checkpoints,block}=transitTest({routes:[channel]})
  tick(12)
  assert.match(api.near().text,/候船/)
  api.near().fn()
  assert.match(api.near().text,/取消候船/)
  api.near().fn()
  assert.equal(api.state.phase,'ashore')
  block(true)
  assert.equal(api.near(),undefined)
  block(false)
  api.near().fn()
  for(let i=0;i<80&&api.state.phase!=='aboard';i++)tick(.1)
  assert.equal(api.state.phase,'aboard')
  assert.equal(player.visible,false)
  assert.equal(api.eye(camera),true)
  assert.equal(camera.near,.04)
  const initial=camera.rotation.y
  player.yaw+=.38
  tick(.21)
  api.eye(camera)
  assert.ok(Math.abs(camera.rotation.y-initial)>.31)
  assert.equal(api.buttons.KeyE,'下船')
  assert.equal(api.near().fn(),false)
  tick(2)
  assert.equal(api.buttons.KeyE,'到站')
  assert.match(api.status(),/下一站 Two.*km\/h/)
  assert.ok(api.state.speed>0)
  tick(api.state.remaining+.2)
  assert.equal(api.state.pier,'Two')
  assert.match(api.near().text,/下船/)
  api.near().fn()
  assert.equal(api.state.phase,'ashore')
  assert.equal(player.visible,true)
  assert.equal(camera.near,.12)
  assert.equal(api.eye(camera),false)
  assert.equal(player.z,120)
  assert.equal(checkpoints.at(-1).name,'Two')
  assert.deepEqual(store.crossing,{total:1,line:'channel',from:'one',to:'two',express:false})
  assert.equal(api.summary(),'乘船 1 次')
  assert.equal(transitTest({routes:[channel],store}).api.record().to,'two')
  assert.deepEqual(transitTest({routes:[channel]}).api.record(),{})
})

test('skip advances the selected vessel, whereas interrupted play never records a trip',()=>{
  const {api,ctx,player,store,tick}=transitTest({routes:[channel]})
  tick(.1)
  assert.match(api.near().text,/搭乘/)
  api.near().fn()
  tick(2.5)
  assert.match(api.near().text,/直接到站/)
  api.near().fn()
  assert.equal(player.z,120)
  assert.equal(store.crossing.express,true)
  tick(.5)
  api.near().fn()
  for(let i=0;i<80&&api.state.phase!=='aboard';i++)tick(.1)
  assert.equal(api.state.phase,'aboard')
  ctx.focus.end('reset')
  api.reset()
  assert.equal(player.visible,true)
  assert.equal(store.crossing.total,1)
})

test('boat contact pushes a conflicting hull off the track and leaves unrelated bodies alone',()=>{
  const run=transitTest({routes:[channel]})
  run.tick(.1)
  const {x,z,yaw}=run.latest.vessels[0]
  const body={type:'vehicle',kind:'boat',waterborne:true,position:{x,y:0,z},yaw,speed:8,width:2,length:4,height:1.3}
  const result=run.api.contact(body)
  assert.ok(Math.hypot(result.position.x-x,result.position.z-z)>2)
  assert.deepEqual(body.position,{x,y:0,z})
  assert.deepEqual(run.api.contact({...body,kind:'inspection-canoe'}),result)
  assert.equal(run.api.contact({...body,waterborne:false}),undefined)
  assert.equal(run.api.contact({...body,position:{x:x+800,y:0,z}}),undefined)
})

test('localized ferry controls share the same saved route and pier IDs',()=>{
  const labels={
    en:{board:'Board Channel',express:'Go straight to Two',summary:'1 boat trip'},
    'zh-CN':{board:'搭乘海峡航线',express:'直接到站 · 二号码头',summary:'乘船 1 次'},
    'zh-TW':{board:'搭乘海峽航線',express:'直接到站 · 二號碼頭',summary:'乘船 1 次'}
  }
  for(const [code,name,destination] of [
    ['en','Channel','Two'],
    ['zh-CN','海峡航线','二号码头'],
    ['zh-TW','海峽航線','二號碼頭']
  ]){
    const route={...channel,name,stops:[channel.stops[0],{...channel.stops[1],name:destination}]}
    const t=translator('plugin:transit',messages,code,assert.fail)
    const {api,store,tick}=transitTest({routes:[route],t})
    tick(.1)
    assert.equal(api.near().text,labels[code].board)
    api.near().fn()
    tick(2.5)
    assert.equal(api.near().text,labels[code].express)
    api.near().fn()
    assert.equal(api.summary(),labels[code].summary)
    assert.deepEqual(store.crossing,{total:1,line:'channel',from:'one',to:'two',express:true})
  }
})
