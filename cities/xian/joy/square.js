import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {paving,pavement} from './apron.js'
import {paint} from '../heritage/finishes.js'
import {mortar,basalt,trim} from './surfaces.js'

const {PI,ceil,cos,sin}=Math
const ground=paint(0xccbfaa,.16,3,.16)
const loam=paint(0x515037,.015,3)
const curb=paint(0x807d79,.08,2,.14)

function pavingGrid(m,data,[l,t,r,b]){
  const nx=ceil((r-l)/4.71),nz=ceil((b-t)/4.71)
  function point(i,j){
    const x=l+(r-l)*i/nx,z=t+(b-t)*j/nz
    return [x,pavement(data,x,z),z]
  }
  function edge(p,q){
    const base=([x,y,z])=>[x,y-.35,z]
    m.quad(basalt,p,q,base(q),base(p))
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    const row=(i+j)%4===1&&nz>4
    m.quad(row?M.street:ground,a,b,c,d)
    if(!j)edge(a,b)
    if(!i)edge(a,d)
    if(i===nx-1)edge(b,c)
    if(j===nz-1)edge(d,c)
  }
}

function planting(m,s){
  const {x,z,y,a,b,h}=s
  function at(i,level,inset=0){
    const t=i*PI/12
    return [x+(a-inset)*cos(t),y+level,z+(b-inset)*sin(t)]
  }
  const stone=a+b>10?mortar:curb
  for(let j=0;j<24;j++){
    function strip(low,high,l,r,p){
      m.quad(p,at(j,low,l),at(j,high,r),at(j+1,high,r),at(j+1,low,l))
    }
    strip(-.24,h-.114,.087,.087,basalt)
    strip(h-.114,h-.093,.087,.024,M.cove)
    strip(h-.093,h,.0,.0,stone)
    strip(h,h,0,.42,stone)
    strip(h,h-.104,.42,.42,basalt)
    m.quad(loam,at(j,h-.104,.42),at(j+1,h-.104,.42),[x,y+h-.104,z],at(j,h-.104,.42))

  }
}

export function square(root,batch,data,site){
  if(batch.level<0)return
  const m=frame(batch,0,0,0)
  for(const plot of paving)pavingGrid(m,data,plot)
  for(const area of site.areas)planting(m,area)
  if(batch.level<1)return
  const lights=root.userData.emitters??=[]
  for(const {x,z,s,c,door} of site.doors){
    for(const offset of [-1,1]){
      const d=door===1?5.22:2.08
      lights.push({x:x+c*d*offset-s*3.19,y:pavement(data,x,z),z:z+s*d*offset+c*3.19,
        r:door===1?14.91:7.67,k:door===1?1:2,gain:door===1?1.86:.86})
    }
  }
  for(const {x,y,z} of site.areas)lights.push({x,z,y,r:6.65,k:2,gain:.67})
  for(const [x,z] of site.posts){
    const y=pavement(data,x,z)
    lights.push({x,z,y,r:6.2,k:2,gain:.71})
    m.rod([x,y-.032,z],[x,y+.73,z],.13,trim,8,.123)
    m.rod([x,y+.73,z],[x,y+.91,z],.117,M.cove,8)
    m.rod([x,y+.91,z],[x,y+.96,z],.127,trim,8)
  }
}
