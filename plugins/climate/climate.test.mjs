import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from './index.js'

test('only complete local preferences can restore a sky at startup',()=>{
  let writes=[]
  for(const data of [{},{mode:'clear'},{hour:9,mode:'clear',rate:'1'},{hour:14,rate:0,mode:'cloud',coins:99}]){
    const activity=create({clock:{set:patch=>writes.push(patch)},save:{read:()=>data},t:key=>key})
    const [menu]=activity.menus()
    assert.equal(menu.shortcut.code,'KeyN')
    assert.equal(menu.label,'weather.menu')
  }
  assert.deepEqual(writes,[{hour:14,rate:0,mode:'cloud'}])
})

test('a month persists only when the local clock offers it',()=>{
  const base={hour:6.75,rate:0,mode:'clear'}
  function restore(months,month){
    let written
    create({clock:{read:()=>({months}),set:v=>{written=v}},save:{read:()=>({...base,month})}})
    return written
  }
  assert.deepEqual(restore([3,6,9,12],6),{...base,month:6})
  for(const m of [4,0,13,9.4,'6',null,undefined])assert.deepEqual(restore([6,12],m),base)
  assert.deepEqual(restore(undefined,6),base)
})
