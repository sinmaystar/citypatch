// Loops belong to the activity's sound scope. Allocate them on first use,
// keep them warm across pauses and fade the whole voice bank on exit.
export function motionAudio(ctx,profile,recipe){
 let play
 return playing=>{
   const sample=profile()
   const on=!!(playing&&ctx.sound.active&&ctx.sound.ready&&sample)
   if(on)play??=setup(ctx.sound,recipe)
   play?.(ctx.time,on?sample:null)
   if(sample)return {ambience:1-.61*(sample.cover||0)}
 }
}

function setup(bus,recipe){
 const voices=[]
 const set=(param,value,fade=.075)=>param.setTargetAtTime(value,bus.time,fade)
 const {update,off}=recipe({
   set,
   loop(...args){
     const voice=bus.loop(...args)
     voices.push(voice)
     return voice
   },
   wave:(...args)=>bus.wave(...args),
   pulse:(...args)=>bus.pulse(...args)
 })
 let live=false
 return (time,sample)=>{
   if(sample){
     live=true
     update(time,sample)
   }else if(live){
     live=false
     for(const voice of voices)set(voice.gain,0,.048)
     off?.()
   }
 }
}

// The harmonic shape and timing are physical voice primitives. Their
// firing rate, gain, cutoff and shaft ratio belong to the caller's recipe.
export function combustionVoice({loop,wave,set}){
 const motor=loop('sawtooth',70,310),shaft=loop('triangle',34,180)
 const shape=wave(new Float32Array(14),
   Float32Array.of(0,.87,.672,.23,.285,.337,.138,.068,.114,.147,.071,.064,.039,.031))
 motor.src.setPeriodicWave(shape)
 return (time,{firing,cutoff,motorGain,shaftGain,shaftRatio})=>{
   const hz=Math.max(23,firing+1.572*Math.sin(15*time)+.793*Math.sin(29*time))
   set(motor.gain,motorGain,.044)
   set(motor.f.frequency,cutoff)
   set(motor.src.frequency,hz,.035)
   set(shaft.src.frequency,hz*shaftRatio,.045)
   set(shaft.gain,shaftGain)
 }
}

export function roadContact(set,tread,speed,wet=0,muffled=1){
 const roll=Math.min(1,speed*.09)
 set(tread.gain,(.018*roll+.00193*Math.min(speed,42))*(.565+wet*.56)*muffled)
 set(tread.f.frequency,421+speed*18+wet*357)
}
