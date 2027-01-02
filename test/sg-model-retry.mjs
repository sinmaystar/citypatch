import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {queueModel,readyLandmarks,prepareModel} from '../cities/singapore/map/model-load.js'

const row=length=>['mesh',0,0,0,0,0,0,length]
const packet=(...bytes)=>new Response(gzipSync(Buffer.from(bytes)))

test('retrying startup fetches only failed landmarks and excludes later imports',async t=>{
  const requests=[]
  t.mock.method(globalThis,'fetch',async url=>{
    const first=!requests.includes(url)
    requests.push(url)
    if(url==='retry.gz'&&first)return new Response(null,{status:503})
    return packet(17,37)
  })
  const good=[row(2)],retry=[row(2)],later=[row(2)]
  queueModel(good,'good.gz')
  queueModel(retry,'retry.gz')
  const airport=[row(2)]
  queueModel(airport,'airport.bin',false)
  const first=readyLandmarks()
  assert.equal(readyLandmarks(),first)
  await assert.rejects(first,/retry.gz/)
  await prepareModel(good)
  queueModel(later,'later.gz')
  await Promise.all([readyLandmarks(),readyLandmarks()])
  assert.deepEqual(good[0][7],Uint8Array.of(17,37))
  assert.deepEqual(retry[0][7],Uint8Array.of(17,37))
  assert.equal(later[0][7],2)
  assert.equal(airport[0][7],2)
  assert.deepEqual(requests.sort(),['good.gz','retry.gz','retry.gz'])
  await prepareModel(airport)
  assert.deepEqual(airport[0][7],Uint8Array.of(17,37))
})

test('a bad packet leaves every manifest length intact for a shared retry',async t=>{
  const requests=[]
  t.mock.method(globalThis,'fetch',async url=>{
    requests.push(url)
    return requests.length===1?packet(5,8):packet(5,8,13)
  })
  const rows=[row(1),row(2)]
  queueModel(rows,'late.gz')
  await assert.rejects(prepareModel(rows),/length/)
  assert.deepEqual(rows.map(r=>r[7]),[1,2])
  const retry=prepareModel(rows)
  assert.equal(prepareModel(rows),retry)
  await retry
  assert.deepEqual(rows.map(r=>r[7]),[Uint8Array.of(5),Uint8Array.of(8,13)])
  assert.deepEqual(requests,['late.gz','late.gz'])
})
