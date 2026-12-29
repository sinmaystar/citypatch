import {paint} from '../heritage/finishes.js'
import {P} from './material.js'

const granite=paint(0x8b857c,.226,9,.271)
const bark=paint(0x5c4236,.152,9,.073)
const hidden=paint(0xf2be74,1.762,0,.137)
const steel=paint(0x3a3d3d,.099,0,.497)
const wood=paint(0x835738,.311,10,.231)

export function courtseat(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  g.box(0,-.326,0,2.19,.753,2.19,granite)
  g.floor(-1,-1,1,1,.433,bark)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    f.box(0,.383,1.04,2.152,.116,.139,P.dark)
    if(g.level===0){
      f.box(0,.404,1.348,2.664,.087,.474,wood)
      continue
    }
    for(const s of [-1,1]){
      f.box(s*.749,.019,1.311,.141,.392,.26,steel)
      f.box(s*.749,.353,1.362,.171,.078,.474,steel)
    }
    for(let j=0;j<4;j++){
      f.box(0,.421,1.167+j*.132,2.165+j*.246,.074,.116,wood)
    }
    f.wall(-.643,.331,.643,.362,1.117,hidden)
  }
}
