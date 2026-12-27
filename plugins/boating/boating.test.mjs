import assert from 'node:assert/strict'
import {test} from 'node:test'
import {V,dist} from '../../src/engine/math.js'
import {vehicleWorld} from '../../test/support/vehicle-world.mjs'
import {assets,check} from './build.mjs'
import manifest from './plugin.json' with {type:'json'}
import {create} from './index.js'

const rows=[{kind:'boat',x:4,z:60,yaw:0}]
const configuration={dispatch:true}

const afloat={
  plugin:{id:'water-gait',config:{},requires:['water','avatar']},
  api:{create:()=>({buoyancy:()=>true,movement:(_p,intent)=>intent.swimming?{speed:3}:undefined})}
}

function setup(options){
  return vehicleWorld({rows,plugin:{...manifest,config:configuration,sites:[],assets:{image:'/boat.webp'}},
    api:{create},also:[afloat],...options})
}
const step=1/60

test('Boating publishes a map berth and desktop dispatch moves one real hull',async t=>{
  const range=await setup()
  t.after(range.dispose)
  const [berth]=range.destinations
  assert.equal(berth.name,'快艇')
  assert.equal(berth.id,'boat-0')
  assert.equal(berth.raw,true,'Use the checked landing point even when it is in the water')
  range.place(berth,berth.yaw)
  assert.equal(range.near.text,'驾驶快艇')
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current.state.active,true)
  assert.equal(range.world.mount.pose,range.world.mount.seat.userData.rider)
  assert.equal(range.world.plugins.actions().length,0)
  assert.equal(range.wakes.length,0,'Boarding a stopped boat does not produce a wake')
  for(let i=0;i<130;i++)range.step(step,{keys:['KeyW','ShiftLeft']})
  const p=range.world.p.clone()
  assert(range.current.state.speed>18)
  const [firstWash]=range.wakes[0]
  const [lastWash]=range.wakes.at(-1)
  const emitted=range.wakes.length
  assert(firstWash.p.z-lastWash.p.z>8,'Wake comes from the moving hull')
  assert(Math.abs(lastWash.p.z-p.z)<4,'Latest wash stays at the hull')
  assert(range.current.eye(range.world.camera,step))
  assert(range.world.camera.position.distanceTo(p)>5)
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current,undefined)
  assert.equal(range.world.mount,null)
  assert(dist(p,range.world.p)>2)
  for(let i=0;i<10;i++)range.step(step)
  assert(dist(p,range.world.vehicles[0].p)>.3,'unoccupied boat coasted after leaving')
  assert.equal(range.wakes.length,emitted,'Unoccupied coasting emits no new wash')

  range.place(V(-14,1,66))
  range.step(step,{taps:['Digit0']})
  assert.match(range.messages.at(-1),/快艇 已到/)
  assert.equal(range.world.vehicles.length,2)
  const called=range.world.vehicles.find(v=>v.id==='boat-dispatch')
  assert(called.p.z<65&&called.p.y===0)
  range.place(V(-26,1,66))
  range.step(step,{taps:['Digit0']})
  assert.equal(range.world.vehicles.length,2)
  assert(called.p.x<-24)
  range.place(V(-24,1,122))
  range.step(step,{taps:['Digit0']})
  assert.equal(range.messages.at(-1),'面向开阔水域再叫船')
  assert.equal(range.world.vehicles.length,2)
})

test('Touch steering and a blocked exit use the same focus and collision rules',async t=>{
  const range=await setup({touch:true})
  t.after(range.dispose)
  range.place(V(6.4,0,60))
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current.buttons.KeyE,'离开快艇')
  for(let i=0;i<80;i++)range.step(step,{mz:1,mx:.5})
  assert(range.current.state.speed>10)
  assert(range.world.p.x>4.6&&range.world.p.z<55)
  for(let i=0;i<90;i++)range.step(step,{keys:['Space']})
  assert.equal(range.current.status(),'0 km/h')
  const {x,y,z}=range.world.p
  const [nearby]=range.destinations
  assert(Math.hypot(x-nearby.x,z-nearby.z)<4.35,'The map follows the boat after cruising')
  const obstacle=range.space.block(x,z,9,9,y-1,y+4)
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current.state.active,true)
  assert.equal(range.messages.at(-1),'两侧都被挡住了，挪动一点再下船')
  range.space.removeBlocks(new Set([obstacle]))
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current,undefined)
  assert.equal(range.world.mount,null)
})

test('without a water gait, berth travel, calls and exits all need a reachable bank',async t=>{
  const range=await setup({also:[]})
  t.after(range.dispose)
  const {step:tick,world,place}=range
  assert.deepEqual(range.destinations,[],'No stranded fast travel pin five metres offshore')
  place(V(25,1,72))
  tick(step,{taps:['Digit0']})
  assert.equal(world.vehicles.length,1,'No boat delivery beyond boarding reach')
  place(V(25,1,66))
  tick(step,{taps:['Digit0']})
  assert.equal(world.vehicles.length,2)
  assert.equal(range.near.text,'驾驶快艇')
  tick(step,{taps:['KeyE']})
  assert(range.current.state.active)
  tick(step,{taps:['KeyE']})
  assert.equal(range.current,undefined)
  for(let i=0;i<50;i++)tick(step)
  assert(world.p.z>=65&&world.p.y===1,'Walk away on dry land')
  tick(step,{taps:['KeyE']})
  assert(range.current.state.active)
  for(let i=0;i<85;i++)tick(step,{keys:['KeyW']})
  tick(step,{taps:['KeyE']})
  assert(range.current.state.active)
  assert.equal(range.messages.at(-1),'请靠近空旷的岸边再下船')
})

test('A surveyed harbour accepts a pedestrian exit from a stopped boat into water',async t=>{
  const range=await setup()
  t.after(range.dispose)
  range.space.map.navigable=(_x,_z,top,kind)=>kind==='pedestrian'||top>.08
  range.place(V(6.4,0,60))
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current.state.active,true)
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current,undefined,'Leaving restores pedestrian control')
  assert.equal(range.world.mount,null)
  assert.equal(range.world.p.y,0,'The foot lands on the water surface')
  assert(range.world.p.distanceTo(V(4,0,60))>2,'The player clears the hull')
})

test('Deck overlays suspend boating and an underwater transfer releases the seat',async t=>{
  let platform,unmounted
  const extra={
    plugin:{id:'deck-guest',config:{},requires:[],overlays:['deck']},
    api:{create:ctx=>({
      actions:()=>[
        {code:'KeyJ',label:'甲板活动',run:()=>ctx.focus.start()},
        {code:'KeyZ',label:'入水',run:()=>ctx.focus.start(null,{detach:true})}
      ],
      enter(){platform=ctx.focus.platform;unmounted=!ctx.player.seated},
      near:()=>({text:'结束',fn:()=>ctx.focus.end()})
    })}
  }
  const range=await setup({also:[extra]})
  t.after(range.dispose)
  range.place(V(6.4,0,60))
  range.step(step,{taps:['KeyE']})
  const boat=range.current
  range.step(step,{taps:['KeyJ']})
  assert.equal(range.world.plugins.id,'deck-guest')
  assert.equal(platform.role,'deck')
  assert.equal(platform.speed,0)
  assert.equal(unmounted,false)
  range.step(step,{mz:1})
  assert.equal(boat.state.speed,0)
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current,boat)
  range.step(step,{taps:['KeyZ']})
  assert.equal(range.world.plugins.id,'deck-guest')
  assert.equal(unmounted,true)
  assert.equal(range.world.mount,null)
  assert.equal(boat.state.active,false)
  range.step(step,{taps:['KeyE']})
  assert.equal(range.current,undefined)
})

test('Build settings require a berth and package the dispatch image only when offered',()=>{
  assert.throws(()=>check({map:{vehicles:[]}}),/boat placement/)
  check({map:{vehicles:rows}})
  const asset=(name,bytes,mime)=>({name,length:bytes.length,mime})
  assert.equal(assets({config:{},asset}),undefined)
  const {image}=assets({config:configuration,asset})
  assert.equal(image.name,'boat.webp')
  assert.equal(image.mime,'image/webp')
  assert(image.length>5000)
})
