import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {delta,bearing} from '../src/engine/math.js'
import {runFlight} from '../plugins/flight/support.mjs'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {strips} from '../cities/xian/airport/layout.js'
import {lamps} from '../cities/xian/airport/lights.js'
import description from '../cities/xian/survey.json' with {type:'json'}
import settings from '../cities/xian/plugins/flight.json' with {type:'json'}

const {abs,hypot,max,min}=Math
const {config,sites}=settings
const surface=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),description)
const {data}=surface
const map={...surface,walls:data.walls,base:f=>data.base(f),
  cover:(x,z)=>data.cover(x,z),inside:(x,z)=>data.inside(x,z)}

for(const f of strips){
  let prev
  for(let d=0;d<=f.length;d+=4){
    const [x,z]=f.point(d,0),y=map.ground(x,z)
    const h=data.grade(x,z)
    if(prev!==undefined)assert(abs(h-prev)<.023,f.name+' uneven runway at '+d)
    assert(abs(y-h-.065)<.012,f.name+' runway blocked at '+[d,x,z,h,y])
    prev=h
  }
  if(f.heights){
    for(const i of [0,1])assert(abs(map.land(...f.point(i*f.length,0))-f.heights[i])<.012)
  }
}
assert.equal(strips.length,4)
const {points,light,direction}=lamps(data)
assert.equal(points.length,light.length)
assert.equal(points.length*2,direction.length*3)
assert(light.every(Number.isFinite))
assert(points.every(Number.isFinite))
for(let i=0;i<points.length;i+=3){
  const [x,y,z]=points.slice(i,i+3)
  assert(y>map.land(x,z))
}
for(const sign of data.airfield.signs){
  assert(map.inside(sign.x,sign.z))
  assert(!map.inside(...sign.stop))
}
assert(data.airfield.signs.some(s=>s.strip==='05L-23R'&&s.ref==='A9'))
console.log(points.length/3,'airfield lamps and',data.airfield.signs.length,'holding positions')
for(const {x,z,y} of [...config.home,...sites]){
  assert(abs(map.ground(x,z)-y)<.002,'airframe misses ground '+[x,z,y,map.ground(x,z)])
  assert(!map.inside(x,z))
}
console.log('Four continuous airstrips, six surveyed threshold heights, three aircraft stands')

function exercise(slot,hz){
  const session=runFlight({config,sites,spawn:sites[0],map,hz,city:'xian'})
  const {step,move,player}=session
  step('KeyE')
  move(1)
  for(let i=0;i<slot;i++){step('KeyR');move(1)}
  assert.equal(session.flight.active,config.home[slot].name)
  assert.equal(session.flight.armed,false)
  move(3,'KeyW')
  assert.equal(session.flight.mode,'fly')
  if(slot===0){
    const bell={x:-61,z:-1}
    const mountain={x:210,z:46600}
    let ridge=0,high=0,metres=0,goal=bell
    for(let i=0;i<455*hz;i++){
      const a=session.flight,p=a.position
      const turn=delta(a.yaw,bearing(p,goal))
      const q=step('ShiftLeft',high<4290&&'Space',abs(turn)>.016&&(turn>0?'KeyD':'KeyA')).position
      const dy=q.y-p.y
      const ds=hypot(q.x-p.x,q.z-p.z)
      assert(ds<225/hz&&abs(dy)<130/hz,'abrupt flight step at '+[p.x,p.y,p.z,ds,dy])
      const ground=map.ground(q.x,q.z)
      assert(q.y>ground+3&&q.y<config.ceiling+11)
      high=max(high,q.y)
      ridge=max(ridge,ground)
      metres+=ds
      if(hypot(q.x-goal.x,q.z-goal.z)<90){
        if(goal===mountain)break
        goal=mountain
      }
    }
    assert(high>4100&&ridge>1900&&metres>71000&&metres<77600,'short route '+[high,ridge,metres])
    console.log('Xianyang to the Qinling via Bell Tower',Math.round(metres),'m, terrain',Math.round(ridge),'m, altitude',Math.round(high),'m')
  }else{
    move(slot===1?6:1,'ShiftLeft','KeyD')
  }
  step('KeyE')
  let clearance=Infinity,largest=0
  const start=session.time
  while(session.flight.mode==='home'&&session.time-start<445){
    const p=session.flight.position
    const q=step().position
    const distance=hypot(p.x-q.x,p.y-q.y,p.z-q.z)
    const above=q.y-map.ground(q.x,q.z)
    largest=max(largest,distance*hz)
    clearance=min(clearance,above)
    assert(above>=-.12,'underground approach')
    assert(distance<275/hz,'return jump '+[p.x,p.y,p.z,distance*hz])
  }
  assert.equal(session.flight.mode,'park')
  assert.equal(session.flight.active,config.home[slot].name)
  step('KeyE')
  assert(!session.runtime.id)
  assert(abs(player.y-map.ground(player.x,player.z))<.15)
  console.log(config.home[slot].name,'landed at',hz,'Hz, peak return speed',Math.round(largest),'m/s, ground error',Math.round(clearance*1000),'mm')
}
exercise(0,20)
exercise(1,30)
exercise(2,60)
