import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {test} from 'node:test'
import {build} from 'esbuild'
import {motionAudio} from '../../src/gameplay/driving/road-sound.js'

const soundModules=['driving','cycling','tank','boating']
const samplePath=id=>'plugins/'+id+'/motion-sound.js'

function rig(){
  const loops=new Map(),pulses=[]
  const parameter=()=>({
    calls:[],
    setTargetAtTime(value,time,fade){this.calls.push([value,time,fade]);this.value=value}
  })
  const sound={
    active:true,ready:true,time:1,
    loop(type,frequency,cutoff){
      const voice={gain:parameter(),src:{frequency:parameter(),setPeriodicWave(){}},
        f:{frequency:parameter(),Q:{}}}
      loops.set([type,frequency,cutoff].join(':'),voice)
      return voice
    },
    wave(){return {}},
    pulse(...args){pulses.push(args)}
  }
  const ctx={time:1,sound}
  return {ctx,sound,loops,pulses,voice:(type,frequency,cutoff)=>loops.get([type,frequency,cutoff].join(':'))}
}

test('motion audio allocates once when ready, keeps ambience and fades all owned loops on exit',()=>{
  const {ctx,sound,loops,voice}=rig()
  let sample=null,quiets=0
  const play=motionAudio(ctx,()=>sample,({loop,set})=>{
    const tone=loop('sine',60,120),noise=loop('noise',0,240)
    return {update(time,{gain}){set(tone.gain,gain);set(noise.gain,gain+time)},off(){quiets++}}
  })
  assert.equal(play(true),undefined)
  sample={cover:1,gain:.11}
  sound.ready=false
  assert.deepEqual(play(true),{ambience:.39})
  assert.equal(loops.size,0)
  sound.ready=true
  assert.deepEqual(play(false),{ambience:.39})
  assert.equal(loops.size,0)
  play(true)
  assert.equal(loops.size,2)
  const tone=voice('sine',60,120),noise=voice('noise',0,240)
  assert.deepEqual(tone.gain.calls,[[.11,1,.075]])
  sound.time=3
  sound.active=false
  play(true)
  assert.equal(quiets,1)
  assert.deepEqual(tone.gain.calls.at(-1),[0,3,.048])
  assert.deepEqual(noise.gain.calls.at(-1),[0,3,.048])
  play(false)
  assert.equal(quiets,1)
  assert.equal(tone.gain.calls.length,2)
  sound.active=true
  play(true)
  assert.equal(voice('sine',60,120),tone)
  assert.equal(loops.size,2)
  sample=null
  assert.equal(play(true),undefined)
  assert.equal(quiets,2)
})

const cases={
  driving({ctx,loops,pulses,voice},factory){
    const sample={kind:'car',id:'demo',model:'amggt',category:'hatch',speed:-2,turn:.8,
      view:1,horn:true,wet:.4,rain:.7,rpm:3600,load:.6,squeal:.21,shift:0,radar:{range:1,reverse:true}}
    const play=motionAudio(ctx,()=>sample,factory)
    play(true)
    assert.equal(loops.size,10)
    assert.equal(voice('noise',0,1670).f.Q.value,3.6)
    assert.equal(voice('sawtooth',397,1362).gain.value,.092*.716)
    assert.equal(voice('noise',0,4902).f.frequency.value,1687)
    assert.deepEqual(pulses,[
      ['noise',2911,417,.044,.048],['sine',1180,482,.019,.014],['sine',877,877,.061,.04]
    ])
    ctx.time=1.1
    sample.shift=.2
    play(true)
    assert.deepEqual(pulses.slice(3),[['noise',733,110,.079,.027],['sine',79,43,.17,.041,.031]])
    sample.ev=true;sample.brake=true;sample.horn=false
    play(true)
    assert.equal(voice('sawtooth',70,310).gain.value,0)
    assert.ok(voice('sine',939,2116).gain.value>0)
    assert.equal(voice('sawtooth',397,1362).gain.value,0)
  },
  cycling({ctx,loops,pulses,voice},factory){
    const sample={kind:'bike',speed:5}
    const play=motionAudio(ctx,()=>sample,factory)
    play(true)
    assert.equal(loops.size,4)
    assert.equal(voice('sawtooth',70,310).gain.value,0)
    assert.equal(voice('triangle',34,180).gain.value,0)
    assert.equal(voice('noise',0,430).f.frequency.value,2561)
    assert.equal(voice('noise',0,770).f.frequency.value,2290)
    assert.deepEqual(pulses,[['noise',4840,1143,.036,.046]])
    ctx.time=1.5
    sample.kind='moto'
    play(true)
    assert.ok(voice('sawtooth',70,310).gain.value>0)
    assert.equal(voice('noise',0,770).gain.value,0)
    assert.equal(pulses.length,1)
  },
  tank({ctx,loops,pulses,voice},factory){
    const sample={kind:'tank',speed:-5,wet:.5,cover:1}
    const play=motionAudio(ctx,()=>sample,factory)
    assert.deepEqual(play(true),{ambience:.39})
    assert.equal(loops.size,4)
    assert.equal(voice('noise',0,770).f.frequency.value,618+147*(5*.09))
    assert.deepEqual(pulses,[['noise',2136,131,.173,.132]])
  },
  boating({ctx,loops,pulses,voice},factory){
    const sample={kind:'boat',speed:-5}
    motionAudio(ctx,()=>sample,factory)(true)
    assert.equal(loops.size,3)
    assert.equal(voice('noise',0,430).f.frequency.value,1350)
    assert.equal(voice('noise',0,430).gain.value,5*.0086)
    assert.deepEqual(pulses,[])
  }
}

for(const id of soundModules){
  const url=new URL('../../'+samplePath(id),import.meta.url)
  test(id+' allocates its own sounds and contributes them only through its entry point',
    {skip:!existsSync(new URL('../../plugins/'+id+'/index.js',import.meta.url))},async()=>{
      const factory=(await import(url))[id+'Voice']
      cases[id](rig(),factory)
      const {metafile}=await build({
        entryPoints:['plugins/'+id+'/index.js'],bundle:true,write:false,metafile:true,format:'esm'
      })
      const owned=Object.keys(metafile.inputs).filter(path=>soundModules.some(owner=>samplePath(owner)===path))
      assert.deepEqual(owned,[samplePath(id)])
  })
}
