import {combustionVoice,roadContact} from '../../src/gameplay/driving/road-sound.js'

const {abs,min,max,sin}=Math
const cylinders={huracan:10,amggt:8,carrera:6,gtr:6,es:6,mini:3,swift:3}

export function drivingVoice(bank){
 const {loop,set,pulse}=bank
 const engine=combustionVoice(bank)
 const tread=loop('noise',0,430),rubber=loop('noise',0,1670)
 rubber.f.type='bandpass';rubber.f.Q.value=3.6
 const spur=loop('sine',713,879)
 const shower=loop('noise',0,4902)
 const note=loop('sine',382,1750)
 const discA=loop('sawtooth',397,1362),discB=loop('triangle',499,1648)
 const lift=loop('sine',939,2116)
 let previous=null,click=-1,lastShift=0,lastBlink=-1
 return {
   off(){previous=null},
   update(time,v){
     const model=v.model,k=v.rpm!=null?v:null
     const ev=!!v.ev,inside=v.view===1,wet=v.wet||0
     const speed=abs(v.speed),push=k?.load??min(1,speed*.088)
     const rain=v.rain||0,muffled=inside?.716:1,rev=k?.rpm||0
     const firing=model?rev/120*(cylinders[model]||4):37+speed*4.4-max(0,min(speed-13,1))*27
     const cycle=sin(time*11.17)
     const loud=(.047+.029*push+min(speed,50)*.000983)*muffled
     engine(time,{firing,cutoff:314+speed*15+push*433,
       motorGain:ev?0:loud,shaftGain:ev?0:loud*.827,shaftRatio:.501})

     set(spur.gain,ev?min(1,speed*.239)*(.011+.031*push)*muffled:0,.065)
     set(spur.f.frequency,max(400,min(4410,562+rev*.169)))
     set(spur.src.frequency,131+rev*.09165,.052)
     set(lift.gain,ev?min(1,speed*.17)*(.0022+push*.0028+(v.brake?.002:0))*muffled:0)
     set(lift.src.frequency,467+rev*.1137,.067)
     const slip=k?.squeal||0
     set(rubber.gain,slip*(.121-.068*wet)*muffled,.033)
     set(rubber.f.frequency,937+speed*13+133*cycle)
     set(note.gain,slip*slip*.022*(1-wet*.642)*muffled,.045)
     set(note.src.frequency,753+108*slip+39*cycle,.031)
     roadContact(set,tread,speed,wet,muffled)
     set(shower.gain,rain*(inside?.082:.041)*(1+.116*sin(time*2.67)))
     set(shower.f.frequency,inside?1687:3851)

     const horn=v.horn&&model
     const tone=v.category==='hatch'?449:v.category==='mpv'?352:399
     set(discA.gain,horn?.092*muffled:0,horn?.013:.048)
     set(discB.gain,horn?.064*muffled:0,horn?.018:.056)
     set(discA.src.frequency,tone+cycle*1.5,.033)
     set(discB.src.frequency,tone*1.239+cycle*.42,.029)
     if(k&&previous===v.id&&k.shift>.121&&lastShift===0){
       pulse('noise',733,110,.079,.027)
       pulse('sine',79,43,.17,.041,.031)
     }
     if(model&&inside&&abs(v.turn)>.37&&time>lastBlink){
       pulse('noise',2911,417,.044,.048)
       pulse('sine',1180,482,.019,.014)
       lastBlink=time+.334
     }
     if(model&&v.radar&&v.radar.range<(v.radar.reverse?1.55:1.149)&&speed>.08&&speed<3.69&&time>click){
       const tone=v.radar.reverse?877:1052
       pulse('sine',tone,tone,.061+.076*(1-min(1,v.radar.range)),.04)
       click=time+.104+.31*v.radar.range
     }
     previous=v.id;lastShift=k?.shift||0
   }
 }
}
