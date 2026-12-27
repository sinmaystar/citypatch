import assert from 'node:assert/strict'
import {test} from 'node:test'
import {partition} from '../support/partition.mjs'

test('edition shards cover every fixture exactly once even when packages are removed',()=>{
  for(const length of [0,1,3,5,16,28,36,44,201]){
    const fixtures=Array.from({length},(_,i)=>i)
    assert.deepEqual(partition(fixtures),fixtures)
    for(const count of [1,2,5,7]){
      const jobs=Array.from({length:count},(_,i)=>partition(fixtures,(i+1)+'/'+count))
      assert.deepEqual(jobs.flat().sort((a,b)=>a-b),fixtures)
      assert.ok(jobs.every(row=>row.length<=Math.ceil(length/count)))
    }
  }
  for(const invalid of ['','0/1','1/0','3/2','1/1.5','1/2/3','1/-1','1/99999999999999999']){
    assert.throws(()=>partition([],invalid),/shard/i)
  }
})
