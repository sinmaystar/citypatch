import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from './index.js'

test('the request panel disappears when no package offers a delivery',()=>{
  const menu=create({t:key=>key})
  const choices=group=>{
    assert.equal(group,'vehicle-delivery')
    return []
  }
  assert.deepEqual(menu.menus({choices}),[])
  const [entry]=menu.menus({choices:()=>[{code:'KeyY'}]})
  assert.equal(entry.id,'dispatch')
  assert.equal(entry.touch,'button')
  assert.equal(typeof entry.mount,'function')
})
