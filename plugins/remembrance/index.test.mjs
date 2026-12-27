import assert from 'node:assert/strict'
import {test} from 'node:test'
import {venue} from '../../test/support/venue-sdk.mjs'
import {create as createPlugin} from './index.js'
import {t} from './messages.js'

function create(ctx){
  return createPlugin(Object.assign(ctx,{t}))
}

const layers={'memorial-plaza':{angle:Math.PI,level:29.316,point:(u,b)=>({x:u,z:b}),local:(x,z)=>[x,z]}}
const position={x:0,y:29.316,z:8.731}

test('the offering waits for release, remains visible and reloads as a quiet visit',()=>{
  const early=venue(create,{layers,position})
  assert.match(early.action(),/献一枝/)
  early.step(25)
  early.ctx.focus.end('reset')
  assert.deepEqual(early.save,{})
  assert.match(early.instance.near().text,/献一枝/)
  assert.equal(early.pose.visible,true)

  const v=venue(create,{layers,position})
  v.action()
  v.step(220)
  const captions=[]
  v.instance.draw({
    createLinearGradient:()=>({addColorStop(){}}),
    save(){},restore(){},fillRect(){},fillText(text){captions.push(text)}
  },960,540)
  assert.match(captions[0],/新加坡纪念碑/)
  assert.match(captions[1],/克兰芝纪念园/)
  assert.equal(v.instance.status(),'已献上白兰花')
  assert.deepEqual(v.save,{laid:true})
  assert.match(v.action(),/离开纪念墙/)
  const orchid=v.stage.getObjectByName('White orchid • Singapore Memorial')
  assert.ok(orchid.visible)
  const resumed=venue(create,{layers,position,save:v.save})
  resumed.step()
  assert.ok(resumed.stage.getObjectByName(orchid.name).visible)
  assert.match(resumed.action(),/静思/)
  assert.equal(resumed.instance.state.revisiting,true)
})
