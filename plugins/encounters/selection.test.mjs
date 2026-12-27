import {test} from 'node:test'
import assert from 'node:assert/strict'
import {select} from './build.mjs'

test('an absent activity removes its hints and leaves other lines in order',()=>{
  const rules={guest:{lines:['a','b'],linePlugins:{0:'one'}},host:{lines:['c'],linePlugins:{0:'one'}}}
  const config={groups:[{rules}]}
  const removed=[]
  const input={config,enabled:id=>id==='two',omit:(parent,key)=>removed.push(parent[key])}
  select(input)
  assert.deepEqual(removed,[rules.guest.linePlugins,'a',rules.host.linePlugins,'c',rules.host])
  rules.guest.linePlugins[5]='two'
  assert.throws(()=>select(input),/groups\/0\/rules\/guest\/linePlugins\/5/)
})
