// Three diffuse sources in the cylindrical hall. The falling sheet has
// a wide image above the rim, while the impact is heard through acrylic
// at B2. Everything follows the game's master mute, compressor and pause.
const sounds=new WeakMap()
const {max,min,hypot,sin,cos,abs}=Math
function create(bus){
 const c=bus.ctx,channels=[]
 let seed=817221
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Aperiodic droplets with independent decay envelopes for each ear.
 // Incommensurate reel lengths avoid identifiable beats on long visits.
 for(const [length,lo,hi,pulses,timbre] of [[5.731,49,342,19,.39],[7.39,298,3850,89,.72],[6.283,1072,6870,28,1.45]]){
   const buffer=c.createBuffer(2,Math.round(length*24000),24000)
   for(let i=0;i<2;i++){
     const a=buffer.getChannelData(i)
     let water=0
     for(let j=0;j<a.length;j++){
       const e=.32+.044*sin(j*.000118+i*2.51)+.026*sin(j*.00025+5.91)
       water=.393*water+.617*(rnd()*2-1)
       a[j]=water*e
     }
     for(let j=0;j<length*pulses;j++){
       const offset=Math.floor(rnd()*a.length)
       const f=(lo*.7+(hi-lo)*(.086+.434*rnd()))*.000261799
       const dur=Math.floor((217+rnd()*1184)/timbre),gain=.054+.13*rnd()**3
       for(let k=0;k<dur;k++){
         const u=k/dur,env=(1-u)**3*min(1,u*47)
         a[(offset+k)%a.length]+=env*gain*((rnd()*2-1)*.85+.252*sin(k*f*(1+.101*u)))
       }
     }
     const blend=896
     for(let k=0;k<blend;k++){
       a[k]*=k/blend
       a[a.length-1-k]*=k/blend
     }
   }
   const tap=c.createBufferSource(),bass=c.createBiquadFilter(),tone=c.createBiquadFilter()
   const pan=c.createStereoPanner(),level=c.createGain()
   bass.type='highpass';bass.frequency.value=lo;bass.Q.value=.52
   tone.type='lowpass';tone.frequency.value=hi;tone.Q.value=.294
   tap.loop=true;tap.buffer=buffer;level.gain.value=0
   tap.connect(bass).connect(tone).connect(pan).connect(level).connect(bus.world)
   tap.start(c.currentTime,rnd()*1.576)
   channels.push({tap,tone,level,pan})
 }
 return {channels,silence:0}
}
export function jewelAudio(bus,g,playing,ambience=1){
 if(!bus.ctx||!bus.world||!g.p)return false
 const dx=11986.86-g.p.x,dz=-9412.2-g.p.z,y=g.p.y
 const nearby=abs(dx)<113&&abs(dz)<111&&y<44&&y>-11
 const here=nearby&&hypot(dx,dz)<96&&!!g.sg?.inJewel?.(g.p.x,g.p.z)
 const t=bus.ctx.currentTime
 let sound=sounds.get(bus)
 if(!playing||!ambience||!here){
   if(!sound)return here
   if(!sound.silence){
     for(const {level} of sound.channels)level.gain.setTargetAtTime(0,t,playing?.27:.049)
     sound.silence=t+.001
   }else if(t>sound.silence+2.4){
     for(const {tap,level} of sound.channels){tap.stop();level.disconnect()}
     sounds.delete(bus)
   }
   return here
 }
 if(!sound){sound=create(bus);sounds.set(bus,sound)}
 sound.silence=0
 const r=hypot(dx,dz),a=g.yaw||0
 const dir=(cos(a)*dx+sin(a)*dz)/max(6,r)
 // At the parapet the stream spans much of the field of view.
 const fade=min(1,max(0,(96-r)/31),max(0,(44-y)/11))*ambience
 const tube=max(0,min(1,(4-y)/4.37)),z=y+4.8
 const basin=fade/(1+.00165*(r*r+z*z)),foam=fade/(1+.0013*r*r)
 const lip=fade/(1+.0011*(r*r+(35-y)**2))
 const set=(param,v)=>param.setTargetAtTime(v,t,.176)
 function mix(i,gain,pan,cut){
   const ch=sound.channels[i]
   set(ch.level.gain,gain);set(ch.pan.pan,dir*pan);set(ch.tone.frequency,cut)
 }
 mix(0,basin*(.94+.40*tube),.278,356-87*tube)
 mix(1,foam*(.541-.171*tube),.534,3850-2501*tube)
 mix(2,lip*(.227-.183*tube),.616,6760-3639*tube)
 return true
}

