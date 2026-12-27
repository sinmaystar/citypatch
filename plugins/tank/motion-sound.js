import {combustionVoice,roadContact} from '../../src/gameplay/driving/road-sound.js'

const {abs,min,max,sin}=Math

export function tankVoice(bank){
 const {loop,set,pulse}=bank
 const engine=combustionVoice(bank)
 const tread=loop('noise',0,430),track=loop('noise',0,770)
 let lastNoise=-1
 return {update(time,v){
   const speed=abs(v.speed),push=min(1,speed*.088),roll=min(1,speed*.09)
   const loud=.047+.029*push+min(speed,50)*.000983
   engine(time,{firing:39+speed*3.27,cutoff:287+speed*7+push*433,
     motorGain:loud*1.65,shaftGain:loud*.827,shaftRatio:.367})
   roadContact(set,tread,speed,v.wet||0)
   set(track.gain,(.047+.153*roll)*(.733+.262*sin(time*46)))
   set(track.f.frequency,618+147*roll)
   if(speed>.45&&time>lastNoise){
     pulse('noise',2136,131,.173,.132)
     lastNoise=time+max(.071,1.04/speed)
   }
 }}
}
