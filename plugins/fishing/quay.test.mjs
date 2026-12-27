import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {discover,checkPack} from '../../tools/cities.mjs'

const fixture='cities/quayside/plugins/fishing.json'

test('fishing needs water and valid, distinct casting sites',{skip:!existsSync(fixture)},async t=>{
  const {models,packs}=await discover({choice:'quayside'})
  const [district]=packs
  if(!district.plugins.some(p=>p.id==='fishing'))return t.skip('shoreline disabled')
  const invalid=(mutate,pattern)=>{
    const pack=structuredClone(district)
    mutate(pack)
    assert.throws(()=>checkPack(pack,models),pattern)
  }
  const water=p=>p.settings.find(row=>row.id==='fishing').sites
  invalid(p=>p.map.water=false,/missing capability "water" for fishing/)
  invalid(p=>water(p)[0].yaw=0,/No open water/)
  invalid(p=>water(p)[1].id=water(p)[0].id,/repeated site ID/)
  invalid(p=>water(p)[0].z=34,/outside/)
  invalid(p=>water(p)[0].depth=.4,/1.5/)
  invalid(p=>water(p)[0].script='untested.js',/script/)
})
