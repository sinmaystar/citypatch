import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {V} from '../src/engine/math.js'
import {onFoot} from '../src/client/on-foot.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/lift-landings.js'
import {slope} from '../cities/xian/mall/layout.js'
import {create} from '../plugins/lifts/index.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import settings from '../cities/xian/plugins/lifts.json' with {type:'json'}

const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=layout.createSpace(map)
const {data}=layout
const {mall}=data
const dispose=[]
const bank=layer(space.map,{onDispose:f=>dispose.push(f)})
const {landings}=bank.banks[0]
const {runs}=mall.tiles.values().next().value
const {abs,hypot}=Math
const controls={keys:new Set(),taps:new Set()}
const pos=V(),g={space,p:pos,vel:V(),t:141,yaw:0,face:0,audio:{play(){}}}
let focus=false
const play=create({
  get player(){return pos},get available(){return !focus},get time(){return g.t},
  config:settings.config,layers:{'lift-landings':bank},notify(){},camera:{cut(){}},
  sound:Object.assign(()=>{},{pulse(){}}),
  avatar:{settle(){},pose({position}){pos.copy(position)}},
  focus:{
    start(order){focus=true;play.enter(order)},
    end(){if(play.exit('leave')!==false)focus=false}
  }
})
g.plugins={movement:()=>({}),emit(){},canFloat:()=>false,
  contact(_,body,dt){return Object.assign(body,play.contact(body,dt))}}
assert.equal(landings.length,9)
for(const stop of landings){
  pos.copy(stop)
  assert.equal(space.move(pos,0,0,.34,1.77,.45,'pedestrian'),false)
  assert(abs(space.ground(pos.x,pos.z,pos.y+.39)-pos.y)<.025)
  play.contact({grounded:true,type:'pedestrian',position:pos},1/60)
  assert.equal(mall.carY,stop.y)
}
for(let j=0;j<landings.length-1;j++){
  g.t+=1
  pos.copy(landings[2])
  const targets=landings.filter((_,i)=>i!==2)
  play.reset()
  for(let i=0;i<j;i++)play.actions()[0].run()
  const to=targets[j]
  play.near().fn()
  assert(focus)
  for(let i=0;i<46&&focus;i++){g.t+=.05;play.update()}
  assert(!focus)
  assert(hypot(pos.x-to.x,pos.y-to.y,pos.z-to.z)<.012,'lift exit '+to.level)
}
console.log('Xiaozhai glass lift, basement levels and seven public floors')

let trips=0
for(const f of runs){
  if(f.stairs)continue
  const up=f.speed>0
  const start=up?f.start+.27:f.end-.27,target=up?f.end:f.start
  for(const hz of [20,60]){
    pos.set(start,slope(f,start),f.z)
    g.vel.set(0,0,0)
    const duration=abs((target-start)/f.speed)
    for(let i=0;i<Math.ceil(duration*hz);i++){
      g.t+=1/hz
      const prev=pos.x
      onFoot(g,1/hz,controls)
      assert(abs(pos.z-f.z)<.005,'shifted off centre')
      assert(abs(pos.y-slope(f,pos.x))<.022,'lost the tread')
      assert(abs(pos.x-prev)<=abs(f.speed)/hz+.001)
      if(abs(pos.x-target)>.02)assert(g.support,'no foot support at '+pos.toArray())
    }
    assert(abs(target-pos.x)<.013,'stalled at '+pos.toArray())
    assert(abs(pos.y-(up?f.b:f.a))<.021,'wrong floor')
    trips++
  }
}
assert.equal(trips,36)
console.log('18 escalator lanes carry standing riders at 20 and 60 Hz')
assert.equal(bank.sample({x:145,z:3995.04,y:419},g.t),undefined)
assert.equal(bank.sample({x:79,z:3985,y:446},g.t),undefined)
play.dispose()
for(const fn of dispose)fn()
assert(!mall.powered)
assert.equal(mall.carY,undefined)
