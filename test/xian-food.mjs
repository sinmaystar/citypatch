import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/crowd-actors.js'
import {create} from '../plugins/street-food/index.js'
import settings from '../cities/xian/plugins/street-food.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const {data}=layout
const space=layout.createSpace(map)
const {stalls,trading}=data.life
const player={},focus={start(site){this.counter=site.id}}
const food=create({
  ...settings,player,focus,available:true,t:key=>key,save:{read(){return {}}},
  layers:{'crowd-actors':layer({data})}
})

assert.deepEqual(new Set(settings.sites.map(s=>s.id)),new Set(stalls.map(s=>s.id)))
for(const {x,z,id,hours,yaw} of settings.sites){
  const stall=stalls.find(s=>s.id===id)
  const pad=n=>String(n).padStart(2,'0')
  const time=hour=>pad(Math.floor(hour))+':'+pad(Math.round(hour*60)%60)
  assert.equal(hours,time(stall.start)+'–'+time(stall.end))
  assert.ok(Math.cos(yaw-stall.yaw)<-.99,id+' must face the cook')
  const y=space.height(x,z)
  Object.assign(player,{x,y,z,yaw})
  assert.equal(space.move(player,0,0,.4,1.84,.18),false,id)
  trading(player,stall.start-.01)
  assert.equal(food.near().text,'closed',id)
  trading(player,stall.start)
  const offer=food.near()
  assert.equal(offer.text,'order',id)
  offer.fn()
  assert.equal(focus.counter,id)
  player.y=y+3
  assert.equal(food.near(),undefined,id+' can serve through an upper floor')
  player.y=y
  trading(player,stall.end)
  assert.equal(food.near().text,'closed',id)
}
console.log('Xi’an stall approaches, trading hours and service at street level')
