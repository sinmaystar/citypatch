import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {handheld,drawingRatio} from '../../src/engine/display.js'
import {rasterWindow} from '../../src/engine/survey/raster-window.js'
import {inflate} from '../../src/engine/archive.js'
import {startAttempt} from '../../src/client/launch.js'

test('mobile rendering follows phones and desktop-mode iPads, not a narrow desktop window',()=>{
  assert(handheld({userAgent:'iPhone OS 18_4 like Mac OS X'}))
  assert(handheld({platform:'MacIntel',maxTouchPoints:5}))
  assert(handheld({userAgent:'Android 15'}))
  assert(!handheld({platform:'MacIntel',maxTouchPoints:0}))
  assert(!handheld({platform:'Win32',maxTouchPoints:10}))
  for(const [w,h] of [[390,844],[932,430],[1024,1366]]){
    assert(drawingRatio(w,h,3,false,true)**2*w*h<=495001)
    assert(drawingRatio(w,h,3,true,true)**2*w*h<=192001)
  }
})

test('a bounded water texture keeps full-resolution cells across travel and at the city edges',()=>{
  const source=Uint8Array.from({length:80*48},(_,n)=>n%251)
  const full=rasterWindow(source,80,48,Infinity)
  assert.equal(full.data,source)
  assert(!full.move(76,40))
  const chart=rasterWindow(source,80,48,32)
  const data=chart.data
  assert.equal(data.length,32*32)
  for(const [x,y] of [[0,0],[34,24],[76,42],[-385,162]]){
    assert(chart.move(x,y))
    assert.equal(chart.data,data)
    for(let j=0;j<32;j++){
      const start=80*(chart.y+j)+chart.x
      assert.deepEqual(data.subarray(j*32,j*32+32),source.subarray(start,start+32))
    }
    assert(!chart.move(x+1,y+1))
  }
  assert.deepEqual([chart.x,chart.y],[0,16])
})

test('an interrupted load is gated once, scoped to a city and cleared by a normal navigation',()=>{
  const entries=new Map()
  const tab=new EventTarget()
  tab.sessionStorage={getItem:key=>entries.get(key),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)}
  assert(!startAttempt('one',tab,1000).interrupted)
  assert(!startAttempt('two',tab,2000).interrupted)
  assert(startAttempt('one',tab,3000).interrupted)
  assert(!startAttempt('one',tab,4000).interrupted)
  tab.dispatchEvent(new Event('pagehide'))
  assert(!entries.size)
  startAttempt('two',tab,5000)
  const expired=startAttempt('two',tab,200000)
  assert(!expired.interrupted)
  expired.clear()
  assert(!entries.size)
  const privateTab={get sessionStorage(){throw Error('unavailable')}}
  assert(!startAttempt('one',privateTab).interrupted)
})

test('survey streaming checks both ends of the stated length without joining another full buffer',async()=>{
  const raw=Uint8Array.from({length:1100017},(_,i)=>i%251)
  const zipped=gzipSync(raw)
  assert.deepEqual(new Uint8Array(await inflate(zipped,raw.length)),raw)
  await assert.rejects(inflate(zipped,raw.length-1),/exceeds declared length/)
  await assert.rejects(inflate(zipped,raw.length+1),/Incomplete/)
  await assert.rejects(inflate(zipped,-1),/Invalid/)
})
