import {P,paint} from '../zhonglou/material.js'
import {wrapper} from '../zhonglou/artwork.js'
import {palette} from './wrappers.js'

const walnut=paint(0x512b1f,.231,0,.29,4)
const enamel=paint(0x3f292a,.39,0,.45)
const brass=paint(0xddb470,.819,0,.71)
const bulb=paint(0xffe7b7,1.98,0,.31,2)
const board=paint(0xdfbe99,.794,1,.18)
const sides=palette.map(([,hex])=>paint(parseInt(hex.slice(1),16),.77,0,.36))
const perfume=new Set(['beauty','paris','skin'])
const gifts=new Set(['pastry','gifts','tea','flavor','souvenir'])

// Closed display case. Only the front and returns are visible through
// the window. Leave the hidden bottom and rear out of the near mesh.
function carton(m,x,y,z,r,h,d,face,uv,side){
  m.wall(x-r,y,x+r,y+h,z,face,uv)
  m.floor(x-r,z-d,x+r,z,y+h,side)
  for(const a of [x-r,x+r]){
    m.quad(side,[a,y,z-d],[a,y,z],[a,y+h,z],[a,y+h,z-d],undefined,[.45,.74,.91,.64])
  }
}

function sample(m,k,x,y,z,r,h,bottle){
  const uv=[(k+.033)/8,.016,(k+.967)/8,.984]
  const top=bottle?h*.686:h
  const depth=r*1.32
  carton(m,x,y,z,r,top,depth,wrapper,uv,sides[k])
  if(!bottle)return
  const t=y+top,b=t+h*.1,u=r*.416
  m.quad(sides[k],[x-r,t,z],[x+r,t,z],[x+u,b,z-.025],[x-u,b,z-.025])
  for(const s of [-1,1]){
    const a=x+r*s,c=x+u*s
    m.quad(sides[k],[a,t,z-depth],[a,t,z],[c,b,z-.025],[c,b,z-.025-u*2])
  }
  carton(m,x,b,z-.021,u,h*.214,u*2,k%2?enamel:brass,undefined,brass)
  m.wall(x-u,b,x+u,b+.012,z-.017,P.gold)
}

export function display(m,x,v,base,width,id,serial){
  const scent=perfume.has(id)
  if(!scent&&!gifts.has(id))return false
  const a=x-width*.5+.08,b=x+width*.5-.08
  m.box(x,base+.24,v+.222,b-a,.577,.334,walnut)
  m.wall(a,base+.817,b,base+2.691,v+.076,board,undefined,[.61,.61,.94,.94])
  for(const u of [a,b])m.box(u,base+.26,v+.232,.049,2.48,.367,brass)
  for(let j=0;j<=3;j++){
    const y=base+.818+.61*j
    m.floor(a,v+.062,b,v+.413,y,walnut)
    m.wall(a,y,b,y+.039,v+.415,brass)
    if(j>0)m.wall(a+.042,y-.021,b-.042,y,v+.398,bulb)
    if(j===3)break
    const count=j===1?3:4
    for(let i=0;i<count;i++){
      const hero=j===1&&i===1
      const index=serial+j+i
      const bottle=scent&&(hero||index%3!==0)
      const k=scent?index%4:id==='tea'||id==='flavor'?4+index%2:id==='pastry'?7:6
      const h=(hero?.459:.32+.042*(index%3))
      const r=Math.min((b-a)*.39/count,h*(scent?.277:.38))
      const u=a+(i+.5)*(b-a)/count
      const z=v+.349+(i%2)*.034
      if(hero)m.box(u,y+.04,v+.236,r*2.5,.064,.288,enamel)
      sample(m,k,u,y+(hero?.104:.041),z,r,h,bottle)
    }
  }
  return true
}
