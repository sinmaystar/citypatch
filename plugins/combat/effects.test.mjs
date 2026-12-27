import {test} from 'node:test'
import assert from 'node:assert/strict'
import {guardSparks,displacedAir} from './effects.js'

test('misses displace air and checked hits send brief sparks along the impact',()=>{
  const cloud=[],fragments=[]
  const stage={plume:(...args)=>cloud.push(args),particle:(...args)=>fragments.push(args)}
  const point={x:2,y:3,z:4}
  displacedAir(stage,point,true)
  displacedAir(stage,point,false)
  assert.equal(fragments.length,0)
  assert.equal(cloud.length,2)
  assert.notEqual(cloud[0][2],cloud[1][2])
  guardSparks(stage,point,true)
  assert.equal(fragments.length,7)
  guardSparks(stage,point,false)
  assert.equal(fragments.length,12)
  for(const [at,velocity,,life,radius,,streak] of fragments){
    assert.equal(at,point)
    assert(Number.isFinite(velocity.length())&&life>0&&life<.16&&radius<=.015&&streak)
  }
})
