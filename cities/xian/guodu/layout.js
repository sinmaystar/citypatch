import {facultyKeys,teachingDistrict} from './teaching-plan.js'
import {promenade} from './promenade.js'
import {studentCentre} from './student.js'
import {firstField} from './first-field.js'
import {parking} from './access.js'
import {shiguang} from './street.js'
import {sports} from './sports.js'
import {nightMarket} from './market.js'
import {hanlin} from './hanlin.js'
import {yingbin} from './yingbin.js'
import {international} from './international.js'
import {Campus} from './campus.js'
import {normalUniversity} from './normal.js'
import {northwest,teaching} from './northwest.js'

const key=(x,z)=>x+z*32768
// The survey leaves several libraries unnamed. Use the first vertex of
// the original ring to avoid claiming another campus with the same name.
const rings=new Set([
  ...facultyKeys,
  [-6877.125,13553.25],[-6943.125,13787],[-6937.125,13666],[-6943.625,13645.75],
  [-7180.25,13614.5],[-6267.625,13514.75],[-6269.5,13594.25],
  [-6541.5,13561.5],[-6393.125,13566.375],
  [-5054.25,11677],[-4922.375,11420],[-4992.75,11420],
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
  normalUniversity(q)
  international(q)
  yingbin(q)
  hanlin(q)
  nightMarket(q)
  sports(q)
  parking(q)
  firstField(q)
  shiguang(q)
  studentCentre(q)
  promenade(q)
  teachingDistrict(q)
  return data.guodu=q
}
