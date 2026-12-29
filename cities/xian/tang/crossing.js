import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {spill,turned} from './carpentry.js'

const brass=paint(0x8a713c,.31,0,.59)
const bronze=paint(0x4c3930,.273,0,.514)
const glow=paint(0xffdea3,2.023,7,.19)
const lx=paint(0xedaf61,1.04,0,.11)

export function lanternPost(g,x,z,on,lift=0){
  if(g.level<1)return
  const y=1.075+lift
  g.box(x,y,z,.249,.083,.249,bronze)
  if(!on){
    g.box(x,y+.083,z,.204,.055,.204,brass)
    return
  }
  g.box(x,y+.083,z,.214,.311,.214,glow)
  g.box(x,y+.394,z,.286,.063,.286,bronze)
  if(g.level<2)return
  for(const a of [-1,1])for(const b of [-1,1]){
    g.box(x+a*.103,y+.083,z+b*.103,.026,.312,.026,bronze)
  }
  for(const side of [-1,1]){
    g.wall(x-.113,y+.263,x+.113,y+.284,z+side*.109,lx)
    g.box(x+side*.106,y+.288,z,.014,.021,.223,lx)
  }
  g.box(x,y+.461,z,.203,.051,.203,brass)
  turned(g,x,y+.506,z,[[0,.058],[.049,.071],[.089,.009]],bronze,5)
  spill(g,x,z,5.013,.494)
}
