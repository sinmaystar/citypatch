import {eaves} from './eaves.js'
import {P,letters} from './material.js'

export function academicFace(g,s){
  const {w,bays,tower}=s,p=w/bays
  if(tower)eaves(g,s)
  for(let i=0;i<bays;i++){
    const x=(i+.5)*p-w/2,r=p/2-.41
    g.wall(x-r,.12,x+r,16.94,.095,P.sand)
    if(g.level<0){
      g.wall(x-r+.1,.36,x+r-.1,16.95,.173,P.slot,[0,0,3,5])
      continue
    }
    for(let j=0;j<5;j++){
      const y=j*3.4+.57
      g.wall(x-r+.11,y,x+r-.11,y+2.39,.226,P.glass,[0,0,4,2])
    }
    if(tower)g.wall(x-r+.1,19.5,x+r-.1,23.23,.23,P.curtain,[0,0,3,2])
  }
  if(g.level<0)return
  for(let i=0;i<5;i++)g.box(0,i*3.4,.24,w+.17,.3,.54,P.sand)
  g.box(0,17.06,.24,w+.58,.49,.92,P.cream)
  if(!tower)return
  g.box(0,17.48,.24,w+.11,1.87,.84,P.sand)
  letters(g,s.inscription,0,17.65,.736,5.33,1.43,P.bronze)
  g.box(0,23.36,.23,w+.17,.46,.94,P.trim)
  if(s.inscription!=='wenlan')return
  g.box(0,4.08,2.68,11.29,.28,5.68,P.plinth)
  g.box(0,3.61,5.45,11.19,.52,.21,P.bronze)
  letters(g,s.inscription,0,3.682,5.569,1.69,.373,P.gold)
  g.wall(-2.72,.12,2.72,3.18,.571,P.glass,[0,0,4,1])
  for(const i of [-2,-1,0,1,2])g.box(i*1.36,.02,.591,.094,3.18,.113,P.steel)
  for(const sign of [-1,1]){
    g.box(sign*.13,.897,.674,.062,.69,.096,P.silver)
    g.box(sign*2.44,4.025,2.9,1.95,.073,.171,P.light)
  }
}
