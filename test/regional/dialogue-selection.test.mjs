import assert from 'node:assert/strict'
import test from 'node:test'
import {discover} from '../../tools/cities.mjs'
import {resolvePlan} from '../../tools/plugins/registry.mjs'

test('terminal dialogue cannot recommend a service missing from this edition',async()=>{
  const {playable:[city],scenes}=await discover({choice:'singapore'})
  const row=city.settings.find(row=>row.id==='encounters')
  assert(row?.enabled,'The terminal dialogue fixture needs encounters')
  const {layers}=scenes.get(city.city.id)
  const available=new Set(city.plugins.flatMap(plugin=>plugin.requires))
  const selected=city.settings.map(entry=>({...structuredClone(entry),enabled:entry.id===row.id}))
  const [alone]=resolvePlan(selected,{city:city.city.id,map:city.map,layers,available})
  const mask=/skytrain|机场轻轨|機場輕軌|空中列车|空中列車/i
  assert.doesNotMatch(JSON.stringify(alone.config),mask)
  for(const table of Object.values(alone.labels.tables))assert.doesNotMatch(JSON.stringify(table),mask)
  const all=city.plugins.find(p=>p.id==='encounters')
  if(city.plugins.some(p=>p.id==='skytrain')){
    assert.match(JSON.stringify(all.labels.tables.en),mask)
    assert.doesNotMatch(JSON.stringify(all.config),/linePlugins/)
  }
})
