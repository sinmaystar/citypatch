// Keep the decoded ambiences and short foley local to the game. Individual
// cues share a stereo scene bus with separate early and late reflections.
import {playFoley,listenerPose} from '../../../src/client/audio-effects.js'
import {audioLoop} from '../../../src/client/audio-loop.js'
import {jewelAudio} from '../places/resort/acoustics.js'
const bank=typeof __AUDIO__==='undefined'?{}:__AUDIO__
const {max}=Math
export class AudioBus{
 active=true
 score=true
 samples={}
 start(preload=false){
  if(!this.ctx){
   try{
    const c=this.ctx=new AudioContext({latencyHint:'interactive'})
    this.waiting=preload?[]:null
    const master=this.master=c.createGain()
    // Lookahead dynamics catch simultaneous impacts. Gentle final saturation
    // also bounds a single transient, even on browsers with slow attack.
    const limiter=c.createDynamicsCompressor()
    limiter.threshold.value=-13;limiter.knee.value=9;limiter.ratio.value=5
    limiter.attack.value=.002;limiter.release.value=.18
    const guard=c.createWaveShaper()
    guard.curve=Float32Array.from({length:8193},(_,i)=>.743*Math.tanh(1.82*(i/4096-1)))
    guard.oversample='2x'
    master.connect(limiter).connect(guard).connect(c.destination)
    this.world=c.createGain();this.world.connect(master)
    this.room=c.createGain();this.room.gain.value=.11
    this.world.connect(this.room)
    // Single-pass taps prevent long feedback tails after pausing.
    for(const [ms,weight,side,cutoff] of [[.059,.46,-.64,3300],[.121,.39,.7,2700],[.193,.29,-.26,1800],[.34,.18,.35,1380],[.53,.12,-.48,960]]){
     const delay=c.createDelay(1),filter=c.createBiquadFilter(),pan=c.createStereoPanner(),gain=c.createGain()
     delay.delayTime.value=ms;filter.frequency.value=cutoff;gain.gain.value=weight;pan.pan.value=side
     this.room.connect(delay).connect(filter).connect(pan).connect(gain).connect(master)
    }
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    this.surf=this.loop('noise',0,490)
    this.music=new Audio()
    this.music.preload='none'
    this.music.loop=true
    this.music.src=__THEME__
    this.bed=c.createGain();this.bed.gain.value=.26
    c.createMediaElementSource(this.music).connect(this.bed).connect(master)
    for(const [id,s] of Object.entries(bank)){
     const bytes=Uint8Array.from(atob(s),ch=>ch.charCodeAt(0))
     c.decodeAudioData(bytes.buffer).then(b=>{
      this.samples[id]=b
      this[id]=this.loop('file',0,13600,b)
     }).catch(()=>{})
    }
   }catch{return}
  }
  if(preload){if(this.ctx.state==='running')this.ctx.suspend().catch(()=>{});return}
  this.ctx.resume().catch(()=>{})
  if(this.waiting){for(const s of this.waiting)s.start();this.waiting=null}
  this.apply()
 }
 loop(...args){return audioLoop(this,...args)}
 apply(){
  if(!this.master)return
  this.master.gain.value=this.active?.56:0
  if(!this.music)return
  if(this.active&&this.score)this.music.play().catch(()=>{})
  else this.music.pause()
 }
 update(g,playing,ambience=1){
  if(!this.music)return
  this.listener=listenerPose(g.p,g.yaw,g.plugins?.current?.muffled)
  const t=this.ctx.currentTime
  const set=(param,v,tau=.075)=>param?.setTargetAtTime(v,t,tau)
  const h=max(0,1-g.p.y/5),water=g.swim?1:max(0,1-g.p.y/1.65)
  const jewel=jewelAudio(this,g,playing,ambience)
  set(this.room.gain,jewel?.34:.13+(1-ambience)*.3,.19)
  set(this.surf.gain,playing&&!jewel?ambience*(.027+.061*h)*(.79+.21*Math.sin(g.t*1.27)):0,.26)
  set(this.harbor?.gain,playing&&!jewel?.38*water*ambience:0,.4)
  set(this.bed.gain,!playing?.091:.105+.142*ambience,.42)
 }
 play(id,point,foot){playFoley(this,id,{point,foot})}
}
