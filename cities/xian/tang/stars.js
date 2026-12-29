import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {inscription,spill} from './carpentry.js'

const steel=paint(0x254157,.45,0,.53)
const cloud=paint(0x9cb0a3,.55,0,.24)
const line=paint(0xeab670,1.51,0,.37)
const {sin,cos}=Math

const shapes=[
  [[-8,5],[-4,2],[0,0],[4,1],[9,-2],[5,-6],[1,-4],[0,0]],
  [[-8,1],[-3,6],[1,2],[-4,-1],[-3,6],[1,2],[4,-5],[9,-3]],
  [[-8,-2],[-6,4],[-1,3],[-1,-1],[5,-6],[8,0],[4,4]],
  [[-9,-3],[-5,4],[1,1],[7,5],[8,0],[5,-5],[1,1],[0,-3]],
  [[-8,2],[-5,6],[-3,-3],[2,1],[5,-4],[8,3],[2,1],[6,6]]
]


function panel(g,index,w){
  const z=.462
  g.wall(-w,.698,w,3.45,z,steel)
  g.wall(-w,.656,w,.731,z+.006,P.ochre)
  g.wall(-w,3.329,w,3.391,z+.006,P.ochre)
  if(g.level<1)return
  const shape=shapes[index%shapes.length]
  const n=shape.length
  const star=i=>{
    const [u,v]=shape[i]
    const reverse=index%2?-1:1
    return [w*u*.099,2.04+v*.168*reverse,z+.047]
  }
  for(let i=0;i<n;i++){
    const [x,y]=star(i)
    if(i!==0)g.rod(star(i-1),star(i),.015,line,4,.012,false)
    const r=i%3?.057:.093
    g.rod([x,y,z+.029],[x,y,z+.091],r,i%2?P.light:P.cool,6,r*.78)
    if(g.level===2)for(let k=0;k<6;k++){
      const u=x+.254*sin(index+i*2.41+k*6.219),v=2.02+1.19*cos(k+i*1.852)
      if(Math.abs(u)>w-.09)continue
      g.wall(u-.018,v-.016,u+.018,v+.016,z+.022,k%3?cloud:P.cool)
    }
  }
}

export function nightWall(batch,p){
  const g=batch.facade(p)
  const w=p.w*.5
  g.box(0,-3,0,p.w+.053,6.61,.879,P.dark)
  g.box(0,3.57,0,p.w+.18,.161,1.18,P.stone)
  if(batch.level<0)return
  const r=w-.075
  panel(g,p.seq,r)
  g.box(0,.516,.031,p.w,.145,1.11,P.copper)
  if(batch.level===2){
    g.box(w-.019,.52,0,.116,3.18,1.02,P.ochre)
    g.wall(-w,3.61,w,3.673,.62,P.cool)
  }
  if(p.seq===11)inscription(g,'stars',0,2.393,.773,p.w-.34,.64)
  if(batch.level>0&&p.seq%3===1)spill(g,0,.87,4.97,.51,1)
}
