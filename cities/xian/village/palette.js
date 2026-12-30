import {paint} from '../heritage/finishes.js'

export const p={
  absorber:paint(0x29435b,.156,28,.682),
  oldWall:paint(0x97624c,.197,26,.113),
  sage:paint(0x727f44,.17,1),bud:paint(0x909644,.16,1),
  leaf:paint(0x436245,.19,1),water:paint(0x475754,.18,5,.664),
  plaster:paint(0xb5afa2,.21,1),stone:paint(0x8d8881,.19,1),cement:paint(0x77756c,.16,1),
  jade:paint(0x567567,.22,1),plum:paint(0x74443e,.22,1),white:paint(0xe4e0d3,.31,1,.18),
  brick:paint(0x925f4a,.17,2),tile:paint(0xd6d2c8,.28,3,.25),tea:paint(0xb19272,.21,3,.18),
  glass:paint(0x26383f,.13,4,.66),shade:paint(0x232e30,.09,4,.35),
  frame:paint(0xb2aead,.21,5,.38),lead:paint(0x525953,.2,5,.28),blue:paint(0x366581,.21,5,.25),
  steel:paint(0x322f31,.15,5,.21),black:paint(0x1d1b1b,.09,5,.11),red:paint(0xa12926,.32,5,.24),
  rust:paint(0x7c4632,.17,5,.26),yellow:paint(0xd3a03d,.38,5,.31),gold:paint(0xd4af6c,.51,5,.45),
  paper:paint(0xfff2cb,.59,1),wall:paint(0xc3b9ab,.23,7),wood:paint(0x865337,.24,8),
  shutter:paint(0x6b7275,.18,10,.31),grille:paint(0x4c4b48,.16,11,.34),
  iron:paint(0x38373a,.17,12,.29),canopy:paint(0x805247,.26,12,.14),
  opal:paint(0xc0b8a7,.49,13,.21),asphalt:paint(0x8f8e87,.172,14,.16),
  pavers:paint(0xb7afa3,.19,15,.19),walk:paint(0xaba196,.21,16,.11),
  shadeCloth:paint(0xc9967c,.32,1),plumCloth:paint(0x8e2926,.29,1),
  quilt:paint(0x646f81,.25,24),sheet:paint(0xddd5c6,.27,24),linen:paint(0xccae9a,.26,24),
  cotton:paint(0x598481,.23,24),cloth:paint(0x975e58,.23,24),denim:paint(0x425063,.23,24),
  carpet:paint(0x824749,.23,24),ink:paint(0x4c5369,.196,1),apron:paint(0xb49979,.27,23),
  fan:paint(0x82827e,.199,25,.36),tube:paint(0x203f51,.122,5,.71),
  cable:paint(0x252224,.115,5,.112),
  chrome:paint(0xbcc2c3,.26,5,.83),cast:paint(0x454245,.12,5,.51),
  rind:paint(0xdf8531,.21,1),apple:paint(0xbb251e,.21,1),lime:paint(0x96a44c,.19,1),
  flour:paint(0xefd099,.33,1),crust:paint(0xc9823f,.26,1),
  rotor:paint(0x517767,.16,33,.219),
  tarp:paint(0x585d54,.139,32,.18),
  globe:paint(0xffedbe,3.58,31,.24),
  bulb:paint(0xffd38d,3.27,0,.19),strip:paint(0xffefe0,2.24,0,.24),
  teal:paint(0x396765,.23,1),screen:paint(0x7ab8bd,1.08,5,.71),
  floor:paint(0xaba18e,.274,19,.284),goods:paint(0xc39461,.41,18,.11),
  medicine:paint(0xa3bbbc,.462,18,.23),books:paint(0xb39f7c,.268,20,.14),
  bottles:paint(0x8f7550,.279,21,.38),mirror:paint(0x818b8a,.277,22,.9),
  cover:paint(0x645b52,.114,17,.27),
  walnut:paint(0x633d2c,.16,8),bamboo:paint(0xc29561,.26,8)
}
export const walls=[0xbfbdb4,0xcac6ba,0xc3b8a7,0xd7d4ce,0xb8b6b1,0xd2cabc,0xb3a393,0xb4afa8]
export function cladding(seed,layer=3){
  return paint(walls[seed%walls.length],.228,layer,.146)
}

// Camera-independent roof colours from local survey profiles. The common
// blue sheet and slate grey dominate the sampled terraces.
const roofs={1:0x525657,2:0x656769,3:0x77797a,9:0x6c737b,10:0x8b96a0,12:0x596f81,13:0x5085a8,14:0x699db2}
export function sheeting(sample,seed,layer=6){
  return paint(roofs[sample]??roofs[[9,10,12,13][seed%4]],.158,layer,.27)
}
