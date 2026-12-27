import {foley,compactFoley} from './audio-foley.js'

const {min,max,hypot,cos,sin}=Math
const vary=(a,b)=>a+Math.random()*(b-a)

function audioReady(audio){
  return !!(audio.ctx&&audio.ctx.state!=='closed'&&audio.master&&audio.noise)
}

function pulse(audio,type,from,to,duration,level,delay=0,{output=audio.world,rate=1,compact=false,track}={}){
  if(!audioReady(audio)||!audio.active)return
  const c=audio.ctx,t=c.currentTime+delay,end=t+duration
  const gain=c.createGain(),noise=type==='noise'
  const source=noise?c.createBufferSource():c.createOscillator()
  let signal=source
  if(noise){
    source.buffer=audio.noise
    signal=c.createBiquadFilter()
    signal.type='lowpass'
    if(!compact)signal.Q.value=.5
    source.connect(signal)
  }else source.type=type
  const parameter=signal.frequency
  parameter.setValueAtTime(compact?max(20,from):from*rate,t)
  parameter.exponentialRampToValueAtTime(compact?max(20,to):to*rate,end)
  gain.gain.setValueAtTime(.0001,t)
  if(compact)gain.gain.exponentialRampToValueAtTime(max(.0002,level),t+.004)
  else gain.gain.linearRampToValueAtTime(level,t+min(.008,duration*.12))
  gain.gain.exponentialRampToValueAtTime(.0001,end)
  signal.connect(gain).connect(output)
  if(noise&&!compact)source.start(t,vary(0,1.24))
  else source.start(t)
  source.stop(end+(compact?.009:.02))
  retain(source,signal===source?[gain]:[signal,gain],track)
}

function retain(source,nodes,track){
  const untrack=track?.(source)
  source.onended=()=>{
    source.disconnect()
    for(const node of nodes)node.disconnect()
    untrack?.()
  }
}

function spatial(c,output,ear,point,foot,relative){
  if(ear&&Number.isFinite(point?.x)&&Number.isFinite(point.z)){
    const x=point.x-ear.x,z=point.z-ear.z,d=hypot(x,z)
    const side=(x*cos(ear.yaw)+z*sin(ear.yaw))/max(.01,d)
    const pan=c.createStereoPanner(),level=c.createGain(),filter=c.createBiquadFilter()
    const enclosed=ear.muffled?.49:1
    filter.frequency.value=(1050+9300/(1+d*.068))*enclosed
    level.gain.value=1/(1+max(0,d-4)*.049)
    pan.pan.value=side*.94
    if(relative){
      for(const time of [.15,.32,.51,.76,1.09]){
        const rx=x+time*relative.x,rz=z+time*relative.z,range=hypot(rx,rz,(point.y??ear.y)-ear.y)
        const side=rx*cos(ear.yaw)+rz*sin(ear.yaw)
        pan.pan.linearRampToValueAtTime(.94*side/max(.1,range),c.currentTime+time)
        filter.frequency.linearRampToValueAtTime((1130+10980/(1+range*.053))*enclosed,c.currentTime+time)
        level.gain.linearRampToValueAtTime(1.6/(1+.041*range),c.currentTime+time)
      }
    }
    filter.connect(pan).connect(level).connect(output)
    return {input:filter,nodes:[filter,pan,level]}
  }
  if(!foot)return {input:output,nodes:[]}
  const pan=c.createStereoPanner()
  pan.pan.value=foot*.118
  pan.connect(output)
  return {input:pan,nodes:[pan]}
}

function playEffect(audio,recipe,{point,foot,relative,data,compact=false,track}={}){
  if(!recipe||!audioReady(audio)||!audio.active)return
  const c=audio.ctx
  const {input,nodes}=compact?{input:audio.world,nodes:[]}:spatial(c,audio.world,audio.listener,point,foot,relative)
  let pending=0
  function release(){
    if(!pending)for(const node of nodes)node.disconnect()
  }
  function connected(source){
    pending++
    const untrack=track?.(source)
    return ()=>{
      untrack?.()
      pending--
      release()
    }
  }
  const rate=compact?1:vary(.936,1.061)
  const fx=(type,from,to,duration,level,delay)=>pulse(audio,type,from,to,duration,level,delay,{
    output:input,rate,compact,track:connected
  })
  function rush(level,cut,attack,release,delay=0,offset=0){
    const source=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter()
    const sample=offset&&audio.samples?.harbor,t=c.currentTime+delay
    source.buffer=sample||audio.noise
    source.playbackRate.value=sample?rate*.72:rate
    filter.frequency.value=cut;filter.Q.value=.42
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(level,t+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,t+attack+release)
    source.connect(filter).connect(gain).connect(input)
    source.start(t,sample?offset:vary(0,.38))
    source.stop(t+attack+release+.012)
    retain(source,[filter,gain],connected)
  }
  const click=(level,speed,delay)=>fx('noise',4520*speed,312,.077,level*.6,delay)
  try{recipe({pulse:fx,rush,click,vary},data,foot)}
  finally{release()}
}

export function listenerPose({x,y,z},yaw,muffled){
  return {x,y,z,yaw,muffled:!!muffled}
}

export function playFoley(audio,id,options){
  const compact=!!audio.compact&&Object.hasOwn(compactFoley,id)
  const bank=compact?compactFoley:foley
  if(Object.hasOwn(bank,id))playEffect(audio,bank[id],{...options,compact})
}

export function soundTools(audio,cleanup,cues={}){
  let disposed=false
  const decode=new AbortController(),voices=new Set()
  const track=source=>{
    voices.add(source)
    return ()=>voices.delete(source)
  }
  cleanup(()=>{
    disposed=true
    decode.abort()
    for(const source of voices)source.stop()
    voices.clear()
  })
  const sound=(id,point,foot,relative,data)=>{
    if(!sound.ready)return
    const options={point,foot,relative,data,track}
    if(Object.hasOwn(cues,id))playEffect(audio,cues[id],options)
    else playFoley(audio,id,options)
  }
  sound.pulse=(type,from,to,duration,level,delay)=>{
    if(sound.ready)pulse(audio,type,from,to,duration,level,delay,{track,compact:audio.compact})
  }
  sound.decode=async url=>{
    if(!sound.ready)throw Error('Activate sound before decoding')
    const res=await fetch(url,{signal:decode.signal})
    if(!res.ok)throw Error('Audio asset failed: HTTP '+res.status)
    return audio.ctx.decodeAudioData(await res.arrayBuffer())
  }
  sound.play=(buffer,rate=1,level=1,delay=0)=>{
    if(!sound.ready||!sound.active)return
    const source=audio.ctx.createBufferSource(),gain=audio.ctx.createGain()
    source.buffer=buffer
    source.playbackRate.value=rate
    gain.gain.value=level
    source.connect(gain).connect(audio.master)
    source.start(audio.ctx.currentTime+delay)
    retain(source,[gain],track)
  }
  sound.wave=(re,im)=>audio.ctx.createPeriodicWave(re,im)
  sound.loop=(...args)=>{
    if(!sound.ready)return
    const {dispose,...loop}=audio.loop(...args)
    cleanup(dispose)
    return loop
  }
  // Loops own no mixer nodes. Stopping a loop also releases its cleanup entry.
  const spatialLoops=new Set()
  cleanup(()=>{for(const stop of spatialLoops)stop()})
  sound.loopSpatial=({point,rate=1,offset=0,highpass=20,cutoff=20000})=>{
    if(!sound.ready)return
    if(![point?.x,point?.z,point?.y??0,rate,offset,highpass,cutoff].every(Number.isFinite)||rate<=0||offset<0)
      throw TypeError('Expected a point, positive rate and nonnegative offset for spatial audio')
    const c=audio.ctx,src=c.createBufferSource()
    const lo=c.createBiquadFilter(),hi=c.createBiquadFilter(),level=c.createGain(),pan=c.createStereoPanner()
    const frequency=f=>max(20,min(f,c.sampleRate*.5))
    src.buffer=audio.noise
    src.loop=true
    src.playbackRate.value=rate
    lo.type='highpass'
    lo.frequency.value=frequency(highpass)
    lo.Q.value=.371
    hi.type='lowpass'
    hi.frequency.value=frequency(cutoff)
    hi.Q.value=.576
    level.gain.value=0
    src.connect(lo).connect(hi).connect(level).connect(pan).connect(audio.world)
    src.onended=()=>{
      spatialLoops.delete(dispose)
      for(const node of [src,lo,hi,level,pan])node.disconnect()
    }
    src.start(c.currentTime,offset)
    function dispose(){
      if(!spatialLoops.delete(dispose))return
      level.gain.setTargetAtTime(0,c.currentTime,.048)
      src.stop(c.currentTime+.312)
    }
    spatialLoops.add(dispose)
    return Object.freeze({dispose,set({gain,cutoff,playing=true}){
      if(!spatialLoops.has(dispose)||disposed)return
      const ear=audio.listener,now=c.currentTime
      if(ear){
        const x=point.x-ear.x,z=point.z-ear.z,d=hypot(x,z,(point.y??ear.y)-ear.y)
        const side=x*cos(ear.yaw)+z*sin(ear.yaw)
        pan.pan.setTargetAtTime(.837*side/max(9,d),now,.064)
      }
      if(Number.isFinite(cutoff))hi.frequency.setTargetAtTime(frequency(cutoff),now,.172)
      level.gain.setTargetAtTime(playing&&sound.active&&Number.isFinite(gain)?max(0,min(1,gain)):0,now,.117)
    }})
  }
  Object.defineProperties(sound,{
    muffled:{get:()=>!disposed&&!!audio.listener?.muffled},
    active:{get:()=>!disposed&&!!audio.active},
    time:{get:()=>audio.ctx?.currentTime??0},
    ready:{get:()=>!disposed&&audioReady(audio)}
  })
  return Object.freeze(sound)
}
