const {min,sin}=Math

export function cabinAudio(sound){
 let loops
 return (playing,trip)=>{
   const riding=!!trip
   const audible=playing&&riding&&sound.active&&sound.ready
   if(audible&&!loops){
     loops={motor:sound.loop('triangle',66,1200),
       rumble:sound.loop('noise',0,356),vent:sound.loop('noise',0,1763)}
   }
   if(loops){
     const t=sound.time,speed=trip?.speed??0,fraction=min(1,speed*.098)
     const {motor,rumble,vent}=loops
     motor.src.frequency.setTargetAtTime(66+speed*26.113,t,.176)
     motor.gain.setTargetAtTime(audible?fraction*(.007+.007*sin(t*1.1)**2):0,t,audible?.176:.049)
     rumble.gain.setTargetAtTime(audible?.089+.098*fraction:0,t,audible?.176:.049)
     vent.gain.setTargetAtTime(audible?.021+.033*fraction:0,t,audible?.176:.049)
   }
   if(riding)return {ambience:.434}
 }
}
