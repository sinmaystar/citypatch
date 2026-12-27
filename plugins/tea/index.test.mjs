import assert from 'node:assert/strict'
import {test} from 'node:test'
import {canvasDocument,rewardStorage,venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t as translate} from './messages.js'

test('pour, taste, save the best score and return to the lobby',t=>{
  const canvas=canvasDocument(t)
  const position={x:9,y:2.568,z:3}
  const table={x:9,y:3.299,z:2.22}
  const config={seats:[{position,table,yaw:.2}]}
  const create=ctx=>createPlugin(Object.assign(ctx,{config,t:translate}))
  const v=venue(create,{position:{...position,z:3.6},touch:true})
  v.step()
  assert.equal(v.stage.children.length,1)
  assert.deepEqual(v.stage.children[0].position.toArray(),[table.x,table.y,table.z])
  assert.equal(v.stage.children[0].rotation.y,.2)
  const meniscus=v.stage.getObjectByName('Tea • meniscus').material
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>',uniforms:{}}
  meniscus.onBeforeCompile(shader)
  assert.equal(meniscus.defines.TEA_BOWL,1)
  assert.match(shader.vertexShader,/opticalPath=steep/)
  assert.match(shader.fragmentShader,/max\(\.0001,opticalPath\)/)
  v.move({y:position.y+2})
  assert.equal(v.instance.near(),undefined)
  v.move({y:position.y})
  assert.match(v.action(),/斟茶/)
  assert.deepEqual([v.pose.x,v.pose.y,v.pose.z],[position.x,position.y,position.z])
  assert.equal(v.instance.buttons.Mouse0,'斟茶')
  v.instance.draw(canvas,393,852)
  v.step(115,{tap:'Mouse0',held:['Mouse0']})
  v.step(105)
  assert.equal(v.instance.state.phase,'settled')
  assert.ok(v.instance.state.volume>.12)
  assert.equal(v.instance.buttons.Space,'品茶')
  v.step(154,{tap:'Space'})
  const done=v.instance.state
  assert.equal(done.phase,'finish')
  assert.ok(done.score>0&&done.score<=100)
  assert.equal(v.save.best[0],done.score)
  assert.ok(v.pose.hp>42)
  v.instance.draw(canvas,844,390)
  assert.match(v.action(),/离席/)
  assert.equal(v.pose.z,3.6)
  assert.equal(v.pose.visible,true)
  const restored=venue(create,{position,save:v.save})
  restored.action()
  assert.equal(restored.instance.state.phase,'ready')
  assert.equal(restored.save.best[0],done.score)
})

for(const part of ['plugin','wallet']){
  test('tea preserves a qualifying cup after a failed '+part+' write',t=>{
    canvasDocument(t)
    const position={x:9,y:2.568,z:3},table={x:9,y:3.299,z:2.22}
    const create=ctx=>createPlugin(Object.assign(ctx,{config:{seats:[{position,table,yaw:.2}]},t:translate}))
    const storage=rewardStorage('tea'),persistence=storage.open()
    const play=profile=>venue(create,{position,persistence:profile})
    const taste=v=>{
      v.action()
      v.step(150,{tap:'Mouse0',held:['Mouse0']})
      v.step(105)
      v.step(154,{tap:'Space'})
    }
    storage.block(part)
    const v=play(persistence)
    taste(v)
    const {score}=v.instance.state
    assert.equal(score,98)
    assert.equal(v.instance.state.won,0)
    assert.match(v.instance.status(),/保存失败/)
    assert.equal(v.instance.buttons.Mouse0,'重试保存')
    assert.deepEqual(v.instance.record().best,[0,0,0])
    assert.deepEqual(storage.open().save.read(),{})
    assert.equal(storage.open().balance,0)
    assert.deepEqual(persistence.earned,[])
    assert(!v.cues.some(([name])=>name==='coin'))

    storage.restore()
    const hp=v.pose.hp
    v.step(1,{tap:'KeyJ'})
    assert.equal(v.instance.state.score,score)
    assert.equal(v.instance.state.won,45)
    assert.equal(v.pose.hp,hp)
    const reopened=storage.open()
    assert.deepEqual(reopened.save.read().best,[score,0,0])
    assert.equal(reopened.balance,45)
    assert.equal(reopened.receipt,1)
    assert.deepEqual(persistence.earned,[45])

    const replay=play(reopened)
    taste(replay)
    assert.equal(replay.instance.state.won,0)
    assert.equal(storage.open().balance,45)
    assert.equal(storage.open().receipt,1)
  })
}
