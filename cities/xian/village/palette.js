import {paint} from '../heritage/finishes.js'

export const p={
  plaster:paint(0xb5afa2,.21,1),stone:paint(0x8d8881,.19,1),cement:paint(0x77756c,.16,1),
  jade:paint(0x567567,.22,1),plum:paint(0x74443e,.22,1),white:paint(0xe4e0d3,.31,1,.18),
  brick:paint(0x925f4a,.17,2),tile:paint(0xd6d2c8,.28,3,.25),tea:paint(0xb19272,.21,3,.18),
  glass:paint(0x26383f,.13,4,.66),shade:paint(0x232e30,.09,4,.35),
  frame:paint(0xb2aead,.21,5,.38),lead:paint(0x525953,.2,5,.28),blue:paint(0x366581,.21,5,.25),
  steel:paint(0x322f31,.15,5,.21),black:paint(0x1d1b1b,.09,5,.11),red:paint(0xa12926,.32,5,.24),
  rust:paint(0x7c4632,.17,5,.26),yellow:paint(0xd3a03d,.38,5,.31),gold:paint(0xd4af6c,.51,5,.45),
  paper:paint(0xfff2cb,.59,1),wall:paint(0xc3b9ab,.23,7),wood:paint(0x865337,.24,8),
  shutter:paint(0x6b7275,.18,10,.31),grille:paint(0x4c4b48,.16,11,.34),
  iron:paint(0x38373a,.17,12,.29),canopy:paint(0x9c5242,.29,12,.24),
  opal:paint(0xc0b8a7,.49,13,.21),asphalt:paint(0x8f8e87,.172,14,.16),
  pavers:paint(0xb7afa3,.19,15,.19),walk:paint(0xaba196,.21,16,.11),
  bulb:paint(0xffd38d,3.27,0,.19),strip:paint(0xffefe0,2.24,0,.24),
  walnut:paint(0x633d2c,.16,8),bamboo:paint(0xc29561,.26,8)
}
export const walls=[0xbfbdb4,0xcac6ba,0xc3b8a7,0xd7d4ce,0xb8b6b1,0xd2cabc,0xb3a393,0xb4afa8]
export function cladding(seed,layer=3){
  return paint(walls[seed%walls.length],.228,layer,.146)
}

// Camera-independent roof colours from local survey profiles. The common
// blue sheet and slate grey dominate the 50 blocks with a roof sample.
const roofs={1:0x525657,2:0x656769,3:0x77797a,9:0x6c737b,10:0x8b96a0,12:0x596f81,13:0x5085a8,14:0x699db2}
export function sheeting(sample,seed){
  return paint(roofs[sample]??roofs[[9,10,12,13][seed%4]],.158,6,.27)
}
