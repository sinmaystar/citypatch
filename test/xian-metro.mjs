// Fixed-step diagnostics on the shipped survey. The browser journey lives
// in tools/verification/regions/xian/xian-metro.mjs.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import plan from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/rail.js'
import settings from '../cities/xian/plugins/rail.json' with {type:'json'}
import {networkOf,connected,across,along,CAR,centre,DOORS,railPoint} from '../plugins/rail/network.js'
import {services,carriage} from '../plugins/rail/service.js'
import {itinerary} from '../plugins/rail/journey.js'
import {installCanvas,harness} from '../plugins/rail/sdk-fixture.mjs'

const {abs,hypot,sin,cos}=Math
const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=layout.createSpace(plan)
const dispose=[]
const geometry=layer(space.map,{onDispose:callback=>dispose.push(callback)})
const config=settings.config??{}
const network=networkOf(geometry,config)
services(network)
installCanvas()
const h=harness(geometry,config)
const {plugin,player,tick,tap}=h
const at=code=>network.codes.get(code)
let entrances=0,rides=0,transfers=0

function enter(q,exit){
  h.place(q.entrance)
  h.ctx.navigation.mark(exit?.entrance)
  tick(1)
  tap()
  tick(.3)
  assert.equal(plugin.state?.station,q.code)
  assert.equal(plugin.state.phase,'platform')
}

function inspectStreet(q){
  for(const p of q.gates){
    const tag=q.code+' exit '+p.ref
    assert(hypot(p.x-q.x,p.z-q.z)<500,tag+' too far from its platform')
    assert.equal(network.entry(p)?.code,q.code,tag)
    if(q.code==='307'&&p.ref==='F'){
      const x=p.x+4.6*sin(p.yaw),z=p.z-4.6*cos(p.yaw)
      assert(hypot(x+19.75,z-4079.625)<.126,tag+' stair misses surveyed entrance')
    }
    assert.equal(network.entry({...p,y:p.y+5}),undefined,tag)
    assert(abs(space.ground(p.x,p.z,p.y+.3)-p.y)<.03,tag+' height')
    if(p.indoor){
      h.place(p)
      tick(1)
      tap()
      tick(.3)
      assert.equal(plugin.state?.station,q.code,tag+' indoor access')
      tap('Space')
      assert.equal(plugin.state,null)
      assert(hypot(player.x-p.x,player.y-p.y,player.z-p.z)<.05,tag+' return to concourse')
    }
    const back=p.indoor?space.trace({x:p.x,y:p.y+1.22,z:p.z},
      {x:sin(p.yaw),y:0,z:-cos(p.yaw)},9):8
    assert(back>=1.87&&back<=8.2,tag+' missing door at '+back)
    for(let k=-5;k<=(p.indoor?back-.38:4);k+=.5){
      const x=p.x+k*sin(p.yaw),z=p.z-k*cos(p.yaw)
      const y=space.height(x,z,p.y+.36)
      assert(!space.move({x,y,z},0,0,.34,1.8,.19),tag+' approach at '+k)
    }
    const x=p.x+back*sin(p.yaw),z=p.z-back*cos(p.yaw)
    assert(space.move({x,y:p.y,z},0,0,.34,1.8,.19),tag+' entrance back')
    entrances++
  }
}

function checkDoors(q,dir){
  const {route}=q
  for(let j=0;j<route.count;j++){
    const body=carriage({s:q.d,dir,service:{route},speed:0},j)
    assert(abs(body.y-q.y)<.03,q.code+' deck height')
    assert(abs(along(q,body)-dir*(centre(route)-j)*CAR)<.08,q.code+' stopping position')
    for(const door of DOORS){
      const [x,,z]=railPoint(body,1.6,door)
      const gap=abs(across(q,{x,z}))-q.edge
      assert(gap>.06&&gap<.18,q.code+' door clearance '+gap)
    }
  }
}

function ride(q,next,dir){
  enter(q,next)
  tap()
  for(let i=0;i<140&&plugin.state.phase!=='aboard';i++)tick(.1)
  assert.equal(plugin.state.phase,'aboard',q.code)
  assert.equal(plugin.state.dir,dir)
  assert.equal(plugin.state.nextStation,next.code)
  tick(plugin.state.departIn+5)
  assert(plugin.state.speed>2&&plugin.state.doors===0)
  tap()
  assert.equal(plugin.state.station,next.code)
  assert.equal(plugin.state.phase,'platform')
  assert(abs(next.y-player.y)<.06)
  tap('Space')
  assert.equal(plugin.state,null)
  assert(hypot(player.x-next.entrance.x,player.z-next.entrance.z)<.05)
  assert.equal(h.saved.lastStation,next.code)
  assert.equal(h.saved.rides,++rides)
}

for(const line of network.lines){
  for(let d=0;d<line.length;d+=2){
    const a=line.at(d),b=line.at(d+2)
    assert(abs(a.pitch)<.0361,line.id+' grade at '+d)
    assert(abs(hypot(a.x-b.x,a.z-b.z)-2)<.015,line.id+' chord at '+d)
    assert(abs(sin(b.yaw-a.yaw))<.03,line.id+' curve at '+d)
    if(line.tunnel(d))assert(layout.data.land(a.x,a.z)-a.y>9,line.id+' cover at '+d)
  }
  if(line.loopEnd){
    const a=line.at(0),b=line.at(line.length)
    assert(hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.03,'ring join')
    assert(abs(sin(a.yaw-b.yaw))<.001,'ring heading')
    for(const direction of [['801','837'],['837','801']]){
      const [from,to]=direction.map(at)
      const leg=itinerary(network,from,to)
      assert.equal(leg.count,1)
      assert(leg.legs[0].train.loop)
    }
  }
  for(const q of line.stations){
    inspectStreet(q)
    for(const dir of [1,-1]){
      checkDoors(q,dir)
      const destination=connected(q,dir,!!line.loopEnd)
      if(destination)ride(q,destination,dir)
    }
    if(q.other){
      enter(q)
      tap('KeyR')
      assert.equal(plugin.state.station,q.other.code)
      assert.equal(plugin.state.phase,'platform')
      tap('Space')
      transfers++
    }
  }
}
const trip=itinerary(network,at('213'),at('120'))
assert.deepEqual(trip.legs.map(l=>[l.from.local,l.to.local]),[['钟楼','北大街'],['北大街','洒金桥']])
const airport=itinerary(network,at('213'),at('1402'))
assert.deepEqual(airport.legs.map(l=>[l.from.code,l.to.code]),[['213','203'],['1410','1402']])
assert.equal(network.stations.length,285)
assert.equal(network.lines.length,12)
assert.equal(transfers,74)
assert.equal(rides,548)
plugin.dispose()
for(const fn of dispose)fn()
console.log('Xi’an Metro',{entrances,rides,transfers,stops:network.stations.length})
