import {test} from 'node:test'
import assert from 'node:assert/strict'
import {listenerPose,soundTools} from '../../src/client/audio-effects.js'

test('scoped spatial loops track listener orientation, pause, and release without exposing nodes',()=>{
  const nodes=[],clean=[],stops=[]
  function node(){
    const unit=()=>({setTargetAtTime(value){this.value=value}})
    const out={frequency:unit(),Q:unit(),gain:unit(),pan:unit(),playbackRate:unit(),
      connect(to){return to},start(...args){this.started=args},stop(time){stops.push(time)},
      disconnect(){this.ended=true}}
    nodes.push(out)
    return out
  }
  const ctx={currentTime:2,sampleRate:48000,createBufferSource:node,createBiquadFilter:node,createGain:node,createStereoPanner:node}
  const audio={ctx,active:true,world:{},master:{},noise:{},listener:listenerPose({x:0,y:0,z:0},0,true)}
  const sound=soundTools(audio,fn=>clean.push(fn))
  const point={x:12,y:0,z:0},loop=sound.loopSpatial({point,rate:.6,offset:1,highpass:140})
  const [src,lo,hi,level,pan]=nodes
  assert.deepEqual(Object.keys(loop).sort(),['dispose','set'])
  assert.deepEqual(src.started,[2,1])
  assert.equal(lo.frequency.value,140)
  loop.set({gain:.2,cutoff:730})
  assert.equal(sound.muffled,true)
  assert.equal(level.gain.value,.2)
  assert.equal(hi.frequency.value,730)
  assert.ok(pan.pan.value>.8)
  audio.listener.yaw=Math.PI
  loop.set({gain:.2,playing:false})
  assert.equal(level.gain.value,0)
  assert.ok(pan.pan.value<-.8)
  loop.dispose()
  loop.dispose()
  sound.loopSpatial({point})
  for(const fn of clean)fn()
  loop.set({gain:1})
  assert.equal(level.gain.value,0)
  assert.equal(sound.loopSpatial({point}),undefined)
  assert.deepEqual(stops,[2.312,2.312])
  src.onended()
  assert.ok(nodes.slice(0,5).every(x=>x.ended))
})
