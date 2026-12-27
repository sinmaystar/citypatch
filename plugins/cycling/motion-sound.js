import {combustionVoice,roadContact} from '../../src/gameplay/driving/road-sound.js'

const {abs,min,max}=Math

export function cyclingVoice(bank){
 const {loop,set,pulse}=bank
 const engine=combustionVoice(bank)
 const tread=loop('noise',0,430),freewheel=loop('noise',0,770)
 let lastNoise=-1
 return {update(time,v){
   const bike=v.kind==='bike',speed=abs(v.speed)
   const push=min(1,speed*.088),roll=min(1,speed*.09)
   const firing=bike?37+speed*4.4-max(0,min(speed-13,1))*27:32+speed*5.693-max(0,min(speed-11,1))*24
   const loud=.047+.029*push+min(speed,50)*.000983
   engine(time,{firing,cutoff:314+speed*15+push*(bike?433:760),
     motorGain:bike?0:loud*1.2,shaftGain:bike?0:loud*.457,shaftRatio:.501})
   if(bike){
     set(tread.gain,roll*.024)
     set(tread.f.frequency,2561)
   }else roadContact(set,tread,speed)
   set(freewheel.gain,bike?.019*roll:0)
   set(freewheel.f.frequency,2290)
   if(bike&&speed>.45&&time>lastNoise){
     pulse('noise',4840,1143,.036,.046)
     lastNoise=time+max(.048,.551/speed)
   }
 }}
}
