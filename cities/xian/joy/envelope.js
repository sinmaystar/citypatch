import {crescent,ribbon} from './ribbon.js'
import {shopfront} from './displays.js'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {poster} from '../mall/art.js'
import {balustrade} from '../mall/gallery.js'
import {rim,street,terrace,roof} from './decks.js'
import {trim,glaze,channel,reveal,basalt,ink} from './surfaces.js'
import {portal} from './portal.js'
import {tenant} from './stock.js'

const {ceil,min,max}=Math
function retail(m,w,id,t,clear){
  const n=ceil(2*w/9)
  const span=2*w/n
  for(let j=0;j<n;j++){
    const x=span*(j+.5)-w
    const a=x-span/2,b=x+span/2
    const k=id*23+j
    const {site,c,s}=m.frame
    const shop=tenant(k,site.x+x*c,site.z+x*s,1)
    m.wall(a,-.44,b,.22,.029,basalt)
    if(clear&&m.level>0)shopfront(m,clear,x,span,t,k,shop,true)
    else m.wall(a,.27,b,t,.03,glaze,undefined,[.73,.78,.34,.34])
    m.wall(a,t,b,t+.985,.083,k%3?trim:reveal)
    const count=ceil(span/1.86)
    if(m.level>0)for(let i=0;i<count;i++){
      const u=a+i*span/count
      m.box(u,.24,.062,.067,t-.18,.122,M.charcoal)
    }
    if(span<3.4)continue
    const label=shop.name
    ink(m,label,x,t+.226,.101,min(label.length*.68,span*.69),.485)
    if(m.level<1)continue
    if(!clear)m.wall(a+.19,.37,a+min(span*.36,2.62),t-.19,.165,poster(shop.ad,1.56))
    m.wall(b-.24,.37,b-.17,t-.19,.136,M.white)
    m.box(x,t-.12,.428,span,.097,1.037,trim)
    m.wall(a,t-.183,b,t-.14,.89,M.cove)
  }
}

function curtain(batch,clear,wall,id,chain){
  const {x,z,h,angle,span,door}=wall
  const m=frame(batch,x,street,z,angle)
  const w=span/2,high=h-street,over=h<roof
  const top=high-(over?.36:1.02)
  const low=4.94
  const pattern=[chain,.12,chain+span,top-low+.12]
  const arc=crescent(wall)&&batch.level>=0
  const open=span>5.61&&batch.level>0&&!door&&z>4662
  if(!open&&!arc)m.wall(-w,door?3.78:-2,w,low,.001,door?trim:basalt)
  else m.wall(-w,-1.79,w,.142,.01,basalt)
  m.wall(-w,low,w,top,.001,channel,pattern,[.71,.71,.76,.76])
  m.wall(-w,top,w,high+.022,.001,trim)
  if(m.level<0)return
  if(!door&&!arc)retail(m,w,id,low-.99,open?clear:null)
  m.wall(-w,low,w,low+.107,.167,M.charcoal)
  m.wall(-w,top-.188,w,top-.044,.143,M.alloy)
  const n=ceil(span/8.42)
  for(let j=0;j<n;j++){
    const a=span*j/n-w,b=span*(j+1)/n-w
    if(b-a>6&&m.level>0){
      m.box(a,low+.09,.072,.104,top-low-.285,.174,M.alloy)
      if((j+id)%5===0){
        const r=(b-a)*.183
        const h=(b-a-r*2)*4/3
        const y=(low+top-h)/2
        m.wall(a+r,y,b-r,y+h,.167,poster([13,4,3,6,1,2][(id+j)%6],1.113))
      }
    }
  }
}

function* shell(batch,clear,site){
  let chain=0
  for(const [i,w] of site.walls.entries()){
    curtain(batch,clear,w,i,chain)
    chain+=w.span
    if(i%7===6&&batch.level>0)yield
  }
  if(batch.level>=0)for(const id of [1,2])ribbon(batch,clear,site,id)
  for(const d of site.doors)portal(batch,d)
  for(const ring of site.annexes){
    const [a,,c]=ring
    const l=min(a[0],c[0]),r=max(a[0],c[0]),z=4657.25
    const m=frame(batch,(l+r)/2,street,z,Math.PI)
    m.box(0,-1.35,-1.299,r-l,8.133,2.6,basalt)
    retail(m,(r-l)/2,28,4.7)
  }
}

export function* envelope(batch,clear,site){
  yield* shell(batch,clear,site)
  for(const {x,z,span,angle,door} of site.pavilions){
    const m=frame(batch,x,terrace,z,angle)
    const w=span/2,h=roof-terrace
    m.wall(-w,3.2,w,h+.04,0,trim)
    for(const s of [-1,1])m.wall(s*door,0,s*w,3.2,0,glaze)
    if(m.level>=0){
      for(const s of [-1,1]){
        const n=ceil((w-door)/1.76)
        for(let i=0;i<n;i++){
          m.box(s*(door+i*(w-door)/n),0,0,.137,3.36,.201,M.alloy)
        }
      }
      if(door)ink(m,'door',0,3.57,.071,3.67,.36)
    }
  }
  if(batch.level>=0)for(const rail of site.rails)if(rail.parapet)balustrade(batch,clear,rail)
}
