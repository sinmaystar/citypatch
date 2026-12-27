import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {checkPluginLayout,removalSet,settings} from '../../tools/plugins/registry.mjs'
import {checkPack,discover} from '../../tools/cities.mjs'
import {Survey} from '../../src/engine/survey/data.js'
import {districtSpace} from '../../src/engine/district.js'
import {standingHeight} from '../../src/engine/arrivals.js'
import {Player} from '../../src/client/player.js'
import {waterEntry} from '../../plugins/diving/arrival.js'

const folder='cities/hong-kong/'
const read=name=>JSON.parse(readFileSync(folder+name+'.json'))
const map=read('map'),city=read('city'),survey=read('survey')
const bytes=gunzipSync(readFileSync(folder+'survey.bin.gz'))
const data=new Survey(bytes,survey)
data.readVectors(bytes)
const space=districtSpace(map,data)

test('Victoria Harbour arrival targets the surface in both preflight and live travel',()=>{
  const {config,sites}=read('plugins/diving')
  const player=Object.assign(Object.create(Player.prototype),{space,plugins:{canFloat:()=>true}})
  const check=site=>checkPluginLayout({city,map,survey,placements:[],plugins:[{id:'diving',sites:[site],config}]},space)
  for(const site of [...sites,{id:'open',name:'Open water',x:337.625,z:3340.875}]){
    const point=waterEntry(site,space.map.water)
    assert(standingHeight(space,point)<-5)
    check(site)
    if(site.id==='harbour-buoy'){
      assert(standingHeight(space,point)>-10,'show the seabed on first entry')
      const bridge=space.block(site.x,site.z,1.5,1.5,.2,.8)
      assert.throws(()=>check(site),/expected clear open water/)
      bridge.disabled=true
      check(site)
    }
    assert.deepEqual(player.resolveLanding(point),point)
    player.plugins.canFloat=()=>false
    assert.equal(player.resolveLanding(point),undefined)
    player.plugins.canFloat=()=>true
    assert.throws(()=>check({...site,entryLevel:3}),/expected clear open water/)
    const box=space.block(point.x,point.z,1,1,-1,2)
    assert.equal(player.resolveLanding(point),undefined)
    assert.throws(()=>check(site),/expected clear open water/)
    box.disabled=true
  }
  assert.throws(()=>check({...map.spawn,id:'shore'}),/expected clear open water/)
})

test('an upper floor needs support and a standing player needs space',()=>{
  const {x,z}=map.spawn,y=standingHeight(space,{x,z})
  const check=height=>checkPluginLayout({city,map,survey,placements:[],
    plugins:[{id:'swimming',config:{},sites:[{x,z,id:'ledge',name:'Ledge',raw:true,y:height}]}]},space)
  check(y)
  assert.throws(()=>check(y+30),/swimming.json.*ledge.*unsupported elevation/)
  const slab=space.block(x,z,2,2,y+29,y+30)
  check(y+30)
  const wall=space.block(x,z,1,1,y+30,y+34)
  assert.throws(()=>check(y+30),/obstructed/)
  slab.disabled=wall.disabled=true
})

test('the mooring cannot silently strand the player without surface swimming',async()=>{
  const rows=settings(folder)
  assert(removalSet(rows,['swimming']).includes('diving'))
  const {packs,models}=await discover({choice:city.id})
  const pack=packs[0]
  pack.settings.find(row=>row.id==='swimming').enabled=false
  assert.throws(()=>checkPack(pack,models,null,bytes),/plugins[/]diving.json.*requires swimming/)
})
