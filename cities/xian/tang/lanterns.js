import {P} from './material.js'
import {hip,inscription,lantern,spill} from './carpentry.js'

const sides=[-1,1]

export function pavilion(batch,site){
  const {w,d,bays,h}=site,a=w*.5,b=d*.5
  const g=batch.facade(site)
  hip(batch,site,a+.44,b+.44,4.16,h-4.16,a+.44,.37)
  g.box(0,3.68,0,w,.39,d,P.beam)
  if(batch.level<0)return
  g.floor(-a,-b,a,b,3.665,P.soffit,[0,0,w*.5,d*.5])
  for(let i=0;i<=bays;i++){
    const z=(d-1.4)*(i/bays-.5)
    for(const s of sides){
      const x=(a-.67)*s
      g.rod([x,-.55,z],[x,3.72,z],.194,P.column,7,.16,false)
      if(batch.level<1)continue
      g.box(x,3.19,z,.61,.51,.61,P.copper)
      g.box(x,-.17,z,.49,.55,.49,P.stone)
      if(i<bays){
        const v=z+(d-1.4)*.5/bays
        g.rod([x,3.06,v],[x,3.71,v],.02,P.ink,3,.02,false)
        lantern(g,x,2.89,v,.34)
      }
    }
    if(batch.level>=1){
      g.box(0,3.34,z,w-.31,.28,.37,P.beam)
      spill(g,0,z,w*.79,.72)
    }
  }
  for(const j of [0,2])inscription(batch.facade(site,j),site.name,0,3.07,b+.05,w-.62,.91)
}

export function gate(batch,site){
  const g=batch.facade(site)
  g.box(0,-.45,0,6.6,6.94,15,P.column)
  g.box(0,6.37,0,7.5,.36,16,P.light)
  g.box(0,6.72,0,6.1,2.85,14.5,P.beam)
  hip(batch,site,4.37,8.69,9.63,2.5,4.37,.67)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i),x=(i%2?7.5:3.3),d=i%2?3.3:7.5
    f.wall(-x+.6,1,x-.6,5.97,d+.04,P.bloom,[0,0,i%2?3:1,1])
    f.wall(-x+.37,6.84,x-.37,9.29,d-.21,P.screen,[0,0,i%2?7:3,1])
    if(i%2===0)inscription(f,'kaiyuan',0,2.95,d+.19,5,1.22)
  }
}

export function step(batch,site){
  batch.facade(site).box(0,-.68,0,site.w,.68,site.d,P.stone)
}
