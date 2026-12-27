import {combustionVoice} from '../../src/gameplay/driving/road-sound.js'

const {abs,min}=Math

export function boatingVoice(bank){
 const {loop,set}=bank
 const engine=combustionVoice(bank)
 const wake=loop('noise',0,430)
 return {update(time,v){
   const speed=abs(v.speed),push=min(1,speed*.088)
   const loud=.047+.029*push+min(speed,50)*.000983
   engine(time,{firing:49+speed*2.62,cutoff:314+speed*15+push*433,
     motorGain:loud,shaftGain:loud*.827,shaftRatio:.503})
   set(wake.gain,speed*.0086)
   set(wake.f.frequency,1350)
 }}
}
