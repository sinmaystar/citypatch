import assert from 'node:assert/strict'
import test from 'node:test'
import {Player} from '../../src/client/player.js'

function scenario(){
  const g=Object.create(Player.prototype)
  Object.assign(g,{plugins:{},t:1,down:10})
  return g
}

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
