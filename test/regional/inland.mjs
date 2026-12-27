import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {discover,checkPack} from '../../tools/cities.mjs'
import {Survey} from '../../src/engine/survey/data.js'
import {castPoint} from '../../plugins/fishing/sites.js'

// Keep the map, capabilities and plugin settings intact. Move only the cast.
// The body of water elsewhere in the same survey must not make this valid.
export function rejectInland(city,longitude,latitude){
  test(city+' rejects a surveyed mountain as a fishing site',async()=>{
    const {packs,scenes,surveys,models}=await discover({choice:city})
    const pack=packs[0],bytes=gunzipSync(surveys.get(city))
    const survey=new Survey(bytes,pack.survey)
    const site=pack.settings.find(p=>p.id==='fishing').sites[0]
    const {x,z}=survey.project(longitude,latitude)
    const land=(x,z)=>survey.land(x,z)
    assert.ok(land(x,z)>70)
    const open={water:{level:()=>0,vessels:()=>[]},terrain:{land,ground:land,blocked:()=>false}}
    assert.equal(castPoint(open,{x,z,y:land(x,z),yaw:site.yaw},null),null)
    Object.assign(site,{x,z})
    assert.throws(()=>checkPack(pack,models,scenes.get(city),bytes),error=>
      error.message.includes('cities/'+city+'/plugins/fishing.json')&&
      error.message.includes(site.id)&&error.message.includes('No open water for a cast'))
  })
}
