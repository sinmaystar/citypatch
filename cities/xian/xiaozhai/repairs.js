import {hash} from '../../../src/models/structures/kit.js'
import {inspectionCover} from '../streets/utilities.js'

const {ceil,hypot}=Math

// Centres estimated by tracing the maintenance covers and the two
// utility cuts back to the road plane in the east-facing photograph.
const covers=[
  [-113.24,4060.39],[-113.35,4063.69],[-110.26,4059.37],[-110.26,4067.6],
  [-102.1,4070.9],[-100.39,4074.13],[-101.98,4072.99],[-95.63,4069.03],
  [-94.17,4074.31],[-94.74,4081.27],[-94.05,4065.76],[-101.52,4045.49],
  [-105.18,4056.58]
]

function cut(k,at,from,to,width,drift,seal){
  const [x,z]=from,dx=to[0]-x,dz=to[1]-z,d=hypot(dx,dz)
  const n=ceil(d/.341)
  let left,right
  for(let i=0;i<=n;i++){
    const t=i/n,r=hash(x+dx*t,z)
    const m=drift*(2*r-1),w=width*(.44+.42*hash(i,x))
    const edge=s=>at(x+dx*t-dz*s/d,z+dz*t+dx*s/d,.007)
    const a=edge(m-w),b=edge(m+w)
    if(i)k.court(seal,[left,right,b,a],0)
    left=a;right=b
  }
}

export function repairs(k,data,level){
  if(level<1)return
  const at=(x,z,h)=>[x,data.land(x,z)+.085+h,z]
  for(const [x,z] of covers)inspectionCover(k.iron,at,x,z)
  cut(k.bed,at,[-122.6,4070.5],[-91.4,4072.56],.133,.028,0x504e4c)
  cut(k.bed,at,[-89.8,4040.3],[-106.7,4059.16],.158,.023,0x505150)
  if(level<2)return
  cut(k.bed,at,[-119.5,4060.53],[-105.2,4056.07],.023,.064,0x3a3835)
  cut(k.bed,at,[-105.2,4056.07],[-102.2,4056.96],.016,.076,0x414244)
  for(let i=-9;i<=23;i++){
    const x=-113.1+i*.976,z=4062.15+i*.016
    const w=.094+.035*hash(x,i)
    const mark=(a,b,c,d,col)=>k.bed.court(col,
      [at(a,b,.01),at(a,d,.01),at(c,d,.01),at(c,b,.01)],0)
    if(i<8){
      mark(x,z-w,x+.379,z+w,hash(x,z)>.46?0x827e6c:0x726e60)
      mark(x+.041,z-.039,x+.373,z+.054,0x665f56)
    }
    if(i> -3&&i<10){
      const a=4050.16+i*1.943
      mark(-105.54,a,-105.347,a+.142,0x353638)
      mark(-105.53,a-.104,-105.352,a-.064,0x8c8677)
    }
  }
}
