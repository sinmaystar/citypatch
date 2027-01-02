import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,PerspectiveCamera,Scene} from 'three'
import {damageWorld} from '../../src/engine/damage.js'
import {Space} from '../../src/engine/space.js'
import {V} from '../../src/engine/math.js'
import {newRound,updateRounds} from './air-gun.js'
import {ordnance} from './ordnance.js'

const parts=[{part:'body',x:0,y:1,z:0,width:1,height:2,length:1}]
const ground=()=>0
const noop=()=>{}

function street(){
  const space=new Space({ground,land:ground,surface:ground,water:()=>-10,occluded:(_x,y)=>y<0})
  const scene=new Scene(),actors=[],tracers=[],blasts=[]
  const trace=(...args)=>space.trace(...args)
  const impacts=[]
  const damage=damageWorld(trace,hit=>impacts.push(hit))
  const ctx={physics:{trace,damage,impact:p=>space.impact(p)},water:{level:space.map.water},
    stage:{add(object){scene.add(object);return object},burst:noop,plume:noop,tracer:(a,b)=>tracers.push([a.clone(),b.clone()])},
    player:V(0,40,0),camera:{view:new PerspectiveCamera()},focus:{owns:false},time:0,
    events:{query:()=>undefined,emit(kind,event){if(kind==='aircraft.blast')blasts.push(event)}}}
  damage.register({
    each(visit){for(const actor of actors)visit(actor,actor.foot,0,parts)},
    receive(actor,event){actor.hits.push(event)}
  })
  function place(x,z){
    const actor={foot:V(x,0,z),hits:[]}
    actors.push(actor)
    return actor
  }
  return {ctx,space,place,tracers,blasts,impacts}
}

test('Cannon rounds use total travel for damage and end their tracers at a target or wall',()=>{
  const {ctx,space,place,tracers,impacts}=street()
  const close=place(0,-15),far=place(3,-108),hidden=place(6,-15)
  space.block(6,-7,.92,.1,0,3)
  const rounds={ctx,rounds:[],foes:[]}
  const aircraft={model:new Group()}
  for(const x of [0,3,6])rounds.rounds.push(newRound(rounds,V(x,1,0),V(0,0,-1)))
  for(let i=0;i<36;i++){
    ctx.time+=1/60
    updateRounds(rounds,aircraft,1/60)
  }
  assert.deepEqual(close.hits.map(hit=>hit.damage),[14])
  assert.equal(far.hits.length,1)
  assert.equal(far.hits[0].kind,'cannon')
  assert.ok(far.hits[0].damage>10&&far.hits[0].damage<13)
  assert.equal(hidden.hits.length,0)
  assert.deepEqual(impacts.map(hit=>hit.kind),['cannon'])
  assert.ok(Math.abs(impacts[0].position.z+6.9)<.001)
  assert.ok(Math.abs(impacts[0].distance-6.9)<.001)
  for(const [x,z] of [[0,-14.5],[3,-107.5],[6,-6.9]]){
    assert.ok(Math.abs(tracers.filter(([,end])=>end.x===x).at(-1)[1].z-z)<.001)
  }
})

test('A bomb strikes a city actor, damages its exposed neighbor and works without combat',()=>{
  const {ctx,space,place,blasts}=street()
  const contact=place(0,0),exposed=place(2,0),hidden=place(-2,0)
  space.block(-1,0,.06,4,0,5)
  const bombs=ordnance(ctx,{burst:noop},noop)
  const model=new Group()
  model.position.set(1.62,14,0)
  assert.equal(bombs.release({model,yaw:0,tilt:0,speed:0}),true)
  for(let i=0;i<90;i++)bombs.update(1/60)
  assert.equal(blasts.length,1)
  assert.ok(blasts[0].position.y>2)
  for(const actor of [contact,exposed]){
    assert.deepEqual(actor.hits.map(hit=>[hit.kind,hit.blast]),[['bomb',true]])
  }
  assert.equal(hidden.hits.length,0)
})

test('A low pass bomb bursts above the pavement and damages a bystander off the flight path',()=>{
  for(const fps of [60,30,120]){
    const {ctx,place,blasts}=street()
    const target=place(3,-118)
    const bombs=ordnance(ctx,{burst:noop},noop)
    const model=new Group()
    model.position.set(1.62,46.5,0)
    bombs.release({model,yaw:0,tilt:0,speed:90})
    for(let i=0;i<2*fps;i++)bombs.update(1/fps)
    assert.equal(blasts.length,1)
    assert.deepEqual(target.hits.map(hit=>hit.kind),['bomb'],`exposed at ${fps} Hz`)
    assert.ok(blasts[0].position.y>=0)
  }
})
