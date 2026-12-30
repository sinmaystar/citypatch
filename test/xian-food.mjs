import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {CityKit} from '../src/models/structures/kit.js'
import {marketCart} from '../cities/xian/life/market-cart.js'
import {Cook,aroma} from '../src/models/structures/cook.js'
import {porcelain,riceCakes} from '../cities/xian/life/ware.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/crowd-actors.js'
import {create} from '../plugins/street-food/index.js'
import settings from '../cities/xian/plugins/street-food.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

// A plated snack cools. The boiling pot keeps running until closing.
for(const steady of [false,true]){
  const frame=new Group()
  const heat=aroma(frame,{steady})
  heat(2,2)
  assert.ok(frame.children[0].visible)
  heat(33,2)
  assert.equal(frame.children[0].visible,steady)
  heat(-1,2)
  assert.ok(!frame.children[0].visible)
}

// Check the hollow stack and the tray from directly above the counter.
for(const coarse of [false,true]){
  const k=new Cook(128)
  porcelain(k,k.rng,coarse)
  riceCakes(k,k.rng,coarse)
  const mesh=k.put(new Group(),'Counter')
  assert.ok(k.ix.length/3<(coarse?3300:20000))
  const down=(x,z)=>new Raycaster(new Vector3(x,1.6,z),new Vector3(0,-1,0),0,1)
    .intersectObject(mesh)[0]?.point.y
  const inside=down(.141,-.42)
  assert.ok(inside>.97&&inside<1.034)
  if(!coarse){
    assert.ok(down(.217,-.42)>1.055,'missing glazed rim')
    assert.ok(down(.195,-.42)>inside+.023,'solid lid over serving bowl')
  }
  // The three-centimetre cakes stay on the same steel tray in both views.
  for(const z of [-.763,-.648,-.533])for(let i=0;i<7;i++){
    const x=-1.099+.105*i
    assert.ok(down(x,z)>1.073&&down(x,z)<1.081)
    assert.ok(down(x-.034,z)<1.046)
  }
  mesh.geometry.dispose()
}

// The caster rims bear on the ground. A shopper can look through the
// window and past the two insulated urns, with space for the cook.
{
  const body=new CityKit(),bulbs=new CityKit()
  marketCart(body,bulbs)
  const root=new Group()
  const mesh=body.put(root,'Cart')
  const bounds=mesh.geometry.boundingBox
  assert.ok(bounds.min.y>-.003&&bounds.max.y<=2.64)
  const up=new Vector3(0,1,0),across=new Vector3(0,0,1)
  const hit=(x,y,z,d,far)=>new Raycaster(new Vector3(x,y,z),d,0,far)
    .intersectObject(mesh)[0]?.point
  for(const x of [-1.127,1.127])for(const z of [-.746,.759]){
    assert.ok(Math.abs(hit(x,-.03,z,up,.12)?.y)<.003)
  }
  for(const x of [-.93,0,.83]){
    assert.ok(hit(x,.51,-1,across,.14))
    assert.ok(hit(x,2.24,-1,across,.14))
    assert.equal(hit(x,1.583,-1.26,across,2.19),undefined)
    assert.ok(hit(x,1.61,0,up,1.04)?.y>1.98)
  }
  assert.equal(hit(0,.928,-.035,up,1.04),undefined)
  mesh.geometry.dispose()
}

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
