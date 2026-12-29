import assert from 'node:assert/strict'
import test from 'node:test'
import {Player} from '../../src/client/player.js'
import {contextFor} from '../../src/client/plugin-context.js'
import {profile} from '../../src/client/profile.js'

function scenario(){
  const g=Object.create(Player.prototype)
  Object.assign(g,{plugins:{},t:1,down:10})
  return g
}

test('travel notices survive a display-only event handler and reach attached HUDs',()=>{
  const p=scenario(),seen=[]
  p.events={resize(){}}
  p.notify('Arrived')
  assert.equal(p.notice,'Arrived')
  p.events.note=text=>seen.push(text)
  p.tick(1)
  p.notify('Boarded')
  assert.deepEqual(seen,['Boarded'])
})

test('a city can award coins with or without a dedicated rewards display',t=>{
  const files=new Map(),storage={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)}
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous)
    else delete globalThis.localStorage
  })
  const p=scenario(),seen=[]
  p.progress=profile('bay',storage)
  p.events={resize(){}}
  const plugin={id:'trail',requires:['save']}
  const resources={city:{id:'bay'},storageStatus:(_id,ok)=>assert.ok(ok)}
  const {save}=contextFor(p,plugin,resources)
  assert.equal(save.award(7,{steps:1}),true)
  p.events.earned=amount=>seen.push(amount)
  assert.equal(save.award(4,{steps:2}),true)
  assert.deepEqual(seen,[4])
  assert.equal(profile('bay',storage).data.coins,11)
  assert.deepEqual(save.read(),{steps:2})
})

test('an action and an ambient cue in the first frame after travel both reach the player',()=>{
  const p=scenario()
  p.notify('Dispatched')
  p.notify('Nearby mission')
  assert.equal(p.notice,'Dispatched')
  p.tick(1)
  assert.equal(p.notice,'Dispatched')
  p.tick(1)
  assert.equal(p.notice,'Nearby mission')
  p.tick(4)
  assert.equal(p.notice,'')
})

test('a foreground change clears old approach cues but keeps the new activity feedback',()=>{
  const p=scenario()
  p.notify('Arrived')
  p.notify('Nearby mission')
  p.plugins.id='example'
  assert.equal(p.notice,'')
  p.tick(2)
  assert.equal(p.notice,'')
  p.notify('Launched')
  assert.equal(p.notice,'Launched')
  p.tick(1)
  p.notify('Recovered')
  p.plugins.id=undefined
  assert.equal(p.notice,'Recovered')
})
