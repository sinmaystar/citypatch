import {frame} from '../zhonglou/architecture.js'
import {M,room,light} from './material.js'
import {write,poster} from './art.js'

const head=room(0x17282d)
const yellow=light(0xffdf69,1.7)
const red=room(0xcf1b2f,.19),pink=room(0xc74a98,.17)

function sign(m,z){
 m.box(0,2.775,z,5.88,1.046,.16,head)
 m.wall(-2.92,2.794,-1.93,3.8,z+.088,red)
 write(m,'operator',-2.42,2.897,z+.093,.736,.168)
 m.wall(-2.713,3.178,-2.11,3.48,z+.096,M.white)
 for(let i=0;i<5;i++){
  const x=-2.71+.135*i
  m.wall(x,3.471,x+.064,3.564,z+.096,M.white)
 }
 m.wall(-2.527,3.159,-2.304,3.354,z+.108,red)
 write(m,'station',-.157,3.251,z+.094,2.148,.412)
 write(m,'subway',-.157,2.929,z+.094,2.349,.169)
 for(const i of [0,1]){
  const x=1.775+i*.681
  m.wall(x-.325,2.98,x+.322,3.624,z+.1,i?pink:red)
  write(m,i?'line3':'line2',x,3.125,z+.106,.264,.376)
 }
}

export function concourse(batch,clear,y){
 const m=frame(batch,5.97,y,3997,-Math.PI/2),g=frame(clear,5.97,y,3997,-Math.PI/2)
 m.wall(-2.93,0,2.93,4.127,-9.88,M.column)
 m.floor(-2.91,-9.88,2.91,.124,.021,M.floor)
 m.floor(-2.91,-9.88,2.91,0,3.768,M.ceiling)
 m.wall(-2.94,3.752,2.94,4.128,0,M.column)
 for(const s of [-1,1]){
  m.box(s*2.836,0,-4.97,.208,4.13,9.94,M.column)
  m.box(s*2.712,.02,-4.97,.152,.36,9.94,M.steel)
  m.box(s*2.341,3.596,-5,.21,.14,9.57,M.cool)
  m.box(s*2.654,1.981,-5,.174,.157,9.6,red)
  m.box(s*2.828,0,.124,.231,2.802,.25,M.steel)
  m.box(s*2.62,0,.143,.094,2.785,.148,M.cool)
  m.wall(s*1.04,.654,s*2.49,2.622,-9.8,poster(s>0?4:3))
  m.box(s*1.197,.031,-4.94,.32,.058,9.861,yellow)
  for(let i=0;i<3;i++){
   const z=-7.75+i*.587
   m.box(s*.804,0,z,.734,.824,.312,M.steel)
   m.box(s*.804,.811,z,.721,.182,.327,head)
   m.wall(s*.651,.829,s*.973,.92,z+.167,M.cool)
  }
 }
 m.wall(-.862,.44,.862,2.646,-9.813,head)
 write(m,'inward',0,1.646,-9.72,1.152,.431,0xffdf69)
 write(m,'trains',0,1.127,-9.72,.931,.204)
 sign(m,.094)
 sign(m,-5.02)
 g.wall(-2.59,.014,2.59,2.83,.065,M.glass)
 for(let j=-2;j<=2;j++)m.box(1.281*j,0,.074,.068,2.789,.118,M.steel)
 for(const s of [-1,1]){
  m.box(s*.137,1.006,.17,.048,.796,.056,M.champagne)
  m.wall(s*.25,1.208,s*2.515,1.447,.143,red)
  write(m,'metro',s*1.374,1.261,.151,1.635,.137)
  m.wall(s*.067,.134,s*2.572,.219,.123,M.steel)
 }
}
