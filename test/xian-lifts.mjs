import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {V} from '../src/engine/math.js'
import {onFoot} from '../src/client/on-foot.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/lift-landings.js'
import {levels as joyLevels,lift as joyLift} from '../cities/xian/joy/decks.js'
import {slope} from '../cities/xian/mall/layout.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {create} from '../plugins/lifts/index.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {hotelWalk} from './support/xian-bell-hotel.mjs'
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

const joy=settings.config.banks.find(b=>b.name==='曲江大悦城')
assert.deepEqual(joy.stops.map(p=>p.level),[1,2,3,4])
for(const stop of joy.stops){
  assert.deepEqual(stop.door,[joyLift.x,joyLift.z+joyLift.d/2])
  pos.copy(stop)
  g.t+=3
  play.reset()
  assert.equal(space.move(pos,0,0,.378,1.87,.19,'pedestrian'),false)
  assert(Math.abs(space.ground(pos.x,pos.z,pos.y+.16)-pos.y)<.018)
  assert.equal(space.map.enclosed(pos),true)
  const levels=joy.stops.filter(q=>q!==stop)
  if(stop.level===1)levels.reverse()
  for(const to of levels){
    pos.copy(stop)
    g.t+=3
    play.reset()
    play.near()
    const i=levels.indexOf(to)
    for(let j=0;j<i;j++)play.actions()[0].run()
    assert.ok(play.near().text.includes(to.name))
    play.near().fn()
    assert(focus)
    for(let j=0;j<46&&focus;j++){g.t+=.05;play.update()}
    assert(!focus&&hypot(pos.x-to.x,pos.y-to.y,pos.z-to.z)<.012)
  }
}
console.log('Joy City lift 4, all twelve directions')

const kaiyuan=settings.config.banks.find(b=>b.stops.some(s=>s.short==='开元商城'))
assert.deepEqual(kaiyuan.stops.map(p=>p.level),[1,5])
const hotel=settings.config.banks.find(b=>b.stops.some(s=>s.short==='钟楼饭店'))
assert.deepEqual(hotel.stops.map(p=>p.level),[1,8])
hotelWalk(space,hotel.stops)
for(const {stops} of [kaiyuan,hotel])for(const [i,stop] of stops.entries()){
  pos.copy(stop)
  assert.ok(!space.move(pos,0,0,.38,1.8,.18))
  assert.ok(abs(space.height(pos.x,pos.z,pos.y+.16)-stop.y)<.02)
  assert.ok(abs(space.ground(pos.x,pos.z,pos.y+.16)-stop.y)<.02)
  assert.equal(space.map.enclosed(pos),i===0)
  g.t+=2
  play.reset()
  assert.equal(play.near().text,stop.button)
  play.near().fn()
  assert.ok(focus)
  for(let j=0;j<46&&focus;j++){g.t+=.05;play.update()}
  const to=stops[1-i]
  assert.ok(!focus&&hypot(pos.x-to.x,pos.y-to.y,pos.z-to.z)<.012)
}
for(const compact of [true,false]){
  const crowd=pedestrians(data,compact)
  const eye={x:-18.51,y:440.2859,z:102.04}
  const gallery=()=>data.life.walkers.filter(a=>a.route.deck?.subject&&a.z>88&&a.z<118&&a.y>440)
  let photographs=0
  for(let i=0;i<66;i++){
    crowd.update(.236*i,eye,18.9)
    for(const a of gallery()){
      if(a.photo)photographs++
      assert.ok(abs(a.y-space.ground(a.x,a.z,a.y+.23))<.009,'floating camera')
      assert.ok(!space.move({x:a.x,y:a.y,z:a.z},0,0,.34,1.7,.15))
    }
  }
  assert.ok(gallery().length>=2&&photographs>0,'expected visitors on the viewing terrace')
  crowd.update(21,eye,.55)
  assert.equal(gallery().length,0)
}

let trips=0
for(const f of [...runs,...data.joy.site.runs]){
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
assert.equal(trips,52)
console.log('26 escalator lanes carry standing riders at 20 and 60 Hz')
assert.equal(bank.sample({x:145,z:3995.04,y:419},g.t),undefined)
assert.equal(bank.sample({x:79,z:3985,y:446},g.t),undefined)

for(const path of data.life.paths.filter(f=>f.belt)){
  const [x,z]=path.belt.speed>0?path.to:path.from
  pos.set(x,path.height(x),z)
  for(let leg=path.next();!leg.belt;leg=leg.next()){
    const [u,v]=leg.to
    const n=Math.ceil(hypot(u-pos.x,v-pos.z)/.12)
    const dx=(u-pos.x)/n,dz=(v-pos.z)/n
    for(let i=0;i<n;i++){
      assert(!space.move(pos,dx,dz,.375,1.86,.17,'pedestrian'),'landing blocked at '+pos.toArray())
      assert(abs(space.ground(pos.x,pos.z,pos.y+.17)-pos.y)<.021,'gap at '+pos.toArray())
    }
  }
}
for(const [x,z,low,high,count] of [
  [19,3967,landings[0].y,landings[8].y,16],
  [98,3967,landings[2].y,landings[7].y,2],
  [1371.5,4687,joyLevels[1],joyLevels[4],6],
  [1353,4776,joyLevels[0],joyLevels[1],2]
]){
  const visitors=pedestrians(data,true)
  const player={x,y:x>1000?joyLevels[1]:landings[2].y,z}
  visitors.update(0,player,16.9,0)
  const {walkers}=data.life
  const rider=walkers.find(f=>f.route.deck?.belt&&hypot(f.x-x,f.z-z)<28)
  assert(rider,'no riders at '+x)
  walkers.splice(0,walkers.length,rider)
  const lanes=new Set()
  let lower=false,upper=false
  for(let i=1;i<6800;i++){
    const {x,y,z,phase}=rider
    visitors.update(i/10,player,16.9,0)
    assert(hypot(rider.x-x,rider.y-y,rider.z-z)<.19,'jump at '+[x,y,z])
    const f=rider.route.deck.belt
    if(rider.carried){
      assert((rider.x-x)*f.speed>0,'wrong direction at '+[x,y,z])
      assert.equal(phase,rider.phase)
      lanes.add(f)
    }
    if(abs(rider.y-low)<.05)lower=true
    if(abs(rider.y-high)<.05)upper=true
  }
  assert(lower&&upper,'shopper stuck at '+[rider.x,rider.y,rider.z])
  assert.equal(lanes.size,count)
}
console.log('Shoppers ride and walk back via all 26 lanes')
play.dispose()
for(const fn of dispose)fn()
assert(!mall.powered&&!data.joy.powered)
assert.equal(mall.carY,undefined)
