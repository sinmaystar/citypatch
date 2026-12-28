import test from 'node:test'
import assert from 'node:assert/strict'
import {measureStartup} from '../../tools/verification/startup.mjs'

test('cold startup rejects repeated asset paths with either build hash format',async t=>{
  const origin='https://city.example'
  globalThis.location={origin}
  globalThis.document={querySelectorAll:()=>[]}
  t.after(()=>{
    delete globalThis.location
    delete globalThis.document
    performance.clearResourceTimings()
  })
  const page={evaluate:fn=>fn()}
  const record=url=>performance.markResourceTiming(
    {startTime:0,encodedBodySize:32,decodedBodySize:32},url,'fetch',globalThis,'',{},200)
  const model='/assets/distant-IYTEX2PE.gz'
  const kit='/assets/0123456789abcdef-kit.gz'
  record(origin+model)
  record(origin+kit)
  record('https://other.example'+model)
  record(origin+'/manifest.json')
  record(origin+'/manifest.json')
  await measureStartup(page,'singapore')

  record(origin+model+'?retry=1')
  record(origin+kit)
  await assert.rejects(measureStartup(page,'singapore'),{code:'ERR_ASSERTION',actual:[model,kit]})
})

test('a saturated timing buffer cannot silently certify the cold budget',async t=>{
  const origin='https://city.example'
  globalThis.location={origin}
  globalThis.document={querySelectorAll:()=>[]}
  t.after(()=>{
    delete globalThis.location
    delete globalThis.document
    performance.clearResourceTimings()
  })
  for(let i=0;i<251;i++)performance.markResourceTiming(
    {startTime:0,encodedBodySize:32,decodedBodySize:32},origin+'/assets/part-'+(i%250)+'.js','fetch',globalThis,'',{},200)
  await assert.rejects(measureStartup({evaluate:fn=>fn()},'singapore'),/timing buffer|repeated a cold asset/)
})
