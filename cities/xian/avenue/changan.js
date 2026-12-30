import {eachWall,shell,tablet} from '../zhonglou/architecture.js'
import {paint} from '../zhonglou/material.js'

const {max,round}=Math
const fascia=paint(0x222633,.102,0,.315)
const anodised=paint(0x333945,.124,0,.459)
const brass=paint(0xc89c68,.263,0,.363)
const amber=paint(0xe44822,2.91,0,.12,2)
const light=paint(0xf7efdb,3.67,0,.4,2)
const cold=paint(0xcadff5,4.15,0,.4,2)
const glass=paint(0x2a3749,1.39,2,.72,12)
const band=paint(0x374251,1.48,2,.596,13)
const dark=paint(0x1b2430,.863,2,.64,14)

function crown(m,i,site,cap){
  const {span:w}=m,h=site.h
  if(site.id==='oct'){
    if(i===9){
      tablet(m,'changanOffice',.52,cap+1.04,.327,w-.92,2.69,0xc4e6ff,5.41)
    }
    if(i===12)tablet(m,'overseas',-.43,cap+1.13,.327,w-.83,2.23,0xc8e8ff,5.16)
    return
  }
  if(site.bank&&i===2)tablet(m,'bankEast',0,h-3.47,.325,w-.58,2.24,0xaf7468,1.94)
  if(!site.corner||i!==1&&i!==2)return
  const x=w*(i===2?.079:.112)
  if(i===2)m.box(x-7.03,h-4.23,.294,2.48,2.73,.09,amber)
  tablet(m,'hongzhen',x,h-3.567,.338,10.47,2.21,0xf6f7f5,4.73)
  tablet(m,'hongzhenLatin',x,h-4.21,.341,10.54,.615,0xf1f5ff,3.74)
}

// The long side of the western slab is split into three recessed bays.
// Project each floor over the returns so that the corner lights line up.
export function international(batch,site){
  const {id,h,base,floors}=site
  const high=id==='oct',start=base?23.6:0
  const cap=h-(high?5.49:site.corner?5.74:4.64)
  const pitch=(cap-start)/floors
  shell(batch,site,fascia,base??-2)
  eachWall(batch,site,(m,w,i)=>{
    if(w<.9)return
    const edge=w*.5-.026,n=max(1,round(w/1.527))
    const col=round(site.f.x)*7+i*53
    const strips=site.corner||site.bank
    m.wall(-edge,cap,edge,h-.04,.112,fascia)
    if(strips){
      m.wall(-edge,start,edge,cap-pitch,.099,glass,[col,0,col+n,floors-1])
      m.wall(-edge,cap-pitch,edge,cap,.099,band,[col,floors-1,col+n,floors])
    }else{
      m.wall(-edge,start,edge,cap,.099,high?dark:glass,[col,0,col+n,floors])
    }
    if(w>7)crown(m,i,site,cap)
    if(m.level<0)return
    m.wall(-edge,h-.212,edge,h-.103,.207,anodised)
    for(let j=0;j<floors;j++){
      const y=start+j*pitch
      m.wall(-edge,y,edge,y+pitch*.227,.169,anodised)
      if(m.level<1)continue
      m.wall(-edge,y+.091,edge,y+.204,.185,fascia)
      if(high&&w>8&&j>0){
        const width=w/n
        for(let a=0;a<n;a++){
          const x=width*(a+.5-n/2)
          m.wall(x-.273,y+.177,x+.273,y+.252,.194,j%6===0?light:cold)
        }
      }
    }
    if(m.level===0)return
    for(let k=0;k<=n;k++){
      const x=2*edge*(k/n-.5)
      const width=k===0||k===n?.108:k%5===0?.052:.028
      m.wall(x-width,start,x+width,cap,.224,fascia)
      m.wall(x-.033,cap,x+.033,h-.113,.197,anodised)
      if(m.level===2&&k%3===2)m.wall(x-width,cap-.14,x+width,cap-.059,.23,brass)
    }
  })
}
