import assert from 'node:assert/strict'
import {test} from 'node:test'
import {frame,venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t} from './messages.js'

function create(ctx){
  return createPlugin(Object.assign(ctx,{t}))
}

const position={x:12,y:11.265,z:10}
const layers={'lawn-kites':{
  frame:frame(),height:11.265,mount:()=>()=>{},
  anchors:[[12,10,33.864,.241,[0xee481b,0xffb723,0xffe39b,0x30252a]]]
}}

test('a reel takes touch and keyboard trim, tracks the sail and returns to the same patch',()=>{
  const v=venue(create,{layers,position,touch:true})
  v.step()
  const line=v.stage.getObjectByProperty('isLine',true)
  assert.ok(line?.visible)
  assert.match(v.action(),/接过线轮/)
  const start=v.instance.state.length
  v.step(73,{mz:1,held:['KeyD']})
  const letOut=v.instance.state.length
  assert.ok(letOut>start+5)
  assert.equal(v.instance.buttons.Space,'跟随')
  v.step(73,{tap:'Space',held:['KeyS']})
  assert.equal(v.instance.buttons.Space,'草坪')
  assert.ok(v.instance.state.length<letOut-5)
  assert.match(v.action(),/交还风筝/)
  assert.deepEqual([v.pose.x,v.pose.y,v.pose.z,v.pose.visible],[12,11.265,10,true])
  v.step(360)
  assert.equal(v.instance.state.flying,false)
  assert.match(v.instance.near().text,/放风筝/)
})
