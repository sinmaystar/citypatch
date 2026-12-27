import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../../cities/singapore/map/data.js'
import {lampPower} from '../../cities/singapore/render/illumination.js'

test('a step across the surveyed tree line at Henderson Waves does not flash the walking light',()=>{
  const area=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
  const z=-126.0564
  assert.equal(area.cover(-7428.01,z),4)
  assert.notEqual(area.cover(-7427.99,z),4)
  for(const direction of [-1,1]){
    let last
    for(let i=-500;i<=500;i++){
      const level=lampPower(area,-7428+i*.016*direction,z)
      assert(level>=.216&&level<=1)
      if(last!==undefined)assert(Math.abs(last-level)<.003,'abrupt gain between adjacent frames at '+i)
      last=level
    }
  }
})

test('the walking light tracks terrain continuously in both axes and preserves uniform cover',()=>{
  for(const key of ['x','z']){
    const map={grid:{x:-40,z:-40,step:8},cover:(x,z)=>(key==='x'?x:z)<=0?4:1}
    for(const [t,n] of [[-8,1],[0,1],[4,.608],[8,.216],[16,.216]]){
      assert(Math.abs(lampPower(map,t,t)-n)<1e-6)
    }
  }
})
