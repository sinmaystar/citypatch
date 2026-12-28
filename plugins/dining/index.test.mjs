import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {canvasDocument,venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t} from './messages.js'

function create(ctx){
  ctx.t=t
  ctx.city={name:'Singapore'}
  return createPlugin(ctx)
}

test('the diner can cancel before service, then pay on delivery and taste the meal',t=>{
  canvasDocument(t)
  const table={id:1,x:14,y:5.2,z:19,yaw:0,type:0,busy:false}
  const position={x:table.x,y:table.y,z:table.z-.72}
  const render=[],occupied=[]
  const layers={'river-tables':{
    tables:[table],setting:()=>new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),
    occupied:()=>occupied,staff:()=>[],showFurnishing:(id,visible)=>render.push([id,visible])
  }}
  const v=venue(create,{layers,position,coins:20,touch:true})
  const [arrival]=v.instance.destinations
  assert.equal(arrival.name,'河畔餐桌')
  const gap=Math.hypot(arrival.x-table.x,arrival.z-table.z)
  assert.ok(gap>1.3&&gap<2.26,'stand behind the solid chair, in reach of the table')
  v.move(arrival)
  assert.equal(v.instance.near().text,'河畔入座 · 免费冰茶')
  v.move({...position,y:position.y+3})
  assert.equal(v.instance.near(),undefined)
  v.move(position)
  occupied.push(1)
  assert.equal(v.instance.near(),undefined)
  occupied.pop()
  assert.match(v.action(),/免费冰茶/)
  assert.equal(v.instance.buttons.KeyF,'选菜')
  v.step(20,{tap:'KeyF'})
  assert.equal(v.instance.state.index,1)
  assert.equal(v.step(1,{tap:'Mouse0'}).phase,'serving')
  assert.equal(v.ctx.balance,20)
  assert.match(v.action(),/取消订单/)
  assert.equal(v.ctx.balance,20)
  assert.equal(v.pose.hp,42)
  assert.deepEqual(render,[[1,false],[1,true]])

  v.action()
  v.step(20)
  v.step(1,{tap:'Mouse0'})
  assert.equal(v.step(60).phase,'serving')
  assert.equal(v.instance.buttons.KeyE,'取消')
  assert.equal(v.ctx.balance,20)
  assert.equal(v.step(42).phase,'served')
  assert.equal(v.instance.buttons.KeyE,'离席')
  assert.equal(v.ctx.balance,14)
  assert.equal(v.pose.hp,66)
  assert.equal(v.instance.buttons.Mouse0,'用餐')
  v.step(30)
  assert.equal(v.step(195,{tap:'Mouse0'}).phase,'finished')
  assert.match(v.action(),/离席/)
  assert.equal(v.pose.visible,true)
  assert.deepEqual([v.pose.x,v.pose.y,v.pose.z],[position.x,position.y,position.z])
})
