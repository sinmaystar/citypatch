import {random} from '../../../src/engine/sampling.js'
import {frame} from '../zhonglou/architecture.js'
import {M,room} from './material.js'

const {sin,cos,floor,PI}=Math
const stems=[0x6f8853,0x355e38,0x47683c,0x667548].map(c=>room(c))
const fans=[0x639344,0x378448,0x24633a,0x779f54,0x486b32].map(c=>room(c,0,20))
const foliage=[
 [0x35814d,0x22532e,0x68a33d],[0xa42e4f,0xd2366b,0x782644],
 [0x406534,0x476c27,0x437b4c],[0x226341,0x376d35,0x244e30],
 [0xbc633c,0xd78730,0x9e5840],[0x315940,0x436e31,0x41804c]
].map(row=>row.map(c=>room(c,.12,21)))
const stones=[0x424343,0x5d5857,0x8c877d,0x73665a].map(c=>room(c,.14,8))

function bed(m,p,random){
 const {x,z,w,d,h,y}=p
 const a=x-w/2,b=x+w/2
 const pick=list=>list[floor(random()*list.length)]
 m.box(x,y,z,w,.79,d,M.edge)
 m.box(x,y+.13,z,w+.035,.068,d+.035,M.brass)
 m.box(x,h-.11,z,w+.018,.11,d+.018,M.steel)
 m.floor(a+.14,z-d/2+.14,b-.14,z+d/2-.14,h+.013,M.dark)
 const bamboo=p.kind==='grove'
 if(bamboo){
  for(let j=0;j<179;j++){
   const u=a+.18+random()*(w-.36),v=z+(random()-.5)*(d-.5)
   const du=random()*.66-.33,dv=random()*.65-.325
   const size=3.52+random()*3.55
   m.rod([u,h,v],[u+du,h+size,v+dv],.014+random()*.018,pick(stems),3,.009,false)
   for(let k=0;k<4;k++){
    const t=.49+.131*k+.115*random()
    const r=.437+.667*random(),theta=t*19.48+random()*PI
    const cx=u+t*du,cz=v+t*dv,cy=h+size*t
    const dx=r*cos(theta),dz=r*sin(theta)
    m.quad(pick(fans),[cx-dx,cy,cz-dz],[cx+dx,cy,cz+dz],
     [cx+dx,cy+1.52*r,cz+dz],[cx-dx,cy+1.52*r,cz-dz])
   }
  }
 }
 for(let j=0;j<(bamboo?86:29);j++){
  const x=a+.2+random()*(w-.4),v=z+(random()-.5)*(d-.43)
  const size=.45+.55*random(),palette=pick(foliage)
  for(let k=0;k<14;k++){
   const angle=2.4*k+j
   const dx=size*cos(angle),dz=size*sin(angle)
   const t=k/14,r=.19+.61*t,spread=.08+random()*.095
   const top=h+size*(.91-.67*t+random()*.365)
   const fold=top-.18+.34*t
   const mid=[x+r*dx*.54,fold,v+r*dz*.54]
   const tip=[x+r*dx,top,v+r*dz]
   const tint=pick(palette)
   const left=[mid[0]+dz*spread,fold-.046,mid[2]-dx*spread]
   const right=[mid[0]-dz*spread,fold-.046,mid[2]+dx*spread]
   m.quad(tint,[x,h,v],left,tip,right,[.5,0,0,.5,.5,1,1,.5],[.37,.72,1,.94])
  }
  if(j%3===0){
   const r=.08+random()*.21
   m.rod([x,h,v],[x+.1,h+r,v],r*1.22,pick(stones),5,.082)
  }
 }
}

function pond(m,stream,p,site){
 const {x,z,w,d,h,y}=p
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
 m.box(x,y,z,w,h-y-.136,d,M.edge)
 m.floor(a,c,b,e,h-.125,M.pool)
 for(const s of [-1,1]){
  const arm=z+s*(d/2-.1)
  m.box(x,h-.17,arm,w,.17,.32,M.column)
  m.box(x,h-.246,arm+s*.16,w,.071,.051,M.cove)
  m.box(x+s*(w/2-.088),h-.17,z,.18,.17,d,M.column)
  m.box(x,h-.123,arm-s*.186,w-.71,.023,.021,M.cool)
 }
 const top=site.floors[8].y
 const line=z-1.5
 m.box(49,top-.98,line,22,.98,2.21,M.ivory)
 for(const s of [-1,1]){
  m.box(49,top-.72,line+s*1.12,22,.46,.113,M.column)
  m.box(49,top-.364,line+s*1.19,22,.067,.04,M.cove)
  m.box(50,top-1.09,line+s*.21,16.54,.138,.104,M.dark)
  m.box(50,top-1.093,line+s*.29,16.54,.047,.057,M.rose)
 }
 m.box(50,top-1.031,line,16.37,.056,.367,M.rose)
 for(let i=0;i<103;i++){
  const x=41.93+i*.158
  m.wall(x-.021,top-1.086,x+.021,top-1.04,line+.324,M.white)
 }
 for(const s of [-1,1]){
  stream.wall(x-8.15,h-.1,x+8.15,top-1.023,line+.106*s,M.water)
  for(let i=0;i<3;i++){
   const dz=(.38+.4*i)*s
   stream.quad(M.mist,[x-8.35,h-.124,line+dz],[x+8.35,h-.124,line+dz],
    [x+8.15,h+1.63-i*.45,line+.127*s],[x-8.15,h+1.63-i*.45,line+.127*s])
  }
 }
}

export function garden(batch,clear,site){
 const m=frame(batch,0,0,0),water=frame(clear,0,0,0)
 const sample=random(572281)
 for(const p of site.plant){
  if(p.kind==='grove'||p.kind==='garden')bed(m,p,sample)
  if(p.kind==='pool')pond(m,water,p,site)
 }
}
