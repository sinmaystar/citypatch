import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {brackets,inscription,lantern,spill,turned} from './carpentry.js'
import {rail} from './timber.js'

const {PI}=Math
const stone=paint(0x8b8780,.213,9,.19)
const green=paint(0x47655e,.799,10,.29)
const tile=paint(0x464850,.138,2,.49)
const fascia=paint(0x844332,.71,10,.186)
const dark=paint(0x422821,.431,10,.233)
const lacquer=paint(0x83372a,.92,10,.22)
const lamp=paint(0xfbd693,1.962,3,.123)
const foundation=paint(0x908575,.16,9,.21)
const pile=paint(0x5f5951,.063,9,.32)
const edge=paint(0xf5b467,1.78,3,.09)
const ties=paint(0x844232,.69,10,.19)
const pan=paint(0xb4a18c,.461,9,.149)
const copper=paint(0xb59652,.89,8,.411)

// Each trapezoidal bay tapers towards the open lotus pool. Both roof slopes
// meet the adjacent ones at the same raised hip even at the coarsest level.
function roof(g,p,outer){
  const s=outer?1:-1
  const mid=.5*(p.outer+p.inner)
  const width=.5*(p.outer-p.inner)+1.19
  const n=g.level===2?10:g.level===1?6:3
  const rows=g.level===2?4:2
  const pt=(u,t,h=0)=>{
    const r=mid+s*t*width
    const kick=u**8*(.329+.49*t**2)
    return [u*p.corner*r,8.561-3.01*(1-.46*t)*t+kick+h,r]
  }
  for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1
    for(let k=0;k<rows;k++){
      const u=k/rows,v=(k+1)/rows
      const q=pt(a,u),r=pt(b,u),l=pt(a,v),m=pt(b,v)
      g.quad(tile,q,r,m,l,[q[0]*4,u*18,r[0]*4,u*18,m[0]*4,v*18,l[0]*4,v*18])
      if(g.level>=1&&k>=rows/2){
        g.quad(P.soffit,pt(a,u,-.238),pt(b,u,-.238),pt(b,v,-.238),pt(a,v,-.238),
          [q[0]*2,u*4,r[0]*2,v*4],[.45,.45,.91,.91])
      }
    }
    g.quad(fascia,pt(a,1),pt(b,1),pt(b,1,-.339),pt(a,1,-.339))
    if(g.level<0)continue
    g.quad(lamp,pt(a,1.008,-.095),pt(b,1.008,-.095),
      pt(b,1.008,-.22),pt(a,1.008,-.22),[pt(a,1)[0]*4,0,pt(b,1)[0]*4,1])
    if(g.level<1)continue
    if(g.level===2){
      // Fascia, tile ends and the shadowed rafter tails below the drip.
      const pt0=(u,h)=>pt(u,1.006,h)
      g.quad(P.roofEnd,pt0(a,-.093),pt0(b,-.093),pt0(b,.026),pt0(a,.026),
        [pt(a,1)[0]*3.8,0,pt(b,1)[0]*3.8,1])
      for(let m=0;m<3;m++){
        const u=a+(b-a)*(m+.5)/3,v=u+(b-a)*.086
        g.quad(ties,pt(u,1,-.351),pt(v,1,-.351),pt(v,.629,-.36),pt(u,.629,-.36),
          [0,0,1,4],[.97,.97,.42,.42])
      }
    }
    g.quad(pan,pt(a,0,.14),pt(b,0,.14),pt(b,.055,.19),pt(a,.055,.19))
    g.quad(stone,pt(a,.055,.19),pt(b,.055,.19),pt(b,.059,.014),pt(a,.059,.014))
  }
  if(g.level<0)return
  for(let j=0;j<rows;j++){
    g.rod(pt(1,j/rows,.042),pt(1,(j+1)/rows,.042),.131,pan,5,.134,false)
  }
  const r=mid+s*width
  if(g.level>0&&outer){
    turned(g,r*p.corner,pt(1,1)[1],r,[[0,.126],[.17,.181],[.27,.057],[.57,.011]],copper,7)
  }
}

function porch(g,p,outer){
  const s=outer?1:-1
  const r=outer?p.outer-.257:p.inner+.994
  const len=r*p.corner
  const pitch=2*len/3
  const u=outer?p.outer:p.inner
  const wall=u*p.corner
  const ledge=(t,y,dz=0)=>[t*p.corner*(u+s*dz),y,u+s*dz]
  const step=(material,y0,y1,dz0,dz1,shade)=>{
    g.quad(material,ledge(-1,y0,dz0),ledge(1,y0,dz0),ledge(1,y1,dz1),ledge(-1,y1,dz1),
      [0,0,14,1],shade)
  }
  step(pile,-.964,-.837,-.758,-.402,[.51,.51,.83,.83])
  step(foundation,-.837,-.502,-.402,-.402,[.87,.87,.53,.53])
  step(stone,-.502,-.34,-.402,.007)
  step(green,5.94,6.484,-.23,-.23,[.97,.97,.46,.46])
  step(dark,6.479,7.361,-.23,-.23,[.44,.44,.32,.32])
  g.quad(stone,ledge(-1,-.51),ledge(1,-.51),ledge(1,-.109),ledge(-1,-.109))
  g.quad(pan,ledge(-1,-.109),ledge(1,-.109),ledge(1,0),ledge(-1,0))
  g.box(0,4.763,r,pitch*3,.492,.515,fascia)
  const fine=g.level===2
  for(let j=0;j<3;j++){
    const x=(j-1.5)*pitch
    const foot=outer?p.outer-.939:p.inner+1.039
    const q=x*foot/r
    g.rod([q,-6.382,foot],[q,-.521,foot],.524,pile,fine?8:5,.483,false)
    if(g.level>0){
      turned(g,q,-1.654,foot,[[0,.545],[.136,.531],[.183,.493],[.406,.508],
        [.64,.777],[.824,.777]],foundation,fine?8:5)
    }
    g.rod([x,.081,r],[x,5.338,r],.214,lacquer,fine?10:5,.194,false)
    if(g.level<1)continue
    g.rod([x,0,r],[x,.346,r],.336,pan,6,.24)
    g.box(x,4.482,r,.52,.339,.524,green)
    if(fine){
      turned(g,x,.14,r,[[0,.341],[.129,.319],[.151,.283],[.294,.218]],stone,9)
      for(const y of [.49,4.217])g.rod([x,y,r],[x,y+.051,r],.22,copper,9,.22,false)
    }
  }
  if(g.level<0)return
  const guard=u-s*.14
  if(g.frame.site.entry&&outer){
    rail(g,-wall,-2.08,guard,0,false)
    rail(g,2.08,wall,guard,0,false)
  }else rail(g,-wall,wall,guard,0,false)
  g.box(0,5.212,r+s*.318,pitch*3+.218,.368,.41,green)
  g.wall(-len,4.842,len,5.182,r+s*.27,P.bloom,[0,0,15,1])
  if(g.level<1)return
  step(edge,-.424,-.358,.023,.023)
  step(pan,-.56,-.526,-.22,-.15)
  step(dark,-.244,-.218,.023,.023)
  step(dark,5.873,6.048,-.051,.019)
  step(fascia,6.048,6.237,.019,.349)
  step(ties,6.237,6.374,.349,.349)
  step(green,6.374,6.437,.349,.266)
  if(fine){
    step(P.bloom,6.437,6.641,-.143,-.143)
    for(let j=-1;j<=1;j++){
      const x=j*pitch
      g.box(x,5.621,r+s*.198,1.069,.469,.924,green)
      g.box(x,6.032,r+s*.437,1.914,.214,.959,ties)
      for(const a of [-1,1]){
        g.box(x+.738*a,6.247,r+s*.437,.313,.282,.914,green)
        g.box(x+.738*a,6.519,r+s*.48,.748,.184,.977,ties)
      }
    }
  }
  brackets(g,2*len,r+s*.132,5.822,3,false,50)
  for(let j=-1;j<=1;j++){
    const x=j*pitch
    const z=r+s*.516
    if(fine){
      g.box(x,5.731,z,1.429,.218,.45,dark)
      for(const a of [-1,1]){
        g.beam(x+a*.37,5.793,x+a*(pitch*.5-.189),5.224,z,.236,.28,ties)
      }
    }
    if(!j&&g.frame.site.entry&&outer){
      for(const s of [-1,1])g.box(s*.692,4.91,r+.257,.167,.229,.764,dark)
      inscription(g,'helang',0,4.48,r+.724,2.73,.951,1.478)
    }else if(outer||j===0){
      g.rod([x,4.731,z],[x,5.371,z],.048,green,4,.044,false)
      g.rod([x,4.397,z],[x,4.764,z],.027,dark,4,.027,false)
      lantern(g,x,4.11,z,.433,!!j)
      if(fine&&outer){
        const {site,c,s}=g.frame
        g.batch.crowns.halo(j?0xffb85e:0xaa2b11,[site.x+c*x-s*z,site.y+4.11,site.z+s*x+c*z],1.196)
      }
    }
  }
}

function ceiling(g,p){
  const {corner:k,inner:r,outer:d}=p
  const z=(r+d)*.5
  g.quad(P.soffit,[-k*r,5.824,r],[k*r,5.824,r],[k*d,5.824,d],[-k*d,5.824,d],
    [0,0,7,5],[.48,.49,.47,.45])
  if(g.level<1)return
  for(let i=0;i<3;i++){
    const u=i*(2/3)-1
    const a=[u*k*r,5.128,r-.737],b=[u*k*d,5.128,d+.627]
    g.rod(a,b,.294,dark,4,.298,false)
    if(g.level===2){
      g.rod([a[0],5.412,a[2]],[b[0],5.412,b[2]],.22,green,4,.226,false)
      g.rod([a[0],5.566,a[2]],[b[0],5.566,b[2]],.269,dark,4,.264,false)
      const x=(u+1/3)*k*z
      g.box(x,5.637,z,2.559,.196,2.558,green)
      g.floor(x-1.118,z-1.118,x+1.118,z+1.118,5.631,P.bloom)
      g.rod([x,5.467,z],[x,5.653,z],.439,pan,8,.491)
      g.rod([x,5.283,z],[x,5.477,z],.306,P.light,8,.374)
      for(const s of [-1,1]){
        g.box(x,5.573,z+1.147*s,2.38,.09,.073,copper)
        g.box(x+1.147*s,5.573,z,.073,.09,2.38,copper)
      }
    }
  }
  spill(g,0,z,11.347,.867)
}

export function helang(batch,p){
  const {corner:k,inner:r,outer:d}=p
  for(let i=0;i<8;i++){
    const g=batch.facade({...p,angle:i*PI/4,palace:true,entry:i===6})
    g.quad(P.flag,[-k*r,0,r],[k*r,0,r],[k*d,0,d],[-k*d,0,d],[.93,.06,1.164,.04],
      [.61,.62,.94,.87])
    const underside=(x,z)=>[x*k*z,-.665,z]
    g.quad(pile,underside(-1,r),underside(1,r),underside(1,d),underside(-1,d))
    if(g.level>=1){
      for(const u of [r+.841,d-.716]){
        const edge=(x,z)=>[x*k*z,.012,z]
        g.quad(P.dark,edge(-1,u-.083),edge(1,u-.083),edge(1,u+.083),edge(-1,u+.083))
        g.quad(pan,edge(-1,u-.132),edge(1,u-.132),edge(1,u-.101),edge(-1,u-.101))
      }
    }
    for(const outer of [true,false]){
      roof(g,p,outer)
      porch(g,p,outer)
    }
    ceiling(g,p)
  }
}
