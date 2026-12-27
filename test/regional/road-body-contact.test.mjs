import assert from 'node:assert/strict'
import {test} from 'node:test'
import {physicsTools,vehicleTools} from '../../src/client/world-queries.js'
import {mountPlugins} from '../../src/engine/plugins.js'
import {bodyOf as cycleBody} from '../../plugins/cycling/motion.js'
import {create} from '../../plugins/traffic/index.js'
import {roadFixture} from '../../plugins/traffic/test-rig.mjs'

test('registered cycling hulls reach traffic and arbitrary model names take the same path',t=>{
  function scenario(kind,{waterborne=false,registered=true,impactRetention}={}){
    const rig=roadFixture(create),{traffic,player,context,step}=rig
    const [npc]=traffic.bodies(player.x,player.z,400)
    const position={...npc.position,z:npc.position.z+npc.length*.5+.5}
    const input=cycleBody({id:'same-id',kind:'bike',p:position,yaw:npc.yaw,speed:12})
    input.kind=kind
    Object.assign(input.spec,{waterborne,impactRetention})
    const vehicles=[],g={vehicles,space:{map:{},cells:new Map(),vehicles}}
    const driver={},cleanup=()=>{}
    let sampled
    g.plugins=mountPlugins([{id:'traffic'}],(_plugin,focus)=>{
      context.vehicles=vehicleTools(g,[],cleanup,focus)
      context.physics.hullBlocked=physicsTools(g,focus,cleanup).hullBlocked
      return {api:{...traffic,contact(body){sampled=body;return traffic.contact(body)}}}
    },{player:()=>player})
    const collider=registered?vehicleTools(g,[],cleanup,driver).add(input):null
    const {position:after,yaw,speed,hit}=physicsTools(g,driver,cleanup).contact(input,.016)
    const shape=[sampled.width,sampled.length,sampled.height,sampled.sections.length]
    Object.assign(position,after)
    collider?.update({position,yaw,speed})
    const path=[]
    for(let i=0;i<30;i++){
      step()
      const body=traffic.bodies(player.x,player.z,400).find(v=>v.id===npc.id)
      path.push([body.position,body.yaw,body.speed])
    }
    g.plugins.dispose()
    return {after,yaw,speed,hit,shape,path}
  }
  const driven=scenario('bike')
  assert.deepEqual(driven.shape,[.68,1.868,1.105,3])
  assert.ok(driven.hit>0&&driven.speed<12)
  assert.deepEqual(scenario('delivery-cycle'),driven)
  assert.deepEqual(scenario('plane'),driven)
  assert.deepEqual(scenario('tank'),driven)
  const retained=scenario('test-hull',{impactRetention:.42})
  assert.equal(retained.speed,12*.42)
  const water=scenario('harbour-canoe',{waterborne:true})
  assert.equal(water.hit,undefined)
  assert.equal(water.speed,12)
  assert.deepEqual(water,scenario('watercraft',{waterborne:true,registered:false}))
  assert.notDeepEqual(driven.path,water.path)
  t.diagnostic(JSON.stringify({cyclingShape:driven.shape,impact:driven.hit,landSpeed:driven.speed,
    configuredSpeed:retained.speed,waterSpeed:water.speed,matchedTicks:driven.path.length}))
})
