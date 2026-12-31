import {facets,kite} from './lantern.js'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {street} from './decks.js'
import {diamond,glaze,trim,ink} from './surfaces.js'

const {ceil,hypot}=Math

function lantern(m){
  const dark=m.level<0
  const edge=(a,b)=>m.rod(a,b,.088,M.alloy,5,.088,false)
  const lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
  const uv=p=>[p[0],p[1]]
  kite((a,b,c)=>{
    m.quad(diamond,a,b,c,a,[...uv(a),...uv(b),...uv(c),...uv(a)])
    if(m.level<1)return
    const n=ceil(hypot(...b.map((x,i)=>x-a[i]))/1.58)
    for(let j=1;j<n;j++){
      const t=j/n
      for(const [x,y,z] of [[c,a,b],[a,b,c]]){
        const p=lerp(x,y,t),q=lerp(x,z,t)
        p[2]+=.079
        q[2]+=.071
        m.rod(p,q,.034,M.alloy,4,.034,false)
      }
    }
  })
  for(const j of [0,2]){
    const [a,b,c]=facets[j]
    m.quad(trim,a,b,c,a)
    if(dark)continue
    edge(a,b)
    edge(b,c)
    edge(a,facets[1][1])
    edge(c,facets[1][1])
  }
  for(const i of [0,2])for(const j of [0,1]){
    const a=facets[j][i],b=facets[j+1][i]
    m.quad(trim,a,b,[b[0],b[1],-.12],[a[0],a[1],-.12])
  }
  if(dark)return
  for(const [a,b,c] of facets)if(a[1]===11.8){
    edge(a,b)
    edge(c,b)
  }
  for(let i=0;i<3;i++){
    edge(facets[0][i],facets[1][i])
    edge(facets[1][i],facets[2][i])
  }
}

export function portal(batch,f){
  const {x,z,angle,span,depth,low,width,door}=f
  const m=frame(batch,x,street,z,angle)
  const w=span/2,q=width/2
  if(door===1)lantern(m)
  if(batch.level<0)return
  const a=low-street
  if(door===1){
    m.floor(-w,0,w,4.9,0,M.street)
    for(let i=0;i<4;i++){
      const p=4.9+(depth-4.9)*i/4,q=4.9+(depth-4.9)*(i+1)/4
      m.wall(-w,a*(i+1)/4,w,a*i/4,p,M.smoke)
      m.floor(-w,p,w,q,a*(i+1)/4,M.street)
      m.floor(-w,p,w,p+.057,a*(i+1)/4+.006,M.stone)
    }
  }else m.quad(M.street,[-w,0,.001],[w,0,.001],[w,a,depth],[-w,a,depth])
  m.wall(-w,a-.36,w,a,depth,M.stone)
  for(const s of [-1,1]){
    m.quad(M.stone,[s*w,-1.36,0],[s*w,0,0],[s*w,a,depth],[s*w,a-.61,depth])
    if(door===1)m.quad(M.stone,[s*w,-.47,0],[s*w,0,0],[s*w,0,4.9],[s*w,a,depth])
    m.wall(s*q,-.58,s*w,3.79,.028,glaze)
    m.box(s*(q+.124),-.1,.071,.25,3.88,.36,M.alloy)
    if(door===4)m.box(s*(w-.082),-1.11,depth/2,.167,1.35,depth,M.stone)
  }
  m.box(0,3.186,.061,span,.62,.31,trim)
  m.box(0,3.781,.216,span+.53,.26,1.52,M.alloy)
  m.wall(-w,3.73,w,3.779,.881,M.cove)
  ink(m,['','one','two','three','west'][door],0,3.34,.233,2.36,.292)
  if(batch.level===0)return
  const n=f.bays
  for(let i=1;i<n;i++)m.box((i/n-.5)*width,0,.013,.117,3.19,.143,M.steel)
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5)
    m.box(x,2.87,0,width/n,.312,.173,M.charcoal)
    m.box(x,2.99,.098,.166,.103,.037,M.mirror)
    for(const s of [-1,1]){
      const u=x+s*(width/n*.5-.142)
      m.box(u,.25,.027,.102,2.6,.144,M.alloy)
    }
  }
}
