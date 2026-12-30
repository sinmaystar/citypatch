import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Box3,Group,Vector3} from 'three'
import {stageBranch} from '../../src/models/stage-material.js'
import {placeSetting} from './serving.js'
import {plate} from './dishes.js'
import {rewardStorage,venue} from '../../test/support/venue-sdk.mjs'
import {translator} from '../../src/engine/locale.js'
import {create} from './index.js'
import {check} from './build.mjs'
import zh from './locales/zh-CN.json' with {type:'json'}

test('a steamed mirror cake leaves the plate on its picks',()=>{
  const {base,bite}=plate({shape:'mirror-cake'})
  base.updateMatrixWorld()
  const box=new Box3().setFromObject(bite,true)
  const size=box.getSize(new Vector3())
  assert.ok(size.z>.054&&size.z<.064,'cake must fit the six centimetre mould')
  assert.ok(size.y>.025&&size.y<.035,'cake must rise above the picks')
  assert.ok(box.max.x>.085&&box.max.x<.135,'the picks have to reach the right hand')
  assert.ok(box.min.y>.006&&box.min.y<.008,'cake must sit on the saucer')
})

test('the serving lamp follows the clock on both the palm and the dish, without retinting other tables',()=>{
  const scene=new Group(),item={shape:'mirror-cake',hot:true}
  stageBranch(scene)
  let night=0
  const setting=placeSetting(scene,{x:0,y:0,z:0},0,false,()=>({night}))
  setting.show(item)
  const shared=plate(item).base.getObjectByName('Blue rim').material
  const local=scene.getObjectByName('Blue rim').material
  assert.notEqual(shared,local)
  const patch=m=>{
    const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <emissivemap_fragment>'}
    m.onBeforeCompile(shader)
    return shader.uniforms.counterLamp
  }
  const light=patch(local)
  assert.equal(light.value,0)
  let pieces=0
  scene.traverse(o=>{
    if(o.material?.isMeshStandardMaterial){
      assert.equal(patch(o.material),light)
      pieces++
    }
  })
  assert.ok(pieces>=5)
  assert.equal(patch(shared),undefined)
  night=.832
  setting.pose({item,phase:'finished',age:.47},.08)
  assert.equal(light.value,night)
  setting.show({shape:'orange'})
  assert.equal(scene.getObjectByName('Blue rim').material,local)
  let released=0
  local.addEventListener('dispose',()=>released++)
  setting.dispose()
  assert.equal(released,1)
  assert.equal(scene.children.length,0)
})

const t=translator('street-food',{'zh-CN':zh},'zh-CN')
const config={gift:5}
const menu=[
  {id:'cake',name:'米糕',shape:'osmanthus',price:3,hp:9,hot:false,flavour:'香甜'},
  {id:'soda',name:'汽水',shape:'orange',price:2,hp:8,hot:false,flavour:'清凉'}
]
const sites=[{id:'corner',x:0,z:0,yaw:0,radius:1.32,hours:'08:00–21:00',name:'街角',menu}]

function market(storage=rewardStorage('street-food'),touch=false){
  const seller={read:()=>({x:0,y:0,z:-2.91,traits:{counter:'corner'}}),respond(){}}
  let trading=true
  const persistence=storage.open()
  const layers={'crowd-actors':{nearby:()=>trading?[seller]:[]}}
  const shop=venue(ctx=>create(Object.assign(ctx,{t,config,sites})),{layers,persistence,touch})
  return Object.assign(shop,{tap:tap=>shop.step(1,{tap}),close(){trading=false}})
}

test('a counter needs unique dish IDs and an affordable first order',()=>{
  assert.doesNotThrow(()=>check({sites,config}))
  assert.throws(()=>check({sites:[{menu:[menu[0],menu[0]]}],config}),/Duplicate dish/)
  assert.throws(()=>check({sites,config:{gift:1}}),/affordable/)
})

test('side conversations and closed counters cannot initiate an order',()=>{
  const m=market()
  m.move({x:1.13})
  assert.equal(m.instance.near(),undefined)
  m.move({x:0,y:2.1})
  assert.equal(m.instance.near(),undefined)
  m.move({y:0,seated:true})
  assert.equal(m.instance.near(),undefined)
  m.move({seated:false})
  const offer=m.instance.near()
  m.close()
  offer.fn()
  assert.equal(m.ctx.focus.owns,false)
  assert.match(m.action(),/08:00–21:00/)
  assert.equal(m.stage.children.length,0)
})

for(const touch of [false,true])test((touch?'Touch':'Keyboard')+' sample, cancel, buy, return and reload',()=>{
  const storage=rewardStorage('street-food')
  const m=market(storage,touch)
  const change=touch?'KeyF':'KeyD'
  const ok=touch?'Mouse0':'KeyJ'
  const more=touch?'Space':'KeyK'
  assert.match(m.action(),/点单/)
  assert.equal(m.pose.visible,false)
  m.tap(ok)
  assert.match(m.instance.status(),/金币不够/)
  m.tap(change)
  assert.match(m.instance.status(),/汽水/)
  m.tap(more)
  assert.match(m.instance.status(),/免费尝一口/)
  m.tap(more)
  assert.deepEqual(m.save,{})
  m.tap(more)
  m.tap(ok)
  assert.equal(m.ctx.balance,5)
  assert.deepEqual(m.save,{stamps:['corner'],orders:{}})
  assert.equal(m.pose.hp,42)
  m.step(130)
  m.tap(ok)
  assert.equal(m.instance.buttons.Space,null)
  m.tap(more)
  assert.match(m.instance.status(),/本摊已盖章/)
  m.tap(change)
  m.tap(ok)
  assert.match(m.instance.status(),/付款 3 金币/)
  m.tap(more)
  assert.equal(m.ctx.balance,5)
  m.tap(ok)
  m.tap(ok)
  assert.equal(m.ctx.balance,2)
  assert.equal(m.pose.hp,51)
  assert.match(m.instance.status(),/恢复 9 生命值/)
  assert.deepEqual(m.save,{stamps:['corner'],orders:{corner:1}})
  m.step(130)
  assert.match(m.action(),/离开/)
  assert.equal(m.pose.visible,true)
  assert.equal(m.pose.yaw,.15)
  assert.equal(m.stage.children.length,0)
  assert.deepEqual(m.instance.buttons,{})
  const later=market(storage,touch)
  later.action()
  assert.match(later.instance.status(),/已点过 1 份/)
  assert.match(later.instance.status(),/本摊已盖章/)
  later.tap(ok)
  assert.match(later.instance.status(),/金币不够/)
  assert.equal(later.ctx.balance,2)
})

for(const file of ['plugin','wallet'])test('failed '+file+' write preserves the sample and defers payment and HP',()=>{
  const storage=rewardStorage('street-food')
  const m=market(storage)
  m.action()
  storage.block(file)
  m.tap('KeyK')
  m.tap('KeyJ')
  assert.match(m.instance.status(),/未保存/)
  assert.equal(storage.open().balance,0)
  assert.deepEqual(m.save,{})
  storage.restore()
  m.tap('KeyJ')
  assert.equal(storage.open().balance,5)
  m.tap('KeyJ')
  m.tap('KeyJ')
  storage.block(file)
  m.tap('KeyJ')
  assert.match(m.instance.status(),/未保存/)
  assert.equal(m.pose.hp,42)
  assert.equal(storage.open().balance,5)
  assert.deepEqual(m.save.orders,{})
  storage.restore()
  m.tap('KeyJ')
  assert.equal(m.pose.hp,51)
  assert.equal(storage.open().balance,2)
  assert.equal(storage.open().receipt,2)
})

test('a stale tab cannot collect the same reward and closing time releases the plate',()=>{
  const storage=rewardStorage('street-food')
  const m=market(storage),other=market(storage)
  for(const shop of [m,other]){
    shop.action()
    shop.tap('KeyK')
    shop.tap('KeyJ')
  }
  assert.match(other.instance.status(),/未保存/)
  assert.equal(storage.open().balance,5)
  m.tap('KeyJ')
  m.tap('KeyJ')
  m.close()
  m.tap('KeyJ')
  assert.equal(storage.open().balance,5)
  assert.equal(m.stage.children.length,0)
  assert.equal(m.ctx.focus.owns,false)
  assert.match(m.messages.at(-1),/收摊/)
})
