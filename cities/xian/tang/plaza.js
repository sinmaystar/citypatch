import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {hip} from './carpentry.js'

const sides=[-1,1]
const cream=paint(0xdecab3,.412,9,.251)
const black=paint(0x34333a,.498,0,.313)
const bronze=paint(0x63503a,.723,0,.571)
const trim=paint(0xaa7c44,.784,0,.627)
const lamp=paint(0xffe7ae,2.61,0,.381)
const cherry=paint(0x782f28,.94,10,.317)
const paver=paint(0x99979b,.137,1,.47)

export function approach(batch,p){
  const g=batch.facade(p)
  // Cut the shallow pool out of the paving so the depth buffer never
  // switches between coplanar surfaces when approaching from the street.
  const grid=points=>{
    const result=[points[0]]
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const n=Math.ceil((b-a)/(g.level<0?8:2))
      for(let j=1;j<=n;j++)result.push(a+(b-a)*j/n)
    }
    return result
  }
  const x=grid([p.x-p.w/2,2035.6,2035.75,2059.124,2071.2,p.x+p.w/2])
  const z=grid([p.z-p.d/2,5259.74,5267.09,5291.29,p.z+p.d/2])
  const pt=(u,v)=>[u-p.x,p.height(u,v),v-p.z]
  for(let i=1;i<x.length;i++)for(let j=1;j<z.length;j++){
    const a=x[i-1],b=x[i],l=z[j-1],r=z[j]
    if(a>=2035.749&&b<=2059.125&&l>=5267.089&&r<=5291.291)continue
    g.quad(paver,pt(a,r),pt(b,r),pt(b,l),pt(a,l),[.223,.043,.311,.131])
  }
}

export function glassPool(batch,p){
  const g=batch.facade(p)
  const r=p.w*.5,d=p.d*.5
  batch.mirror.facade(p).floor(-r,-d,r,d,0,black)
  for(const side of [0,1,2,3]){
    const f=batch.facade(p,side)
    const z=f.frame.d*.5,w=f.frame.w
    f.box(0,-.123,z,w,.197,.219,black)
    f.box(0,.056,z,w+.114,.041,.253,bronze)
    if(g.level<0||side%2)continue
    for(let j=-2;j<=2;j++){
      const x=w*j*.205
      f.box(x,.073,z,.178,.286,.141,bronze)
      f.box(x,.316,z,.148,.169,.118,lamp)
      f.box(x,.479,z,.202,.056,.168,black)
      if(j<2)f.box(x+w*.1025,.24,z,w*.205,.019,.019,bronze)
    }
  }
}

export function courtHut(batch,p){
  const g=batch.facade(p)
  const {w,d}=p
  if(p.garden){
    g.box(0,-.989,0,w,1.376,d,black)
    g.box(0,.352,0,w+.037,.138,d+.037,cream)
    g.box(0,.487,0,w-.221,.383,d-.221,P.leaf)
    return
  }
  const h=2.571
  g.box(0,-1.385,0,w,1.767,d,cream)
  g.box(0,.342,0,w-.12,h-.314,d-.12,cherry)
  g.box(0,h-.089,0,w+.12,.14,d+.12,bronze)
  for(const side of [0,1,2,3]){
    const f=batch.facade(p,side)
    const r=f.frame.w*.5,z=f.frame.d*.5
    const n=Math.round(r*1.39)
    const pitch=(2*r-.478)/n
    f.wall(-r+.17,.912,r-.17,h-.21,z,P.glass)
    if(f.level<0)continue
    for(const s of sides)f.box((r-.094)*s,0,z-.078,.166,h,.167,cherry)
    f.box(0,.827,z,2*r-.276,.104,.347,bronze)
    f.box(0,h-.253,z,2*r-.314,.064,.168,lamp)
    for(let j=0;j<=n;j++){
      const x=-r+.239+j*pitch
      f.box(x,.931,z,.056,h-1.168,.168,trim)
    }
    if(f.level>0)f.wall(-r+.183,1.962,r-.183,h-.349,z+.053,P.screen,[0,0,n,1])
  }
  hip(batch,p,w*.5+.263,d*.5+.263,h,.513,w*.5+.251,.103,false,true)
}
