/* global effects */
import {launch} from './launch.mjs'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'

const output='test/output/sound'
mkdirSync(output,{recursive:true})
const artifact=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    export {AudioBus} from './cities/singapore/runtime/audio.js'
    export {StreetAudio} from './src/client/audio.js'
    export {jewelAudio} from './cities/singapore/places/resort/acoustics.js'
    export {cabinAudio} from './plugins/skytrain/audio.js'
    export {soundTools,listenerPose} from './src/client/audio-effects.js'
    export {cues as fishing} from './plugins/fishing/cues.js'
    export {cues as driving} from './plugins/driving/cues.js'
    export {cues as combat} from './plugins/combat/cues.js'
  `},
  bundle:true,format:'iife',globalName:'effects',write:false
})
const browser=await launch()
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:artifact.outputFiles[0].text})

  for(const mixer of ['AudioBus','StreetAudio']){
    const proof=await page.evaluate(async mixer=>{
      const rate=24000
      const rms=(samples,a,b)=>{
        const range=samples.slice(a*rate,b*rate)
        return Math.sqrt(range.reduce((s,x)=>s+x*x,0)/range.length)
      }
      async function render(play,windDown){
        const ctx=new OfflineAudioContext(2,rate*2,rate)
        const audio=new effects[mixer]()
        audio.ctx=ctx
        audio.world=audio.master=ctx.createGain()
        audio.master.connect(ctx.destination)
        audio.noise=ctx.createBuffer(1,rate*3,rate)
        let seed=38197
        const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
        const samples=audio.noise.getChannelData(0)
        for(let i=0;i<samples.length;i++)samples[i]=2*random()-1
        audio.listener=effects.listenerPose({x:0,y:0,z:0},0,false)
        const scope=cues=>{
          const cleanup=[]
          const sound=effects.soundTools(audio,fn=>cleanup.push(fn),cues)
          return {sound,close(){for(const fn of cleanup.splice(0).reverse())fn()}}
        }
        const previous=Math.random
        Math.random=random
        try{play(audio,scope)}
        finally{Math.random=previous}
        const turn=windDown&&ctx.suspend(.26),job=ctx.startRendering()
        if(turn){
          await turn
          windDown(audio)
          ctx.resume()
        }
        const out=await job
        const [left,right]=[out.getChannelData(0),out.getChannelData(1)]
        return {
          left:rms(left,0,2),right:rms(right,0,2),
          early:rms(left,.06,.23),late:Math.max(rms(left,.54,1.27),rms(right,.54,1.27)),
          peak:right.reduce((peak,x)=>Math.max(peak,Math.abs(x)),0)
        }
      }
      let unload
      return {
        step:await render(audio=>audio.play('step',null,1)),
        bite:await render((_,scope)=>scope(effects.fishing).sound('bite')),
        wiper:await render((_,scope)=>scope(effects.driving).sound('wipeR')),
        shell:await render((_,scope)=>scope(effects.combat).sound('howitzer',{x:6,y:0,z:0})),
        absent:await render((_,scope)=>{
          const {sound}=scope(effects.driving)
          sound('bite')
          sound('howitzer')
        }),
        unloaded:await render((audio,scope)=>{
          const {sound,close}=scope(effects.combat)
          sound('howitzer')
          sound.pulse('sine',900,600,.3,.3,.4)
          const sample=audio.ctx.createBuffer(1,rate,rate)
          sample.getChannelData(0).fill(.2)
          sound.play(sample,1,.2,.45)
          sound.loop('sine',220,2400).gain.value=.1
          unload=()=>{
            close()
            sound('hit')
            sound.pulse('sine',300,420,.4,.4)
          }
        },()=>unload()),
        neighbor:await render((_,scope)=>{
          const open=scope(effects.fishing),other=scope(effects.combat)
          other.sound.loop('sine',220,2400).gain.value=.1
          open.sound('bite')
          unload=()=>open.close()
        },()=>unload()),
        muted:await render((audio,scope)=>{
          audio.active=false
          scope(effects.combat).sound('howitzer')
        })
      }
    },mixer)
    console.log(mixer,JSON.stringify(proof))
    for(const cue of ['step','bite','wiper','shell'])assert(proof[cue].right>.001,mixer+' '+cue+' is audible')
    assert(proof.shell.right>proof.shell.left*2,mixer+' shell pans toward its source')
    assert(proof.shell.late>.001,mixer+' shell keeps its decay')
    assert.equal(proof.absent.peak,0,mixer+' cue names are local to their package')
    assert.equal(proof.muted.peak,0,mixer+' skips one-shots while muted')
    assert(proof.unloaded.early>.001,mixer+' scope was playing before unload')
    assert.equal(proof.unloaded.late,0,mixer+' unload stops loops and pending one-shots')
    assert(proof.neighbor.late>.001,mixer+' stopping one scope leaves the other alive')
    writeFileSync(output+'/'+mixer+'.json',JSON.stringify(proof,null,2)+'\n')
  }

  const cases=[['rim',-11,4.18,0],['B2',-7,-6.22,0],['gallery',-52,15.4,3.12],
    ['train-cab',-14,18.17,0,3.84],['train-track-slow',-218,18.17,0,3.84],['train-track',-218,18.17,0,10.21]]
  for(const [id,x,y,z,speed] of cases){
    const {wav,...proof}=await page.evaluate(async ([x,y,z,speed])=>{
      const g={p:{x:11986.86+x,y,z:-9412.2+z},yaw:0,sg:{inJewel:()=>true}}
      const rate=24000,c=new OfflineAudioContext(2,rate*4,rate),world=c.createGain()
      world.connect(c.destination)
      const bus=new effects.AudioBus(),noise=c.createBuffer(1,rate*3,rate)
      let seed=937,motors=0
      const oscillator=c.createOscillator.bind(c)
      c.createOscillator=()=>{motors++;return oscillator()}
      const samples=noise.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=2*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-1
      Object.assign(bus,{ctx:c,world,master:world,noise})
      const mix=speed===null?null:effects.cabinAudio(effects.soundTools(bus,()=>{}))
      function update(playing){
        const {ambience}=mix?.(playing,{speed})??{}
        effects.jewelAudio(bus,g,playing,ambience)
      }
      update(true)
      const next=c.suspend(1.6),quiet=c.suspend(2.79)
      const run=c.startRendering()
      await next
      g.yaw=Math.PI
      update(true)
      await c.resume()
      await quiet
      update(false)
      await c.resume()
      const b=await run,l=b.getChannelData(0),r=b.getChannelData(1)
      const rms=(s,t,u)=>Math.sqrt(s.slice(t*rate,u*rate).reduce((v,q)=>v+q*q,0)/((u-t)*rate))
      function amplitude(hz){
        let real=0,imag=0
        const values=l.slice(2.21*rate,2.77*rate),angle=2*Math.PI*hz/rate
        for(let i=0;i<values.length;i++){
          const weighted=values[i]*Math.sin(Math.PI*i/values.length)**2
          real+=weighted*Math.cos(i*angle);imag+=weighted*Math.sin(i*angle)
        }
        return 4*Math.hypot(real,imag)/values.length
      }
      const hz=66+speed*26.113
      const background=[-29,-17,11,23,37].reduce((sum,offset)=>sum+amplitude(hz+offset),0)/5
      const out={look:[l,r].map(s=>rms(s,.94,1.475)),flip:[l,r].map(s=>rms(s,2.46,2.78)),quiet:rms(l,3.27,3.93),
        motors,pitch:speed===null?null:{hz,expected:amplitude(hz),background}}
      const buf=new ArrayBuffer(44+4*b.length),bytes=new DataView(buf)
      const put=(s,p)=>[...s].forEach((q,i)=>bytes.setUint8(p+i,q.charCodeAt(0)))
      put('RIFF',0);put('WAVEfmt ',8);put('data',36)
      for(const [o,n] of [[4,buf.byteLength-8],[16,16],[24,rate],[28,4*rate],[40,4*b.length]])bytes.setUint32(o,n,true)
      for(const [o,n] of [[20,1],[22,2],[32,4],[34,16]])bytes.setUint16(o,n,true)
      for(let i=0;i<b.length;i++){
        bytes.setInt16(44+i*4,l[i]*32000,true)
        bytes.setInt16(46+i*4,r[i]*32000,true)
      }
      const data=new Uint8Array(buf)
      out.wav=btoa(Array.from({length:Math.ceil(data.length/8192)},(_,i)=>
        String.fromCharCode(...data.subarray(i*8192,(i+1)*8192))).join(''))
      return out
    },[x,y,z,speed??null])
    console.log(id,JSON.stringify(proof))
    const {look,flip,quiet,motors,pitch}=proof
    assert(quiet<.0001,id+' fades to silence when paused')
    if(speed===undefined){
      assert(motors===0,id+' emits water without an oscillator')
      assert(look[0]>.0001&&look[0]<look[1]&&flip[0]>flip[1],id+' waterfall is audible and pans on turning')
    }else{
      assert(motors===1,id+' uses one motor during the ride')
      assert(look.every(rms=>rms>.012&&rms<.065),id+' retains the audible cabin bed')
      if(x<-96)assert(pitch.expected>.0008&&pitch.expected>pitch.background*2,id+' has a speed-dependent motor pitch')
    }
    writeFileSync(output+'/'+id+'.wav',Buffer.from(wav,'base64'))
    writeFileSync(output+'/'+id+'.json',JSON.stringify(proof,null,2)+'\n')
  }
}finally{await browser.close()}
