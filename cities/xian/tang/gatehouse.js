import {paint} from '../heritage/finishes.js'
import {pendant} from './watch.js'
import {P} from './material.js'
import {upper} from './timber.js'
import {brackets,hip,inscription,lantern,spill,turned} from './carpentry.js'

const sides=[-1,1]
const {PI,sin,cos,max,min,round}=Math

function gateLeaf(g,x,s,y,width,h){
  const a=x
  const at=(u,v,r=0)=>[a+r*s,y+v,(u-.5)*width]
  g.box(a,y,0,.156,h,width,P.column)
  for(const v of [.23,h-.23])g.box(a,y+v,0,.219,.205,width,P.umber)
  if(g.level<1)return
  for(const u of [.076,.924])g.box(a,y,width*(u-.5),.206,h,.164,P.beam)
  if(g.level===2){
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      const u=.2+.3*k,v=.68+j*(h-1.43)/4
      g.rod(at(u,v,.078),at(u,v,.122),.056,P.gilding,5,.031,false)
    }
    g.rod(at(.66,1.85,.08),at(.66,1.85,.139),.132,P.bronze,7)
    for(let i=0;i<8;i++){
      const pt=j=>at(.66+.091*cos(j*.25*PI),1.683+.207*sin(j*.25*PI),.175)
      g.rod(pt(i),pt(i+1),.033,P.gilding,4,.033,false)
    }
  }
}

function gates(batch,p){
  const g=batch.facade(p),y=6.18,r=p.w*.5
  const base=[.12,1,1,.12]
  g.box(0,y,0,p.w-.7,.338,p.d-.8,P.umber)
  g.floor(-r+.36,-7.63,r-.36,7.63,y-.011,P.soffit,[0,0,17,9],base)
  for(const s of sides){
    for(const [a,b] of [[4.29,7.13],[11.85,14.86]]){
      const x=s*(a+b)*.5
      g.box(x,-.64,0,b-a,6.87,5.8,P.column)
      if(batch.level<0)continue
      g.box(x,-.24,0,b-a+.19,.91,6,P.stone)
      for(const v of sides){
        const z=v*2.91
        g.box(x,1.02,z,b-a-.5,4.59,.1,P.beam)
        g.wall(x-.85,1.69,x+.85,4.77,v*3.02,P.bloom,[0,0,1,2])
      }
      for(const u of [a,b]){
        g.box(s*u,.32,0,.27,5.88,6.01,P.umber)
        if(batch.level>0)g.box(s*u,4.62,0,.653,.52,6.41,P.ochre)
      }
    }
    if(batch.level<0)continue
    for(const v of [-6.08,6.08])for(const u of p.posts){
      const x=u*s
      g.rod([x,-.37,v],[x,6.28,v],.362,P.chestnut,batch.level===2?10:5,.315,false)
      g.box(x,-.32,v,.99,.69,.99,P.stone)
      if(batch.level>0){
        turned(g,x,.31,v,[[0,.435],[.13,.43],[.19,.47],[.26,.368]],P.copper)
        g.box(x,5.12,v,.83,.71,.85,P.umber)
        g.box(x,5.71,v,1.16,.35,1.19,P.ochre)
      }
    }
    for(const u of [4.09,11.64])gateLeaf(g,s*u,-s,.08,3.21,4.75)
    g.box(8.26*s,4.92,0,13.51,1.31,6.12,P.umber)
    if(batch.level>0)for(const x of [2.26,9.47])for(const v of [-4.57,4.57]){
      g.rod([s*x,4.58,v],[s*x,6.18,v],.036,P.ochre,4,.041,false)
      lantern(g,s*x,4.27,v,.573,x<4)
      spill(g,s*x,v,8.16,.82)
    }
  }
  if(batch.level<0)return
  g.box(0,5.12,0,8.89,1.07,6.14,P.umber)
  for(const i of [0,2]){
    const f=batch.facade(p,i)
    brackets(f,30.18,6.09,6.03,8,true,4.32)
    for(const u of [-9.48,0,9.48]){
      const w=u===0?8.31:4.84
      f.wall(u-w*.5,5.23,u+w*.5,6.17,3.086,P.bloom,[0,0,round(w),1])
      f.wall(u-w*.5,4.91,u+w*.5,5.21,3.081,P.copper)
    }
    if(i)inscription(f,'yuyuan',0,4.79,6.876,8,1.27)
    if(batch.level===2)for(const s of sides)for(const j of [0,1,2,3]){
      const x=s*(4.28+3.54*j)
      f.box(x,5.95,7.62,.328,.347,3.52,P.umber)
      f.box(x,6.07,8.31,.495,.228,1.11,P.copper)
      f.box(x,6.39,8.68,.772,.318,1.268,P.beam)
    }
  }
  for(const i of [1,3])brackets(batch.facade(p,i),12.89,14.86,5.96,4)
}

const limestone=paint(0xe8e3d7,.67,9,.166)
const blinds=paint(0xece4d8,.728,0,.213,11)

// The sun catches the stone rim and folded screens between the
// recessed posts above the outer gates.
function screenRoom(g){
  g.box(0,9.058,5.479,26.631,.456,.584,limestone)
  g.box(0,9.411,5.519,26.779,.171,.706,limestone)
  g.wall(-12.79,9.531,12.79,9.643,5.599,P.umber)
  const span=(26.15-4.24)/6
  for(let k=-3;k<3;k++){
    const l=k*span+.177,r=(k+1)*span-.177
    g.wall(l,10.077,r,13.67,3.579,blinds,[0,0,11,1],[.974,.911,.731,.749])
    if(g.level<1)continue
    for(const v of [10.321,12.418,13.461])g.box((l+r)*.5,v,3.612,r-l,.113,.144,P.beam)
    for(let j=0;j<=3;j++){
      const x=l+(r-l)*j/3
      g.box(x,9.581,3.622,.078,3.86,.09,P.chestnut)
    }
  }
  if(g.level>0)for(let k=-3;k<=3;k++){
    const x=4.0917*k
    g.box(x,8.71,5.168,1.354,.337,1.46,P.beam)
    g.box(x,8.432,5.107,.661,.321,1.084,P.chestnut)
    g.box(x,8.326,5.512,.166,.243,.399,P.copper)
  }
}

export function gatehouse(batch,p){
  gates(batch,p)
  hip(batch,p,17.68,9.87,7.24,1.51,[4.605,4.29],.784,false)
  batch.facade(p).box(0,8.719,0,26.28,.713,11.31,limestone)
  upper(batch,p,26.15,11.16,9.53,14.31)
  hip(batch,p,14.47,7.04,14.68,3.83,[5.35,7.04],.94)
  const g=batch.facade(p)
  if(g.level>=0)screenRoom(g)
  inscription(g,'gardenTitle',0,12.366,6.17,5.166,1.193,1.571)
  if(g.level>=0)for(const x of [3.388,7.59,11.904]){
    for(const s of sides)pendant(g,x*s,14.194,6.31,.33)
  }
}

export function flowerBed(batch,p){
  const g=batch.facade(p)
  const a=p.w*.5,b=p.d*.5
  g.box(0,-.55,0,p.w,p.h+.55,p.d,P.dark)
  g.box(0,p.h-.127,0,p.w+.124,.147,p.d+.124,P.stone)
  g.floor(-a+.149,-b+.15,a-.149,b-.15,p.h+.033,P.leaf)
  if(batch.level<1)return
  for(const i of [0,1,2,3]){
    const f=batch.facade(p,i),x=f.frame.w*.5,z=f.frame.d*.5
    f.wall(-x,.13,x,.191,z+.01,P.light)
    const m=max(4,round(5*x))
    f.wall(-x+.156,.48,x-.156,.892,z-.214,P.peony,[0,0,m,1])
    if(batch.level===2){
      for(let k=0;k<m;k+=2){
        const u=(x-.17)*(2*k/m-1)
        const y=.76+.22*cos(k*.951)
        f.quad(P.peony,[u,.51,z-.231],[u+.19,.51,z-.231],[u+.51,y,z-.824],[u+.31,y,z-.824])
      }
    }
  }
}

export function standard(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  const y=p.pier?4.16:5.37
  g.box(0,-.51,0,.784,1.226,.841,P.stone)
  g.rod([0,.59,0],[0,y+.36,0],.149,P.umber,7,.114,false)
  g.rod([0,y+.31,0],[0,y+.956,0],.214,P.gold,6,.018)
  g.box(0,y,0,2.62,.154,.133,P.copper)
  if(batch.level===0){
    for(const s of sides)lantern(g,s*.87,y-.304,0,.479,p.pier)
    return
  }
  for(const h of [.75,.88,y-.73,y-.19])g.box(0,h,0,.368,.116,.388,P.gilding)
  if(p.sign){
    g.box(0,y-1.88,0,.582,1.61,.381,P.column)
    for(const a of [1.91,.38])g.box(0,y-a,0,.619,.114,.426,P.gold)
    if(batch.level===2)for(const i of [0,2]){
      const f=batch.facade(p,i)
      f.wall(-.251,y-1.79,.251,y-.37,.194,P.bloom,[0,0,1,3])
    }
  }
  for(const s of sides){
    const x=s*.87
    g.rod([x,y-.84,0],[x,y+.09,0],.027,P.ochre,4,.027,false)
    lantern(g,x,y-.66,0,.473,p.pier)
    if(batch.level===2){
      g.rod([x,y-1.72,0],[x,y-1.13,0],.035,P.red,4,.087,false)
      g.rod([x,y-.97,0],[x,y-1.096,0],.181,P.ochre,6,.167)
      g.rod([x,y-.28,0],[x,y-.159,0],.157,P.dark,6,.131)
      g.rod([x,y+.023,0],[x+s*.396,y+.39,0],.087,P.copper,4,.054,false)
    }
  }
  spill(g,0,0,10.51,.93,p.pier?1:0)
}

export function arches(batch,p){
  const g=batch.facade(p)
  const span=p.w/p.spans
  const half=p.d*.5
  const n=batch.level<1?5:batch.level===2?16:8
  function top(u){
    const t=min(29.9999,max(0,u*30)),i=Math.floor(t)
    const a=p.pts[i][2],b=p.pts[i+1][2]
    return a+(b-a)*(t-i)-p.y-.195
  }
  for(let i=0;i<p.spans;i++){
    const x=-p.w*.5+i*span
    const h=top((i+.5)/p.spans)-1.074
    function point(j,z,dy=0){
      const a=j*PI/n
      return [x+1.071+(span-2.142)*(.5-.5*cos(a)),h*sin(a)-.151+dy,z]
    }
    for(let j=0;j<n;j++){
      const a=point(j,-half),b=point(j+1,-half)
      const c=point(j+1,half),d=point(j,half)
      g.quad(P.dark,a,b,c,d)
      for(const s of sides){
        const z=s*(half-.053)
        const u=point(j,z),v=point(j+1,z)
        g.quad(P.stone,u,v,[v[0],top(.5+v[0]/p.w),z],[u[0],top(.5+u[0]/p.w),z])
        if(batch.level<0)continue
        g.quad(P.glow,point(j,z+.067*s),point(j+1,z+.067*s),
          point(j+1,z+.067*s,.32),point(j,z+.067*s,.32))
        if(batch.level===2){
          g.quad(P.whiteRidge,point(j,z+.076*s,.022),point(j+1,z+.076*s,.022),
            point(j+1,z+.076*s,.129),point(j,z+.076*s,.129))
          g.rod(point(j,z+.078*s),point(j,z+.078*s,.32),.016,P.dark,3,.016,false)
        }
      }
    }
    g.box(x,-1.24,0,2.17,top(i/p.spans)+1.23,p.d,P.stone)
    if(batch.level<0||!i)continue
    for(const s of sides){
      const z=half*s
      turned(g,x,-1,z,[[0,1.07],[1.52,1.02],[2.13,.88],[top(i/p.spans)+1,.74]],P.stone,8)
      g.rod([x,top(i/p.spans)-.47,z],[x,top(i/p.spans)-.31,z],.886,P.light,8,.873,false)
    }
  }
  g.box(p.w*.5,-1.24,0,2.17,top(1)+1.23,p.d,P.stone)
}
