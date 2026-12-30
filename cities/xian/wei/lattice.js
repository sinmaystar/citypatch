import {paint} from '../heritage/finishes.js'
import {M} from '../chanba/finishes.js'
import {base} from './line.js'

const steel=paint(0x858983,.116,0,.34)
const wire=paint(0x554f45,.178,0,.47)
const insulator=paint(0x6e887f,.217,0,.32)
const wires=[[-9.8,29.35],[0,29.35],[9.8,29.35],[-6.4,37.26],[6.4,37.26]]

export function pylon(f){
  const near=f.level>0
  const bar=(a,b,r=.068,p=steel)=>f.rod(a,b,r,p,4,r,false)
  const sides=[-1,1]
  for(const a of sides)for(const b of sides){
    f.box(a*base,-2,b*base,1.76,2.948,1.76,M.concrete)
    if(near)f.box(a*base,.946,b*base,1.12,.19,1.12,M.steel)
  }
  const corner=(a,b,t)=>[a*(base-2.68*t),.81+t*23.23,b*(base-2.68*t)]
  const m=near?7:4
  for(const a of sides)for(const b of sides){
    bar(corner(a,b,0),corner(a,b,1),.143)
    for(let j=0;j<m;j++){
      const p=corner(a,b,j/m),q=corner(-b,a,j/m)
      bar(p,corner(-b,a,(j+1)/m),.075)
      bar(q,corner(a,b,(j+1)/m),.075)
      if(near||j===0)bar(p,q)
    }
  }
  // Open crown. The centre conductor passes between the two forks.
  for(const a of sides)for(const b of sides){
    const foot=corner(a,b,1),left=[a*4.88,32,b],right=[a*3.21,32,b]
    bar(foot,left,.152)
    bar(foot,right,.117)
    bar(foot,corner(-b,a,1),.111)
    const side=[a*10.7,32,b],cap=[a*5,34,b],spike=[a*6.4,37.26,b*.25]
    bar(left,side,.13)
    bar(side,cap,.125)
    bar(left,spike,.081)
    bar([a*8.38,32,b],spike)
    bar(left,[0,32,b],.12)
    bar(cap,[0,34,b],.095)
    if(!near)continue
    if(b===1){
      bar(side,[a*10.7,32,-b])
      bar(left,[a*4.88,32,-b])
    }
    bar(foot,[a*4.88,32,-b])
    const mid=[a*2.67,28,b*1.23]
    bar(mid,[a*3.16,28,-b*1.23])
    bar(foot,[a*2.67,28,-b*1.23])
    for(let j=0;j<4;j++){
      const x=j*2.4
      bar([a*x,32,b],[a*(x+1.2),34-.348*Math.max(0,x-3.8),b],.061)
      bar([a*(x+1.2),34-.348*Math.max(0,x-3.8),b],[a*(x+2.4),32,b],.061)
    }
  }
  for(const [x,h] of wires.slice(0,3)){
    bar([x,32,-1],[x,32,1],.121)
    bar([x,h,0],[x,32,0],.109,insulator)
    if(near)for(let i=0;i<14;i++){
      const y=h+.146+i*.169
      f.rod([x,y,0],[x,y+.079,0],.186,insulator,5,.112,false)
    }
  }
  for(const s of sides)bar([s*6.4,37.26,-.25],[s*6.4,37.26,.25],.1)
}

export function cables(f,site,park){
  const {a,b,i,n,sag}=site
  const r=f.level<1?.077:.046
  for(const [u,h] of wires){
    const [x,z]=park.point(a,u,0),[v,w]=park.point(b,u,0)
    const at=t=>[x-site.x+(v-x)*t,h+a.y-site.y+(b.y-a.y)*t-4*t*(1-t)*sag,z-site.z+(w-z)*t]
    const m=f.level>0?4:2
    for(let j=0;j<m;j++){
      f.rod(at((i+j/m)/n),at((i+(j+1)/m)/n),r,wire,3,r,false)
    }
  }
}
