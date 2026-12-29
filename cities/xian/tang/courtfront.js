import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {windows} from './retail.js'
import {spill} from './carpentry.js'
import {courtRoof,roofTower} from './courtroofs.js'

const {ceil,max,min}=Math
const sides=[-1,1]
const sill=paint(0xafa799,.489,9,.171)
const wood=paint(0x8d3826,1.21,10,.223)
const dark=paint(0x412b26,.276,10,.227)
const ivory=paint(0xf4e8c3,2.115,3,.219)
const gilt=paint(0xc6944f,1.51,0,.441)
const strip=paint(0xffdc7e,4.751)
const steel=paint(0x60554d,.51,0,.391)
const panes=paint(0x9e8468,2.223,0,.761,18)
const display=paint(0xffebc5,1.452,5,.39)
const night=paint(0x392d29,.713,0,.732,18)

function band(g,r,b,y,h,n,major){
  const level=g.level
  const u=major?.379:.216
  g.wall(-r,y,r,h,b,major?panes:P.loggia,[0,0,n,1])
  g.wall(-r,y,r,y+.542,b+.042,major?wood:dark)
  g.wall(-r,h-.689,r,h,b+.061,dark)
  g.wall(-r,h-.724,r,h-.609,b+.103,strip)
  if(level<0)return
  g.box(0,y+.043,b,2*r+.496,.283,.648,sill)
  g.wall(-r,h-.593,r,h-.307,b+.11,P.screen,[0,0,n*5,1])
  for(let i=0;i<=n;i++){
    const x=(2*i/n-1)*(r-u*.5)
    g.box(x,y+.118,b+.197,u,h-y-.287,u,wood)
    if(level<1)continue
    g.box(x,h-.753,b+.322,u+.228,.189,.776,gilt)
    if(level<2||!major)continue
    g.box(x,h-.586,b+.241,u+.554,.254,.891,dark)
    g.box(x,h-.363,b+.413,u+.949,.166,1.116,wood)
  }
  if(level<1)return
  g.box(0,y+1.288,b+.513,2*r-.125,.092,.135,wood)
  g.wall(-r+.143,y+.562,r-.143,y+.684,b+.518,wood)
  if(level===2)for(let i=1;i<n*6;i++){
    const x=(i/(n*3)-1)*(r-.154)
    g.wall(x-.047,y+.684,x+.047,y+1.289,b+.521,wood)
  }
  for(let i=0;i<=n*2;i++){
    const x=(i/n-1)*(r-.154)
    g.wall(x-.057,y+.338,x+.057,y+1.341,b+.549,gilt)
  }
}

const names=['tea','porcelain','jewels','writing','snack','food','brocade']
function shops(g,n,r,b){
  const width=(2*r-.328)/n
  const seed=Math.round(g.frame.site.z+g.frame.site.x)
  for(let j=0;j<n;j+=n>2?3:2){
    const u=(j+.5)*width-r+.164
    const name=names[(seed+j)%names.length]
    const a=min(width*.407,name==='snack'||name==='brocade'?1.427:.913)
    g.box(u,3.338,b+.157,a*2+.236,.887,.137,gilt)
    g.box(u,3.373,b+.227,a*2+.156,.811,.051,dark)
    g.wall(u-a,3.426,u+a,4.121,b+.261,board(name,4.763,1))
  }
}

function frontage(g,r,b,open){
  const n=max(1,Math.round(r*.437))
  if(open)windows(g,-r,r,b,n)
  else g.wall(-r,-1.39,r,4.44,b,display,[0,-.311,n,1])
  g.wall(-r,3.331,r,4.453,b+.091,dark)
  g.wall(-r,4.252,r,4.358,b+.128,strip)
  if(g.level<0)return
  g.wall(-r+.047,3.471,r-.047,4.134,b+.132,P.screen,[0,0,n*3,1])
  g.box(0,3.152,b+.053,2*r+.173,.168,.552,wood)
  if(!open)return
  shops(g,n,r,b)
  for(let j=0;j<=n;j++){
    const x=(2*j/n-1)*(r-.164)
    g.box(x,-.642,b+.072,.297,4.819,.371,wood)
    g.box(x,-.284,b+.137,.438,.831,.427,sill)
    if(g.level<1)continue
    for(const y of [.546,2.977,3.314])g.box(x,y,b+.184,.382,.092,.368,gilt)
    if(j%2===1)spill(g,x,b+.721,5.817,.561)
  }
}

export function courtWing(batch,p){
  const {w,d,h,roof}=p
  const lower=batch.facade(p)
  lower.floor(-w/2,-d/2,w/2,d/2,-.078,P.walkstone)
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    const r=g.frame.w/2,b=g.frame.d/2
    frontage(g,r,b-.023,i===0)
    band(g,r,b-.037,4.421,h-.203,ceil(r*.407),false)
  }
  courtRoof(batch,p,w/2+1.469,d/2+1.741,h-.133,3.415,4.716,.932)
  const crown=roofTower(batch,p)
  for(let i=0;i<4;i++){
    const g=batch.facade(crown,i)
    const r=g.frame.w/2-1.597,b=g.frame.d/2-1.597
    band(g,r,b,h-.166,roof.eave,ceil(r*.424),true)
  }
}

export function courtLink(batch,p){
  const {w,d,h}=p
  const g=batch.facade(p)
  g.box(0,h-.754,0,w,.917,d,sill)
  g.box(0,h+.167,0,w-.868,.126,d-.872,steel)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const r=f.frame.w/2,b=f.frame.d/2
    const n=ceil(r*.551)
    frontage(f,r,b-.036,i===0)
    f.wall(-r,4.388,r,h-.483,b-.053,i?night:panes,[0,0,n,3])
    for(let j=0;j<=3;j++){
      const y=4.413+(h-4.413-.714)*j/3
      f.wall(-r,y-.039,r,y+.253,b+.01,ivory)
      if(batch.level<1||i%2)continue
      f.box(0,y+.174,b+.032,2*r,.231,.481,sill)
    }
    f.wall(-r,h-.381,r,h-.257,b+.042,strip)
    if(batch.level<0)continue
    for(let j=0;j<=n;j++){
      const x=(j*2/n-1)*(r-.143)
      f.box(x,4.421,b+.061,.246,h-4.643,.351,ivory)
      if(batch.level>0){
        f.box(x,4.417,b+.282,.055,h-4.695,.147,steel)
        if(i===0)f.wall(x-.084,h-1.097,x+.084,h-.734,b+.371,strip)
      }
    }
  }
  if(batch.level>0)for(const s of sides){
    g.box(s*w*.317,h+.162,0,5.413,1.23,3.731,steel)
    g.box(s*w*.317,h+1.354,0,5.511,.126,3.842,sill)
  }
}

function awning(g,w,b,h){
  g.box(0,h-.527,0,w,.544,2*b,wood)
  g.wall(-w/2,h-.513,w/2,h-.161,b+.019,P.screen,[0,0,w*.739,1])
  g.box(0,h-.119,0,w,.164,2*b+.771,dark)
  g.wall(-w/2,h-.137,w/2,h-.059,b+.399,strip)
}

export function courtStall(batch,p){
  const {w,d,h}=p
  const g=batch.facade(p)
  if(p.style==='back'){
    g.box(0,-1.231,0,w,h+1.231,d,sill)
    g.box(0,h-.349,0,w+.129,.481,d+.192,dark)
    if(batch.level<0)return
    for(const i of w>d?[0,2]:[1,3]){
      const f=batch.facade(p,i)
      const r=f.frame.w/2,b=f.frame.d/2
      f.wall(-r,0,r,.734,b+.012,steel)
      f.wall(-.928,-.203,.928,2.516,b+.026,dark)
      f.wall(-.923,.322,.923,2.346,b+.035,steel)
      for(const s of sides){
        const x=s*r*.492
        f.wall(x-.933,3.519,x+.933,8.48,b+.018,night,[0,0,1,2])
        for(const y of [3.482,5.84,8.374])f.box(x,y,b+.029,2.037,.139,.247,sill)
        f.wall(x-.894,1.606,x+.894,2.087,b+.026,P.screen,[0,0,4,1])
      }
      if(batch.level>0){
        f.box(0,2.53,b+.096,2.175,.112,.548,steel)
        f.wall(-.367,2.61,.367,2.717,b+.083,strip)
      }
    }
    return
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const r=f.frame.w/2,b=f.frame.d/2
    if(h>4.44){
      frontage(f,r,b-.021,i===0||p.style==='end'&&i%2===1)
      f.wall(-r,4.347,r,h-.216,b,wood)
    }else f.wall(-r,-.99,r,h-.323,b-.027,P.display,[0,0,max(1,ceil(r*.44)),1])
    if(p.style==='end'){
      const n=ceil(r*.51)
      f.wall(-r+.298,4.646,r-.298,h-.672,b+.072,panes,[0,0,n,1])
      f.wall(-r,4.511,r,4.699,b+.176,ivory)
    }
  }
  awning(g,w,d/2,h)
  if(p.style==='end')courtRoof(batch,p,w/2+.756,d/2+.894,h+.193,1.729,min(w/2+.756,d/2+.894),.473,true)
}

export function coveredDoor(batch,p){
  const g=batch.facade(p)
  const {w,d,h}=p
  g.box(0,3.748,0,w,h-3.748,d,dark)
  awning(g,w,d/2,h)
  for(const i of [0,2]){
    const f=batch.facade(p,i)
    f.wall(-w/2+.163,3.859,w/2-.163,4.813,d/2+.013,panes,[0,0,3,1])
    f.wall(-w/2+.119,3.771,w/2-.119,3.869,d/2+.026,gilt)
    f.floor(-w/2+.194,d*.346,w/2-.194,d*.418,3.733,strip)
    if(batch.level>0){
      f.box(0,3.848,d/2+.036,1.646,.964,.134,gilt)
      f.box(0,3.904,d/2+.111,1.541,.843,.047,dark)
      f.wall(-.672,3.934,.672,4.718,d/2+.14,board(p.name,3.52,1))
    }
  }
  if(batch.level>0)spill(g,0,.078,7.436,.721)
}
