import test from 'node:test'
import assert from 'node:assert/strict'
import {features} from '../../tools/verification/features.mjs'
import {journeyMatrix} from '../../tools/verification/matrix.mjs'
import {identifyDisplay,walkBudget} from '../../tools/verification/pacing.mjs'

test('CI covers every installed journey once with unique proof artifacts',()=>{
  const jobs=journeyMatrix(features)
  const expected=Object.entries(features).flatMap(([name,group])=>
    Object.keys(group.entries).map(id=>name+'/'+id))
  assert.deepEqual(jobs.flatMap(job=>job.entries).sort(),expected.sort())
  assert(jobs.every(job=>job.entries.length>=1&&job.entries.length<=3))
  assert.equal(new Set(jobs.map(job=>job.feature)).size,jobs.length)
})

test('the matrix rejects invalid input, including entry identifiers with whitespace',()=>{
  for(const input of [{},{city:{entries:{}}},{'city.1':{entries:{walk:{}}}},{city:{entries:{'walk all':{}}}}]){
    assert.throws(()=>journeyMatrix(input))
  }
})

test('only software displays get a bounded allowance for a long held input',async()=>{
  const page={locator:()=>({getAttribute:()=> 'software',evaluate:()=>[320,640]}),setDefaultTimeout(){}}
  assert.equal(walkBudget(page),31000)
  await identifyDisplay(page)
  assert(walkBudget(page,4800)>walkBudget(page,1200))
  assert(walkBudget(page,4800)>240000)
  assert(walkBudget(page,60000)<=420000)
  assert.equal(walkBudget({}),31000)
})
