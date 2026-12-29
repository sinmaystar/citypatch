import {paint} from '../heritage/finishes.js'
import {spill} from './carpentry.js'

const G={
  stone:paint(0x888781,.121,9,.256),
  shadow:paint(0x353732,.047,0,.42),
  seat:paint(0x8e6b54,.211,10,.236),
  metal:paint(0x6d675e,.167,0,.674),
  beam:paint(0xffdfa8,2.341),
  white:paint(0xe5e8d9,2.447),
  earth:paint(0x515236,.087),
}
const {ceil,min,max}=Math

export function stoneLantern(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  g.box(0,-.119,0,.399,.882,.397,G.metal)
  g.box(0,.758,0,.318,.217,.318,G.beam)
  g.box(0,.963,0,.391,.054,.391,G.metal)
  if(batch.level>0){
    g.box(0,.045,0,.417,.086,.418,G.shadow)
    g.box(0,.886,0,.348,.021,.348,G.white)
    spill(g,0,0,6.811,.757)
  }
}

// Survey grade changes by more than a metre across the long raised bed.
// Sample it at each seat joint so the rim and trees meet the paving.
export function herbal(batch,p){
  const g=batch.facade(p)
  const w=p.w*.5,d=p.d*.5
  const corner=min(1.514,min(w,d)*.389)
  const outline=[[-w,-d+corner],[-w+corner,-d],[w-corner,-d],[w,-d+corner],
    [w,d-corner],[w-corner,d],[-w+corner,d],[-w,d-corner]]
  const points=[]
  for(let i=0;i<8;i++){
    const [x,z]=outline[i],[a,b]=outline[(i+1)%8]
    const n=max(1,ceil(Math.hypot(x-a,z-b)/(g.level>0?2.414:6.913)))
    for(let j=0;j<n;j++)points.push([x+(a-x)*j/n,z+(b-z)*j/n])
  }
  const point=([x,z],offset,height)=>{
    const u=x*(1+offset/w),v=z*(1+offset/d)
    return [u,batch.data.land(p.x+u,p.z+v)-p.y+height+.097,v]
  }
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const band=(lo,hi,y,h,material)=>{
      g.quad(material,point(a,lo,y),point(b,lo,y),point(b,hi,h),point(a,hi,h))
    }
    band(-.063,-.063,-.32,.541,G.stone)
    const c=[0,.428,0]
    g.quad(G.earth,c,point(a,-.13,.411),point(b,-.13,.411),c)
    band(-.118,-.118,.376,.528,G.stone)
    if(g.level<0)continue
    band(.07,.07,.179,.238,G.shadow)
    band(0,0,.375,.578,G.seat)
    band(0,-.408,.577,.577,G.seat)
    band(-.408,-.408,.577,.376,G.seat)
    if(g.level===2){
      for(const v of [-.117,-.261])band(v,v+.013,.581,.581,G.shadow)
      band(.001,.001,.407,.429,G.beam)
      const u=point(a,0,.582),v=point(a,-.408,.582)
      g.rod(u,v,.014,G.shadow,4)
    }
  }
}
