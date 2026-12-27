import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import test from 'node:test'
import {gunzipSync} from 'node:zlib'
import {shippingPlan,checkFairway} from './routes.js'
import {check} from './build.mjs'
import {transitTest} from './test/context.mjs'
import {Survey} from '../../src/engine/survey/data.js'
import {checkLayout} from '../../tools/layout.mjs'
import {layoutMap,settings} from '../../tools/plugins/registry.mjs'
import {fileURLToPath} from 'node:url'

const channel={
  id:'channel',name:'Channel',craft:'ferry',speed:9,dwell:9,
  path:[[0,10],[50,10],[100,30],[100,90],[50,110],[0,110],[-64,79],[-52,22]],
  stops:[{id:'one',name:'One',at:0,x:0,z:0},{id:'two',name:'Two',at:5,x:0,z:120}]
}

test('an enabled transit service needs pier data, and neither beam may hit land',()=>{
  const water=()=>0,land=(x,z)=>Math.abs(x)<4&&z<8?1:-1
  assert.throws(()=>check({config:{}}),/needs a route/)
  assert.throws(()=>shippingPlan([]),/needs a route/)
  assert.throws(()=>shippingPlan([{...channel,dwell:0}]),/boarding/)
  assert.throws(()=>shippingPlan([{...channel,fleet:[]}]),/fleet length/)
  assert.throws(()=>check({config:{routes:[{...channel,stops:channel.stops.map(s=>({...s,builtIn:true}))}]}}),/harbour layer/)
  assert.throws(()=>shippingPlan([{...channel,stops:channel.stops.toReversed()}]),/start/)
  assert.throws(()=>shippingPlan([channel,channel]),/duplicate/)
  const plan=shippingPlan([channel])
  assert.equal(plan.destinations.length,2)
  assert.throws(()=>checkFairway(plan,{map:{water,land}}),/channel reaches land/)
  checkFairway(plan,{map:{water,land:()=>-5}})
})

const hk=new URL('../../cities/hong-kong/',import.meta.url)
test('the authored Victoria Harbour route has walkable piers and arrives through the shared plugin',
  {skip:!existsSync(hk)||!settings(fileURLToPath(hk)).some(row=>row.id==='transit'&&row.enabled)},()=>{
    const load=name=>readFileSync(new URL(name,hk))
    const map=JSON.parse(load('map.json'))
    const bytes=gunzipSync(load('survey.bin.gz'))
    const survey=new Survey(bytes,JSON.parse(load('survey.json')))
    survey.readVectors(bytes)
    const plugins=settings(fileURLToPath(hk)).filter(row=>row.enabled)
    const {routes}=plugins.find(p=>p.id==='transit').config
    const surface=layoutMap({map,plugins,city:{id:'hong-kong'}})
    assert.equal(surface.piers.length,2)
    const without=layoutMap({map,plugins:plugins.filter(row=>row.id!=='transit'),city:{id:'hong-kong'}})
    assert.deepEqual(without.piers,[])
    const space=checkLayout(surface,[],false,survey)
    checkFairway(shippingPlan(routes),space)
    const run=transitTest({
      routes,structures:space.map.piers,water:space.map.water,
      ground:space.map.ground,land:space.map.land
    })
    const route=routes[0],start=route.stops[0],next=route.stops[1]
    const pier=space.map.piers[0]
    const [x,y,z]=pier.point(pier.length-.28)
    assert.ok(Math.hypot(x-start.x,z-start.z)>4.3)
    Object.assign(run.player,{x,y,z})
    run.tick(.1)
    assert.match(run.api.near().text,/搭乘维港渡轮/)
    run.api.near().fn()
    run.tick(2.5)
    assert.match(run.api.near().text,/直接到站 · 中环码头/)
    run.api.near().fn()
    assert.equal(run.player.x,next.x)
    assert.equal(run.player.z,next.z)
    assert.equal(run.player.visible,true)
    assert.equal(run.store.crossing.to,next.id)
    assert.equal(run.refreshes,1)
  })
