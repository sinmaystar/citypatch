import assert from 'node:assert/strict'
import {test} from 'node:test'
import {frame,rewardStorage,venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t} from './messages.js'

function create(ctx){
  return createPlugin(Object.assign(ctx,{t}))
}

const stations=[
  {id:'gift',x:2.717,z:5.071,yaw:Math.PI,sign:'包装茶礼',counter:6.283,top:.977},
  {id:'press',x:4.52,z:10.172,yaw:Math.PI,sign:'套印明信片',counter:11.202,top:.872},
  {id:'bar',x:15.782,z:8.331,yaw:Math.PI,sign:'调制鲜奶茶',counter:9.559,top:1.003},
  {id:'seat',x:-1.65,z:5.096,yaw:-Math.PI/2,sign:'坐下看街景'}
]
const layers={'pagoda-workshop':{frame:frame(),stations,table:[-1.6,5],finishes:()=>undefined}}
const at=id=>{
  const {x,z}=stations.find(q=>q.id===id)
  return {x,y:0,z}
}

function print(v){
  v.step(38)
  if(v.instance.state.index!==0)v.step(1,{tap:'KeyA'})
  v.step(39,{tap:'Space'})
  v.step(47,{tap:'KeyJ'})
  return v.step(100,{tap:'Mouse0'})
}

test('line up both printing passes and reopen the saved card',()=>{
  const v=venue(create,{layers,position:at('press'),touch:true})
  assert.match(v.action(),/套印明信片/)
  assert.equal(v.instance.buttons.Space,'套版')
  const done=print(v)
  assert.equal(done.stage,'done')
  assert.ok(done.score>=95)
  assert.equal(v.ctx.balance,32)
  assert.equal(v.save.cards,1)
  assert.match(v.action(),/收工/)
  assert.deepEqual([v.pose.x,v.pose.z,v.pose.visible],[4.52,10.172,true])

  const resumed=venue(create,{layers,position:at('press'),save:v.save,coins:v.ctx.balance})
  resumed.action()
  assert.equal(print(resumed).prize,0)
  assert.equal(resumed.ctx.balance,32)
  resumed.action()
  resumed.move(at('seat'))
  assert.match(resumed.action(),/坐下看街景/)
  assert.equal(resumed.instance.state.album,1)
  resumed.step(12)
  assert.equal(resumed.instance.buttons.KeyF,'印片')
  resumed.step(1,{tap:'KeyF'})
  assert.ok(resumed.pose.pitch<-.3,'Viewing a saved card should look down at the table')
  assert.equal(resumed.step(1,{tap:'Space'}).stage,'sip')
  assert.match(resumed.instance.status(),/慢慢喝，别烫着。/)
  assert.equal(resumed.step(168).stage,'linger')
})

test('gift packing and recipe stages use the same venue input and save only completed work',()=>{
  const v=venue(create,{layers,position:at('gift')})
  assert.match(v.action(),/包装茶礼/)
  v.step(25)
  assert.equal(v.step(2,{tap:'Space'}).stage,'choose')
  v.step(36,{tap:'Space'})
  v.step(1,{tap:'KeyD'})
  assert.equal(v.step(36,{tap:'Space'}).stage,'trim')
  v.step(1,{tap:'KeyD'})
  const packed=v.step(105,{tap:'Space'})
  assert.equal(packed.score,100)
  assert.equal(v.save.gift[0],100)
  v.action()
  v.move(at('bar'))
  assert.match(v.action(),/调制鲜奶茶/)
  v.step(30)
  assert.equal(v.step(13,{tap:'Space'}).stage,'brew')
  v.ctx.focus.end('reset')
  assert.deepEqual(v.save.bar,[0,0,0])
  assert.equal(v.save.count,1)
})

for(const part of ['plugin','wallet']){
  test('a finished print retries a failed '+part+' write before unlocking the album',()=>{
    const storage=rewardStorage('print-shop'),persistence=storage.open()
    const play=profile=>venue(create,{layers,position:at('press'),persistence:profile})
    storage.block(part)
    const v=play(persistence)
    v.action()
    const done=print(v)
    assert.equal(done.stage,'done')
    assert.ok(done.score>=95)
    assert.equal(done.prize,0)
    assert.equal(done.album,0)
    assert.equal(v.instance.record().count,0)
    assert.equal(v.instance.buttons.Space,'重试保存')
    assert.match(v.instance.status(),/保存失败/)
    assert.deepEqual(storage.open().save.read(),{})
    assert.equal(storage.open().balance,0)
    assert.deepEqual(persistence.earned,[])
    assert(!v.cues.some(([name])=>name==='coin'))

    storage.restore()
    const saved=v.step(1,{tap:'Space'})
    assert.equal(saved.stage,'done')
    assert.equal(saved.score,done.score)
    assert.equal(saved.index,done.index)
    assert.equal(saved.prize,32)
    const reopened=storage.open()
    const book=reopened.save.read()
    assert.equal(book.cards,1)
    assert.equal(book.count,1)
    assert.equal(book.press[0],done.score)
    assert.equal(reopened.balance,32)
    assert.equal(reopened.receipt,1)
    assert.deepEqual(persistence.earned,[32])

    const replay=play(reopened)
    replay.action()
    assert.equal(print(replay).prize,0)
    assert.equal(storage.open().balance,32)
    assert.equal(storage.open().receipt,1)
  })
}
