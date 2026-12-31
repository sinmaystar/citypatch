import {paint} from '../heritage/finishes.js'
import {room} from '../mall/material.js'
import words from './lettering.json' with {type:'json'}

const {retail,...text}=words
export const labels=[...Object.values(text),...Object.values(retail)].flat()
export const trim=paint(0x454243,.06,0,.3)
export const reveal=paint(0x322d2c,.05,0,.14)
export const red=paint(0x934439,.14,0,.16)
export const shadow=paint(0x341f19,.04,0,.11)
export const basalt=paint(0x615f5a,.04,2,.12)
export const mortar=paint(0xabaa9f,.04,2,.06)
export const roofTile=paint(0x434749,.06,21,.16)
export const channel=paint(0xc1c4c2,.31,20,.283)
export const glaze=paint(0x56747c,.195,200,.684)
export const diamond=paint(0x647c85,.31,201,.79)
export const screen=room(0x3e5082,.51,39)
export const soffit=room(0x423932,.21,40)
export const wood=room(0xbf895a,.31,8)

export function ink(m,key,x,y,z,w,h,color=0xfff0dc,energy=1.72){
  const text=words[key]??key
  const layer=41+labels.indexOf(text)
  if(layer<41)throw Error('Missing inscription '+key)
  m.wall(x-w/2,y,x+w/2,y+h,z,paint(color,energy,layer,0,2))
}
