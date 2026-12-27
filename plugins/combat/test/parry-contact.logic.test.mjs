// Real actor poses and combat frame order on a controlled range.
import test from 'node:test'
import assert from 'node:assert/strict'
import {V} from '../../../src/engine/math.js'
import {spawn} from '../simulation.js'
import {range} from './range-fixture.mjs'

const hits=[]
let fixture,spark
function scenario(weapon,d,hz=60,offset=0,delay=.1){
  fixture?.dispose()
  fixture=range({point:V(23,3.5,-16),motion:true})
  fixture.sim.weapon.selected=weapon
  fixture.sim.reportDamage=(_point,damage,critical)=>hits.push([damage,critical])
  fixture.sim.effects.clash=point=>{spark=point.clone()}
  hits.length=0
  spark=null
  const e=spawn(fixture.sim,'brute',fixture.pilot.p.clone().add(V(Math.sin(offset)*d,0,-Math.cos(offset)*d)))
  e.a=Math.PI+offset;e.cd=0;e.max=e.hp=500;e.phase=.6
  const tick=button=>fixture.frame(1/hz,button?[button]:[])
  const impact=Math.ceil(.49*hz)
  for(let i=0;i<=impact;i++)tick(i===impact-Math.round(delay*hz)?'KeyK':null)
  return {e,tick}
}

// Measure actual knuckle vertices near the spark, independently of the
// solver's IK endpoint. The sword guard and handle do not count as blade.
function gap(mesh){
  mesh.updateWorldMatrix(true,false)
  const vertices=mesh.geometry.attributes.position,pt=V()
  let min=Infinity
  for(let j=0;j<vertices.count;j++){
    if(vertices.getY(j)>-.25)continue
    min=Math.min(min,pt.fromBufferAttribute(vertices,j).applyMatrix4(mesh.matrixWorld).distanceToSquared(spark))
  }
  return Math.sqrt(min)
}
test('A checked punch meets the blade or glove at the emitted flash throughout hit stop',()=>{
  for(const weapon of [2,3])for(const hz of [20,30,60,90]){
    for(const [d,angle,delay] of [[1.1,0,.1],[1.32,0,.1],[2.3,0,.1],[2.46,0,0],[2.3,.4,.1],[2.3,-.4,.1]]){
      const {e,tick}=scenario(weapon,d,hz,angle,delay)
      const id=JSON.stringify({weapon,hz,d,angle,delay})
      assert(fixture.sim.weapon.clash>0&&spark&&fixture.pilot.hp===100&&e.stagger>fixture.pilot.time,id)
      const hand=e.model.getObjectByName('brute-lower1')
      const guard=fixture.hero.getObjectByName(weapon===2?'tool-2':'pilot-lower-1')
      const knuckleGap=gap(hand)
      assert(knuckleGap<.025,id+' knuckle gap '+knuckleGap)
      if(weapon===2){
        const q=guard.worldToLocal(spark.clone())
        assert(Math.abs(q.x-.022)<.002&&Math.abs(q.y)<.066&&q.z<-.18&&q.z>-.84,id)
      }else assert(gap(guard)<.015,id)
      const initial=hand.matrixWorld.clone()
      while(fixture.sim.weapon.freeze>0){
        tick()
        hand.updateWorldMatrix(true,false)
        assert(hand.matrixWorld.equals(initial),id)
      }
    }
  }
})
test('Original 2.3 m timing preserves unguarded damage and a single sword or fist critical',()=>{
  for(const weapon of [2,3]){
    scenario(weapon,2.3,60,0,-1)
    assert.equal(fixture.pilot.hp,85)
    assert.equal(spark,null)
    const {tick}=scenario(weapon,2.3)
    for(let i=0;i<11;i++)tick()
    for(let i=0;i<42;i++)tick('KeyJ')
    assert.equal(fixture.pilot.hp,100)
    assert.deepEqual(hits.slice(0,2),weapon===2?[[100,true],[57,false]]:[[67,true],[38,false]])
  }
})
