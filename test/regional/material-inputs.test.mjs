import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Texture} from 'three'
import {layer as driving} from '../../cities/singapore/layers/driving-scene.js'
import {layer as swimming} from '../../cities/singapore/layers/pool-basins.js'
import {pools} from '../../cities/singapore/activities/swim/pool-sites.js'
import {roadWeather} from '../../cities/singapore/driving/auto-finish.js'
import {weatherUniforms} from '../../cities/singapore/render/weather.js'

test('a reflection shader cannot fetch the city texture or mutable weather inputs',()=>{
  const world={roadOcclusion:new Texture()}
  const shader={uniforms:{}}
  const weather=weatherUniforms(world),contact=roadWeather(world)
  const art=driving(world)
  const prev=globalThis.document
  globalThis.document={}
  try{art.lighting().bind(shader)}
  finally{if(prev)globalThis.document=prev;else delete globalThis.document}
  assert.deepEqual(shader.uniforms,{})
  assert.deepEqual(Object.keys(contact),['sgNight','sgWet'])
  assert.equal(Reflect.set(contact.sgWet,'value',.4),false)
  const start=weather.sgNight.value
  weather.sgNight.value=.317
  assert.equal(contact.sgNight.value,.317)
  weather.sgNight.value=start
})

test('independent swimmers cannot move a hotel pool or another player’s lanes',()=>{
  const observe=()=>swimming({},{onDispose(){}}).basins[0]
  const first=observe(),second=observe()
  assert.deepEqual(first,second)
  first.origin[0]+=1
  first.sections[0][1]+=1
  assert.deepEqual(second.origin,pools[0].origin)
  assert.deepEqual(second.sections,pools[0].sections)
  assert.notDeepEqual(second,first)
})
