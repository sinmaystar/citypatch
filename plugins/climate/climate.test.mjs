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
