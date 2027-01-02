import {housingColors,facadeTone} from './cladding.js'

const {floor,max,min,round}=Math
const old=[0xb6a699,0xc7b4a2,0xb3aea3,0xd5cbbd,0xbcb8b0,0xbea68e,0xa79d90,0xc5b5aa]
const stone=[0xe4d5be,0xdcd9d0,0xc4bdb1,0xd3c7ba,0xc1c2ba,0xe3d7c7]
export const metals=[0x969e9f,0xb5bdc2,0x6b8a9c,0x9dacae,0x929999]
export const {tower:apartment,brick:clay,slab:porcelain}=housingColors
export const cement=[0x9e9b8f,0xb2aca2,0x888783,0x99968c,0x777775]
const curtain=[0xbacbd2,0x648893,0x8996a8,0x6c797a,0x7d9190,0xdfd1bf]
export const styles={
  ruin:   {wall:'earth',step:3,bay:3.57,colors:[0x8d806d,0xa8937e,0xa38c75]},
  parking:{wall:'parking',step:3.33,bay:5.3,colors:porcelain},
  dealer: {wall:'ribbon',step:4.2,bay:4.3,colors:metals},
  museum: {wall:'avenue',step:4.25,bay:4.7,colors:stone},
  cover:  {wall:'steel',step:4.4,bay:4,colors:metals},
  shed:   {wall:'warehouse',step:6.2,bay:5.2,colors:metals},
  court:  {wall:'timber',step:3.3,bay:3.16,colors:old},
  lane:   {wall:'lane',step:3.2,bay:3.37,colors:old},
  avenue: {wall:'avenue',step:3.5,bay:3.72,colors:porcelain},
  gallery:{wall:'campus',step:3.65,bay:4.54,colors:stone},
  brick:  {wall:'barred',step:3.15,bay:3.38,colors:clay},
  slab:   {wall:'lane',step:3.12,bay:3.46,colors:porcelain},
  campus: {wall:'campus',step:3.58,bay:4.26,colors:stone},
  tower:  {wall:'apartment',step:3.05,bay:3.63,colors:apartment},
  office: {wall:'office',step:3.92,bay:3.25,colors:curtain},
  mall:   {wall:'hotel',step:4.43,bay:3.74,colors:stone}
}
export const pick=(list,r)=>list[floor(list.length*r)]

export function blockFinish(f,m){
  const row=m.style==='tower'||m.style==='slab'||m.style==='brick'
  const seed=row?m.group:m.r
  return facadeTone(f,pick(styles[m.style].colors,seed),seed)
}

export function storeys(m,height){
  const {step}=styles[m.style]
  const count=max(1,round(height/step))
  return {count,firstHeight:count===1?height:min(height*.58,step+.36)}
}
