import {spill,turned} from '../tang/carpentry.js'
import {P,lettering} from './finishes.js'
import {carve} from './carving.js'
import {brackets} from './roofs.js'

const {sin,ceil,floor}=Math
const sides=[-1,1]

export function lawn(batch,site){
  const g=batch.facade(site)
  const {w,d,x,z,y}=site
  const ground=(a,b)=>batch.data.grade(x+a,z+b)+.212-y
  const cols=ceil(w/2),rows=ceil(d/2)
  function point(i,j){
    const a=(i/cols-.5)*w,b=(j/rows-.5)*d
    return [a,ground(a,b),b]
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    g.quad(P.turf,point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j))
  }
  for(let k=0;k<4;k++){
    const face=batch.facade(site,k)
    const count=k%2?rows:cols
    for(let i=0;i<count;i++){
      const a=face.frame.w*(i/count-.5),b=a+face.frame.w/count,v=face.frame.d*.5
      const top=u=>k===0?ground(u,v):k===1?ground(-v,u):k===2?ground(-u,-v):ground(v,-u)
      face.beam(a,top(a)-.09,b,top(b)-.09,v,.131,.168,P.plinth)
    }
  }
}

export function cone(batch,site){
  if(batch.level<0)return
  const g=batch.facade(site)
  g.box(0,0,0,.39,.053,.39,P.black)
  g.rod([0,.053,0],[0,.322,0],.163,P.orange,9,.103)
  g.rod([0,.322,0],[0,.469,0],.103,P.alabaster,9,.072,false)
  g.rod([0,.469,0],[0,.665,0],.072,P.orange,9,.031)
}

export function garden(batch,site){
  const g=batch.facade(site),{w,d}=site
  g.box(0,-.22,0,w,.65,d,P.plinth)
  g.box(0,.41,0,w+.075,.097,d+.075,P.alabaster)
  g.floor(.16-w/2,.16-d/2,w/2-.16,d/2-.16,.512,P.leaf)
  if(batch.level===2){
    g.wall(.19-w/2,.31,w/2-.19,.335,d/2+.01,P.linear)
    g.wall(.19-w/2,.31,w/2-.19,.335,-d/2-.01,P.linear)
  }
}

export function beacon(batch,site){
  const g=batch.facade(site)
  g.box(0,-.06,0,.46,2.7,.46,P.stone)
  g.box(0,.05,0,.52,.21,.52,P.plinth)
  g.box(0,2.65,0,.64,.23,.64,P.alabaster)
  g.box(0,2.91,0,.88,.15,.88,P.stone)
  if(batch.level===0)return
  for(let i=0;i<4;i++){
    const face=batch.facade(site,i)
    face.wall(-.16,.51,.16,2.64,.233,P.bronze)
    face.wall(-.112,.64,.112,2.53,.238,P.lamp)
  }
  spill(g,0,0,7.2,.61,1)
}

export function lantern(batch,site){
  const g=batch.facade(site)
  turned(g,0,0,0,[[-.21,.34],[.17,.34],[.29,.2],[1.19,.18],[1.3,.41],[1.4,.41]],P.stone,6)
  g.box(0,1.4,0,.49,.49,.49,P.lamp)
  if(batch.level===2){
    for(const u of sides)for(const v of sides)g.box(u*.24,1.39,v*.24,.11,.52,.11,P.alabaster)
  }
  spill(g,0,0,4.91,.88)
}

export function pool(batch,site){
  const g=batch.facade(site),{w,d}=site
  // The shore grid records the reflecting pool as a depression. Rebuild
  // the coping and the higher ornamental water line at its surveyed rim.
  g.box(0,-2.36,0,w,1.99,d,P.joint)
  g.floor(-w/2,-d/2,w/2,d/2,-.344,P.water,[-w/2,d/2,w/2,-d/2])
  for(const s of sides){
    g.box(s*(w/2-.7),-1.36,0,1.4,1.56,d,P.plinth)
    g.box(s*(w/2-.7),.17,0,1.48,.118,d,P.stone)
    g.box(0,-1.35,s*(d/2-.33),w-2.8,1.51,.67,P.plinth)
    g.box(0,.12,s*(d/2-.33),w-2.75,.128,.7,P.stone)
    if(batch.level>=1){
      const n=ceil(d/.75)
      for(let i=0;i<n;i++){
        const z=d*((i+.5)/n-.5),h=.32+.14*sin(i*.57)
        g.box(s*(w/2-.68),.27,z,.93,h,d/n+.007,P.leaf)
      }
    }
  }
  g.box(0,-.4,-7.53,14.5,.61,4.8,P.plinth)
  g.box(0,.21,-7.4,10.27,.26,3.45,P.joint)
  g.box(0,.47,-7.25,6.93,.16,1.54,P.plinth)
  g.box(0,.63,-7.25,6.53,1.26,.97,P.plinth)
  lettering(g,'history',.022,.838,-6.754,5.81,.756,P.bronze)
  lettering(g,'history',0,.87,-6.737,5.81,.756,P.foil)
  g.rod([0,.42,-8.52],[0,15.37,-8.52],.084,P.steel,8,.059)
  if(batch.level<1)return
  turned(g,0,15.36,-8.52,[[0,.105],[.12,.16],[.236,.03]],P.foil)
  const n=20
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    g.wall(a*2.32,13.59,b*2.32,15.14,-8.52,P.cloth,[a,0,b,1])
  }
  carve(g,[[-.78,0,-3.62,2.72,.63],[-.152,.126,-3.61,2.723,.724],
    [.119,.024,-3.62,2.671,.671],[.32,.069,-3.655,1.923,.382],
    [.368,.413,-3.598,1.184,.189],[.404,.519,-3.603,0,0]],P.alabaster,13)
  for(const s of sides){
    g.box(s*4.29,.42,-5.86,.38,.096,.29,P.lamp)
    spill(g,s*4.3,-5.67,6.3,.74)
  }
}

function windows(g,w,v,sign){
  const n=Math.round(w/1.68)
  g.wall(-w/2,.98,w/2,3.01,v,P.windows,[0,0,n,1])
  g.box(0,.773,v,w,.21,.52,P.plinth)
  for(let i=0;i<=n;i++)g.box(w*(i/n-.5),.99,v,.105,2.04,.16,P.copper)
  g.box(0,3.17,v,w,.67,.25,P.bronze)
  lettering(g,sign,0,3.24,v+.142,w-.24,.527,P.foil)
}

export function ticket(batch,site){
  const g=batch.facade(site),{s}=site
  g.box(0,-1.58,0,15.25,5.69,7.54,P.alabaster)
  g.box(s*4.38,-1.58,-10.78,7.63,5.69,14.05,P.stone)
  const wing={...site,x:site.x+s*4.38,z:site.z-10.78}
  if(batch.level<0)return
  windows(g,12.56,3.79,'ticket')
  windows(batch.facade(wing,s),11.8,3.83,'ticket')
  spill(g,-s*5,3.82,7.7,.78)
}

export function booth(batch,site){
  const g=batch.facade(site),{w,d,sign}=site
  g.box(0,-1.45,0,w,5.54,d,P.stone)
  if(batch.level>=0)windows(g,w-.6,d*.5+.03,sign)
}

export function west(batch,site){
  const g=batch.facade(site)
  g.box(0,3.8,0,13.4,.81,4.6,P.soffit)
  for(const s of sides){
    g.box(s*5.65,-.17,0,.86,4.13,2.63,P.alabaster)
    if(batch.level>=1)brackets(g,s*5.65,3.42,1.34,.79)
  }
  g.box(0,3.71,2.42,5.67,.97,.25,P.bronze)
  lettering(g,'city',0,3.78,2.56,5.4,.82,P.foil)
  spill(g,0,0,8.6,.81)
}

export function shelter(batch,site){
  const g=batch.facade(site),{w,x,y,z}=site
  const n=floor(w/5),top=u=>batch.data.grade(x+u,z)+.138-y
  for(let i=0;i<n;i++){
    const u=2.5+i*5-w/2,v=top(u)
    g.box(u,v-.27,-1.02,.124,3.56,.124,P.steel)
    if(batch.level>=1){
      g.rod([u,v+2.45,-1.04],[u,v+3.13,1.33],.056,P.bronze,5,.056,false)
      g.box(u,v+2.91,.22,.1,.068,1.88,P.lamp)
    }
    const a=u-2.5,b=i===n-1?w/2:u+2.5
    g.beam(a,top(a)+3.03,b,top(b)+3.03,0,.29,3.16,P.turquoise)
    g.beam(a,top(a)+2.96,b,top(b)+2.96,1.57,.36,.15,P.steel)
  }
}
