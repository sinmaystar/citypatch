import {random} from '../../../src/engine/sampling.js'
import {pond,bridge} from './spring.js'
import {C} from './pigments.js'
import {balusters,lathe} from './woodwork.js'

const {right,left,front,back}=pond
const {u,v,width}=bridge
const {sin,cos,PI,sqrt,max}=Math

// The crossing near Feihong Bridge is a single span. Both curbs and the
// carved openwork handrails follow the same curve as the walkable deck.
function span(g,p){
  const x=u-p.u
  const point=(t,a,h=0)=>[x+a,p.arch(t)-p.y+h,p.d*(t-.5)]
  const n=g.level>0?24:8,r=width*.5
  for(let i=1;i<=n;i++){
    const a=(i-1)/n,b=i/n
    g.quad(C.paving,point(a,-r),point(a,r),point(b,r),point(b,-r))
    const low=(t,j)=>[x+j*r,p.arch(t)-p.y-1.91+1.41*sqrt(max(0,1-4*(t-.5)**2)),p.d*(t-.5)]
    for(const j of [-1,1]){
      g.quad(C.brick,point(a,r*j),point(b,r*j),low(b,j),low(a,j))
      g.rod(low(a,j),low(b,j),.124,C.stone,6,.124,false)
      g.rod(point(a,r*j,.061),point(b,r*j,.061),.109,C.stone,6,.109,false)
      g.rod(point(a,r*j,.81),point(b,r*j,.81),.081,C.rail,6,.081,false)
      if(g.level>=1)g.quad(C.stone,point(a,r*j,.176),point(b,r*j,.176),point(b,r*j,.561),point(a,r*j,.561))
    }
    g.quad(C.grey,low(a,-1),low(a,1),low(b,1),low(b,-1))
  }
  if(g.level<1)return
  for(let i=0;i<=8;i++)for(const j of [-1,1]){
    const [x,y,z]=point(i/8,j*r)
    g.box(x,y,z,.158,.894,.158,C.rail)
    lathe(g,x,y,z,[[.841,.127],[.911,.113],[.964,.082],[1.04,.117],[1.132,.001]],C.white,7)
  }
}

function lotuses(g,p){
  const rng=random(5817)
  for(let i=0;i<(g.level===2?81:29);i++){
    const x=left-p.u+1.27+rng()*28.77
    const z=(1.56+rng()*1.69)*(i%2?1:-1)
    const h=.064+rng()*.101,r=.139+rng()*.23
    const pt=[x,h-.047,z]
    let last=[x+r,h,z]
    const n=g.level>=2?11:6
    for(let j=1;j<n;j++){
      const t=PI*2*j/n
      const b=[x+r*cos(t),h+.027*cos(t*3),z+r*sin(t)]
      g.quad(i%4===1?C.pine:C.garden,pt,last,b,pt,undefined,[.741,.91,.98,.763])
      last=b
    }
    if(i%5!==3||g.level<2)continue
    g.rod([x,-.165,z],[x,h+.24,z],.014,C.moss,4,.017,false)
    for(let j=0;j<8;j++){
      const t=PI*j*.25
      const b=[x+.098*cos(t),h+.369,z+.098*sin(t)]
      g.rod([x,h+.226,z],b,.053,C.petal,5,.006,false)
    }
    g.rod([x,h+.224,z],[x,h+.322,z],.034,C.gold,6)
  }
}

export function lotusPond(batch,p){
  const g=batch.facade(p)
  const height=z=>p.north+(p.south-p.north)*(z-back)/p.d-p.y
  span(g,p)
  for(const z of [back,front]){
    const y=height(z),b=z-v
    g.box(0,-1.37,b,p.w,1.37+y,.29,C.brick)
    for(const [a,r] of [[left,u-width*.5],[u+width*.5,right]]){
      balusters(g,a-p.u,r-p.u,b,y)
    }
  }
  for(const x of [left,right]){
    const u=x-p.u
    for(let i=1;i<=6;i++){
      const a=back+p.d*(i-1)/6,b=back+p.d*i/6
      const h=height(a),k=height(b)
      g.quad(C.brick,[u,-1,a-v],[u,-1,b-v],[u,k,b-v],[u,h,a-v])
      g.rod([u,h,a-v],[u,k,b-v],.116,C.stone,6)
      g.rod([u,h+.826,a-v],[u,k+.826,b-v],.067,C.rail,6)
      g.box(u,h,a-v,.144,.931,.144,C.rail)
    }
  }
  if(batch.level>0)lotuses(g,p)
}
