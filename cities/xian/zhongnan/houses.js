import {P} from './finishes.js'
import {roof} from './roofs.js'

const {min}=Math

function opening(f,x,y,z,w,h,door){
  const shade=[.77,.78,.64,.64]
  f.wall(x-w/2,y,x+w/2,y+h,z+.04,door?P.oxblood:P.pane,undefined,shade)
  if(f.level<1)return
  const middle=door?P.rust:P.larch
  f.box(x,y-.096,z+.08,w+.22,.116,.22,P.sill)
  f.box(x,y+h,z+.08,w+.171,.135,.18,middle)
  const n=door?2:3
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y,z+.075,.077,h,.078,middle)
  f.box(x,y+h*.73,z+.08,w,.067,.081,middle)
  if(f.level<2)return
  if(door)for(const k of [-1,1]){
    const u=x+w*k*.25
    f.wall(u-w*.22,y+h*.40,u+w*.22,y+h*.715,z+.05,P.shutter,[0,0,2,2])
    f.box(u,y+.06,z+.06,w*.42,h*.302,.058,P.rust)
    f.rod([x+k*.137,y+.91,z+.06],[x+k*.137,y+.91,z+.123],.046,P.bronze)
  }
}

export function house(batch,site){
  const {w,d,eaves,rise,floors,bays}=site
  const level=batch.level
  const wall=floors===1?P.chalk:P.marl
  const f=batch.facade(site)
  const high=eaves/floors
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i),a=g.frame.w*.5,b=g.frame.d*.5
    g.wall(-a,-19,a,.34,b,P.wall,[-a,-19,a,.34],[.53,.55,.83,.88])
    g.wall(-a,.34,a,eaves,b,wall,[-a,0,a,eaves],[.84,.88,.53,.49])
    if(i%2){
      g.quad(wall,[-a,eaves,b],[a,eaves,b],[0,eaves+rise,b],[0,eaves+rise,b],
        [-a,0,a,0,0,rise,0,rise])
      if(level>=0)for(const k of [-1,1]){
        g.beam(k*-a,eaves-.12,0,eaves+rise-.14,b+.07,.19,.15,P.edge)
      }
      continue
    }
    if(level<0)continue
    const span=w/bays
    for(let j=0;j<floors;j++){
      for(let k=0;k<bays;k++){
        const door=j===0&&i===site.front&&k===site.entry
        if(door)g.box(span*(k+.5)-a,-.59,b+.43,2.11,.61,.864,P.stone)
        const y=high*j+(door?.08:.87)
        opening(g,span*(k+.5)-a,y,b,min(span*.64,door?1.71:1.58),min(door?2.51:1.47,high-.98),door)
      }
      if(j)g.box(0,high*j-.12,b,w+.14,.14,.24,P.edge)
    }
    if(level>=1)for(let k=0;k<=bays;k++)g.box(span*k-a,.22,b,.147,eaves-.22,.182,P.larch)
    g.box(0,eaves-.28,b+.09,w+.52,.247,.25,P.rust)
  }
  f.floor(-w/2,-d/2,w/2,d/2,eaves-.11,P.larch)
  roof(batch,site,w+.82,d+.82,eaves,rise,'plain')
}
