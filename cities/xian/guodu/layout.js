import {Campus} from './campus.js'
import {northwest,teaching} from './northwest.js'

const key=(x,z)=>x+z*32768
// The survey leaves several libraries unnamed. Use the first vertex of
// the original ring to avoid claiming another campus with the same name.
const rings=new Set([
  [-6803.75,12796.375],...teaching.map(t=>t.start),
  [-6740.75,12687.75],[-6709.875,12654.5],[-6699,12617],
  [-6690.375,12564.375],[-6682.25,12683.25],[-6665.5,12633.875]
].map(([x,z])=>key(x,z)))

export function claimsGuodu(f){
  return f.left> -7400&&f.right< -4500&&f.top>11200&&f.bottom<14000&&rings.has(key(f.pts[0],f.pts[1]))
}

export function installGuodu(data){
  if(data.guodu)return data.guodu
  const q=new Campus(data)
  northwest(q)
  return data.guodu=q
}
