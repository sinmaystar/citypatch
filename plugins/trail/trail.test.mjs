import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readCatalog} from '../../tools/locales.mjs'
import {translator} from '../../src/engine/locale.js'
import {create} from './index.js'

const entries=readCatalog('plugins/trail/locales')
const north={id:'north',x:0,z:1,name:'North'}
const south={id:'south',x:0,z:10,name:'South'}
function walk(stops,stored={},language='en'){
  let coins=0
  const notes=[]
  const ctx={
    t:translator('plugin:trail',entries,language),player:{...stops[0]},available:true,stops,
    sound:id=>assert.equal(id,'coin'),notify:text=>notes.push(text),
    save:{read:()=>structuredClone(stored),award(n,data){coins+=n;Object.assign(stored,data);return true}}
  }
  return {ctx,notes,coins:()=>coins,...create(ctx)}
}

test('stamp callbacks expire when the player walks away or another plugin takes focus',()=>{
  const saved={}
  const trail=walk([north,south],saved)
  const offer=trail.near()
  trail.ctx.player=south
  offer.fn()
  trail.ctx.available=false
  assert.equal(trail.near(),undefined)
  trail.ctx.player=north
  offer.fn()
  assert.equal(trail.coins(),0)
  assert.deepEqual(saved,{})
  trail.ctx.available=true
  offer.fn()
  offer.fn()
  assert.equal(trail.coins(),10)
  assert.equal(trail.near(),undefined)
  assert.deepEqual(saved,{north:true})
  assert.equal(trail.describe({stop:'north',label:north.name}).complete,true)
  assert.equal(trail.describe({place:'north'}),undefined)
  const resumed=walk([south,north],saved)
  assert.equal(resumed.summary(),'Stamps 1 / 2')
  resumed.near().fn()
  assert.deepEqual(saved,{north:true,south:true})
  assert.equal(resumed.coins(),50)
  assert.deepEqual(resumed.notes,['Trail complete · 2 stamps'])
  assert.equal(walk([north],saved).summary(),'Stamps 1 / 1')
})

test('single-stop completion uses one localized stamp',()=>{
  const solo=walk([north])
  solo.near().fn()
  assert.deepEqual(solo.notes,['Trail complete · 1 stamp'])
})

test('a failed stamp or wallet write cannot mint an extra reward on retry, restart or a second tab',async()=>{
  const {profile}=await import('../../src/client/profile.js')
  const {pluginSave}=await import('../../src/engine/progress.js')
  for(const failure of ['stage','credit','compact','credit+compact','none']){
    const slots=new Map()
    let block=failure
    const storage={getItem:key=>slots.get(key)??null,setItem(key,json){
      const step=key.endsWith(':trail')?(json.startsWith('[')?'stage':'compact'):'credit'
      if(block.split('+').includes(step))throw Error('quota exceeded')
      slots.set(key,json)
    }}
    const credits=[]
    const open=()=>{
      const game=walk([north,south])
      const progress=profile('bay',storage)
      game.ctx.save=pluginSave('bay','trail',{storage,progress,earned:n=>credits.push(n)})
      return {...create(game.ctx),progress,notes:game.notes}
    }
    const first=open(),other=open()
    first.near().fn()
    const accepted=['none','compact'].includes(failure)
    assert.equal(first.progress.data.coins,accepted?10:0)
    assert.equal(open().summary(),accepted?'Stamps 1 / 2':'Stamps 0 / 2')
    if(!accepted)assert.match(first.notes[0],/could not be saved/)
    block='none'
    const retry=open()
    retry.near()?.fn()
    other.near()?.fn()
    assert.equal(open().progress.data.coins,10)
    assert.equal(open().progress.receipt('trail'),1)
    assert.deepEqual(credits,[10])
    assert.equal(open().near(),undefined)
  }
})
