import assert from 'node:assert/strict'
import {test} from 'node:test'
import {rewardStorage,venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t} from './messages.js'

function create(ctx){
  return createPlugin(Object.assign(ctx,{t}))
}

const position={x:0,y:3,z:.6}
const layers={'flower-stall':{position,origin:{x:0,y:3,z:0},yaw:0,worktop:{x:0,y:1,z:0}}}
const pattern=[2,2,0,1,1,0,2,2]

function weave(v){
  for(const color of pattern){
    for(let i=0;v.instance.state.index!==color&&i<3;i++)v.step(1,{tap:'KeyF'})
    v.step(53,{tap:'Mouse0'})
  }
}

test('the original morning pattern pays once and the last row reloads',()=>{
  const v=venue(create,{layers,position,touch:true})
  assert.match(v.action(),/花环/)
  assert.equal(v.instance.buttons.Mouse0,'串入')
  v.step(53,{tap:'Mouse0'})
  assert.deepEqual(v.instance.state.row,[2])
  v.step(1,{tap:'Space'})
  assert.deepEqual(v.instance.state.row,[])
  weave(v)
  assert.equal(v.instance.state.correct,true)
  assert.equal(v.ctx.balance,60)
  assert.deepEqual(v.save,{completed:[0],last:pattern})
  assert.match(v.action(),/收起花线/)
  assert.equal(v.pose.visible,true)
  const resumed=venue(create,{layers,position,save:v.save,coins:60})
  resumed.action()
  weave(resumed)
  assert.equal(resumed.instance.state.correct,true)
  assert.equal(resumed.instance.state.won,0)
  assert.equal(resumed.ctx.balance,60)
})

for(const part of ['plugin','wallet']){
  test('a completed garland can retry a failed '+part+' write',()=>{
    const storage=rewardStorage('garlands'),persistence=storage.open()
    const play=profile=>venue(create,{layers,position,touch:true,persistence:profile})
    storage.block(part)
    const v=play(persistence)
    v.action()
    weave(v)
    assert.equal(v.instance.state.correct,true)
    assert.equal(v.instance.state.won,0)
    assert.equal(v.instance.buttons.Mouse0,'重试保存')
    assert.match(v.instance.status(),/保存失败/)
    assert.deepEqual(v.instance.record().completed,[])
    assert.deepEqual(storage.open().save.read(),{})
    assert.equal(storage.open().balance,0)
    assert.deepEqual(persistence.earned,[])
    assert(!v.cues.some(([name])=>name==='coin'))

    storage.restore()
    v.step(20)
    v.step(1,{tap:'KeyJ'})
    assert.deepEqual(v.instance.state.row,pattern)
    assert.equal(v.instance.state.won,60)
    const reopened=storage.open()
    assert.deepEqual(reopened.save.read(),{completed:[0],last:pattern})
    assert.equal(reopened.balance,60)
    assert.equal(reopened.receipt,1)
    assert.deepEqual(persistence.earned,[60])

    const replay=play(reopened)
    replay.action()
    weave(replay)
    assert.equal(replay.instance.state.won,0)
    assert.equal(storage.open().balance,60)
    assert.equal(storage.open().receipt,1)
  })
}
