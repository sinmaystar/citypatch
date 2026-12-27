import assert from 'node:assert/strict'

// Stride through an already ordered fixture list. Work and failure reports
// keep a stable order whether one developer or several runners run the suite.
export function partition(fixtures,selector){
  if(selector===undefined)return fixtures
  const match=/^([1-9]\d*)\/([1-9]\d*)$/.exec(selector)
  assert(match,'Use a one-based shard, for example 2/5')
  const part=Number(match[1]),count=Number(match[2])
  assert(Number.isSafeInteger(count)&&part<=count,'Invalid shard '+selector)
  return fixtures.filter((_,i)=>i%count===part-1)
}
