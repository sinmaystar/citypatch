import {nozzles} from './sprays.js'
import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {spill,turned} from './carpentry.js'

const {cos,sin,PI}=Math
const sides=[-1,1]
const basalt=paint(0x655f57,.147,9,.158)
const mortar=paint(0x3a3736,.12)
const limestone=paint(0xb5aa99,.239,9,.184)
const edge=paint(0xd2bfa1,.412,9,.186)
const iron=paint(0x342c24,.132,0,.247)
const finial=paint(0xa87c46,.584,8,.462)
const gold=paint(0xffb541,3.847)
const paper=paint(0xffde87,5.113)
const red=paint(0xed3015,2.031,7,.133,21)
const bark=paint(0x4c382a,.233,10,.163)
const shrubs=paint(0x414c24,.223,0,.167,20)

export function squareLamp(batch,p){
  const g=batch.facade(p)
  g.box(0,-.28,0,.807,.912,.807,basalt)
  g.box(0,.201,0,.824,.293,.826,gold)
  g.box(0,.61,0,.844,.127,.843,iron)
  g.rod([0,.731,0],[0,4.668,0],.161,iron,6,.109,false)
  g.box(0,4.567,0,.69,.171,.697,iron)
  g.box(0,4.724,0,.582,1.28,.582,paper)
  g.box(0,5.944,0,.716,.116,.713,iron)
  if(batch.level<0)return
  g.rod([0,6.05,0],[0,6.34,0],.587,iron,4,.137)
  g.rod([0,6.31,0],[0,6.445,0],.108,finial,6,.038)
  for(const y of [4.75,5.89])g.box(0,y,0,.627,.073,.627,gold)
  if(batch.level<1)return
  spill(g,0,.16,11,.977)
  batch.crowns.halo(0xffb339,[p.x,p.y+5.36,p.z],2.671)
  batch.crowns.halo(0xf5822c,[p.x,p.y+.337,p.z],1.313)
  for(const a of sides)for(const b of sides){
    g.box(a*.29,4.671,b*.29,.059,1.31,.059,iron)
    g.box(a*.39,.091,b*.39,.053,.546,.053,basalt)
  }
  turned(g,0,.726,0,[[0,.261],[.171,.299],[.311,.17],[.416,.148]],finial,7)
}

export function squareTree(batch,p){
  const g=batch.facade(p)
  g.box(0,-.224,0,2.267,.693,2.267,basalt)
  g.box(0,.447,0,2.291,.122,2.291,limestone)
  g.floor(-.969,-.969,.969,.969,.571,mortar)
  if(batch.level<0)return
  for(let j=0;j<4;j++){
    const f=batch.facade(p,j)
    f.wall(-.96,.553,.96,.98,.917,shrubs,[0,0,13,1])
  }
  const count=batch.level===2?13:7
  for(let i=0;i<count;i++){
    const q=p.seed+i*2.4,r=1.949+.443*sin(4*q)
    const x=cos(q)*r,z=sin(q)*r,h=4.407+1.386*cos(3.172*i+p.seed)
    if(batch.level>0){
      g.rod([0,2.717,0],[x,h+.679,z],.062,bark,3,.027,false)
      g.rod([x,h+.677,z],[x,h+.217,z],.013,iron,3,.011,false)
      turned(g,x,h,z,[[-.244,.146],[.012,.273],[.238,.142]],red,5)
      if(i%3===0)batch.crowns.halo(0xf83416,[p.x+x,p.y+h,p.z+z],1.357)
    }else g.box(x,h-.193,z,.347,.417,.362,red)
  }
  if(batch.level>0)spill(g,0,.218,8.16,.814)
}

export function sluice(batch,p){
  const g=batch.facade(p)
  const {w,d,steps,step}=p
  const r=w/2,b=-d/2
  const grid=[-r,-22,22,r]
  const at=(u,v,k,dy=0)=>[u,step(p.x+u,p.z+v,k)-p.y+dy,v]
  for(let j=0;j<steps;j++){
    const z=b+j*d/steps,next=b+(j+1)*d/steps
    for(let i=0;i<3;i++){
      const l=grid[i],u=grid[i+1]
      const a=at(l,z,j),c=at(u,z,j)
      g.quad(P.flag,at(l,next,j),at(u,next,j),c,a)
      g.quad(j%2?basalt:limestone,at(l,z,j,-.024),at(u,z,j,-.024),at(u,z,j,-.138),at(l,z,j,-.138))
      g.quad(edge,a,c,at(u,z,j,-.024),at(l,z,j,-.024))
    }
  }
  for(let i=0;i<3;i++)for(const s of sides){
    const l=grid[i],u=grid[i+1],v=s*d/2,k=s===1?steps-1:0
    const f=x=>at(x,v,k,s===1?0:-.138)
    g.quad(mortar,[l,-.783,v],[u,-.783,v],f(u),f(l))
  }
  if(batch.level<0)return
  // Dark removable rails separate the jet bed from the first tread.
  const bottom=step(p.x,p.z,0)-p.y
  for(const y of [.071,.442])g.box(0,bottom+y,b+.081,43.89,.031,.049,iron)
  const n=batch.level===2?88:36
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*43.87
    if(i%4===0)g.box(x,bottom,b+.081,.049,.52,.047,iron)
    else{
      g.wall(x-.018,bottom,x+.018,bottom+.453,b+.081,iron)
      g.quad(iron,[x,bottom,b+.06],[x,bottom,b+.101],[x,bottom+.453,b+.101],[x,bottom+.453,b+.06])
    }
  }
}

export function springs(batch,p){
  const r=p.w*.5,d=p.d*.5
  const g=batch.facade(p)
  batch.pool.facade(p).floor(-r,-d,r,d,0,P.pool)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const a=i%2?d:r,b=i%2?r:d
    const {c,s}=f.frame
    const pt=x=>batch.data.grade(p.x+x*c-b*s,p.z+x*s+b*c)-p.y+.15
    if(i%2===0&&p.index!==9&&(i===0&&p.index<8||i===2&&p.index>0))continue
    const n=i%2?4:10
    for(let j=0;j<n;j++){
      const l=a*(2*j/n-1),u=l+2*a/n
      const y=pt(l),h=pt(u)
      f.quad(basalt,[l,-.616,b],[u,-.616,b],[u,h,b],[l,y,b])
      f.quad(limestone,[l,y,b],[u,h,b],[u,h+.018,b+.331],[l,y+.018,b+.331])
    }
  }
  nozzles(p,(x,z,h,dx,dz,q)=>{
    if(batch.level<1&&h<8)return
    batch.origins.push(p.x+x,p.y+.136,p.z+z)
    batch.streams.push(h,dx,dz,q)
    if(batch.level<1)return
    const r=h>9?.103:.06
    g.rod([x,-.014,z],[x,.147,z],r,iron,4,r*.534,false)
    if(h>9&&batch.level===2)g.rod([x,.109,z],[x,.159,z],r*.68,iron,5,r*.617)
  })
}
