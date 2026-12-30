import {paint} from '../heritage/finishes.js'
import {turn} from '../zhonglou/architecture.js'
import {label,print,theme} from './print.js'
import {P} from './finish.js'
import {furnish} from './fixtures.js'

const {max,min,ceil,round,PI}=Math
const pearl=paint(0xe5d9bd,.594,0,.414,2)
const leather=paint(0x48322a,.411,0,.183,2)
const handle=paint(0xabb1b3,.543,0,.781)
const wine=paint(0x9e171d,1.29,0,.262,1)
const shoes=new Set(['shoes','sport','shoesWest','sneaker','outdoors','outlet','climbing','sportWest'])
const jewelry=new Set(['gems','jade','watches','lightBox','jewelBox','jewels','gifts','rings','northwest','jeweller','timepiece'])
const drinks=new Set(['teaHouse','milk','herbalTea','sundae','teaBar','sour','teaSouth','teaRoom','wine'])
const sealed=new Set(['bank','pharmacy','stamp','comfort','mallWest','herbs','studio'])

function poster(id){
  if(shoes.has(id))return 6
  if(jewelry.has(id))return 4
  if(drinks.has(id))return 3
  if(id==='opera'||id==='souvenir')return 2
  if(id==='child'||id==='magazine')return 7
  if(['suit','jacket','linen','silk','shawl','men','cosmetic','beauty','embroidery'].includes(id))return 5
  return 1
}

function lettering(m,s,style,high){
  const {label:id,w}=s,{board,ink,bright}=style
  const paintwork=paint(board,bright?.919:.879,0,.177,1)
  const r=w*.5
  const details=m.level>0
  if(details){
    m.box(0,3.04,.51,w+.18,.15,1.19,P.iron)
    m.box(0,3.19,.41,w+.164,high-3.19,.894,paintwork)
    m.wall(-r,3.051,r,3.114,1.115,bright?P.gold:P.cream)
  }else m.wall(-r,3.126,r,high,.474,paintwork)
  label(m,id,0,3.341,details?.889:.576,w*.89,high-3.471,ink,bright?.39:2.79)
  if(m.level!==2)return
  const trim=bright?P.bronze:P.brass
  for(const y of [3.227,high-.084])m.wall(-r+.053,y,r-.053,y+.034,.865,trim)
  for(let i=0,n=ceil(w/2.8);i<n;i++){
    const x=(i+.5)*w/n-r
    m.floor(x-.091,.62,x+.091,.793,3.037,P.lamp)
  }
  if(!s.trade||w<8)return
  const blade=turn(m,.913-r,.91,PI*.5)
  blade.box(0,2.98,0,1.514,1.026,.161,P.iron)
  for(const angle of [0,PI]){
    const face=turn(blade,0,0,angle)
    face.wall(-.703,3.039,.703,3.949,.09,paintwork)
    label(face,id,0,3.28,.109,1.372,.467,ink,bright?.41:2.021)
  }
}

// Closed bays have a shallow display and paired handles. An open entrance
// has a mat and a clear path all the way to the cashier.
function window(m,glass,s){
  const {label:id,w}=s
  const r=w*.5
  const trim=sealed.has(id)?handle:P.bronze
  m.wall(-r,-.43,r,.21,.012,P.iron)
  const count=max(2,round(w/1.68))
  if(m.level<1){
    m.wall(-r,.21,r,3.19,.021,P.store,[0,0,count,1])
    m.wall(-r,2.365,r,2.417,.062,P.iron)
    return
  }
  const inset=.566,half=min(r*.37,1.26)
  m.wall(-r,.158,r,3.19,-inset,P.store,[0,0,count,1])
  m.floor(-r,-inset,r,.074,.177,P.ebony)
  m.floor(-r,.06,r,-inset,3.115,P.limestone)
  for(const side of [-1,1]){
    const x=side*r
    m.quad(P.ash,[x,.125,0],[x,.125,-inset],[x,3.181,-inset],[x,3.181,0])
    const center=side*(r+half)*.5
    const l=center-(r-half)*.5,u=center+(r-half)*.5
    const n=ceil((r-half)/1.92)
    for(let i=0;i<n;i++){
      const a=l+(u-l)*i/n
      m.wall(a,.2,a+.059,3.097,.096,P.iron)
    }
    m.wall(half*side-.052,.187,half*side+.052,2.483,.081,trim)
    if(!sealed.has(id)&&n>1){
      const x=center+(r-half)*.233*side
      const hw=min(.782,(r-half)*.199)
      m.wall(x-hw,.403,x+hw,2.447,-.148,P.iron)
      print(m,poster(id),x,.465,-.129,hw*2-.093,1.921,1.149)
    }
    if(m.level===2){
      m.box(center,.186,-.21,r-half-.081,.361,.497,P.ebony)
      m.wall(l+.082,.481,u-.082,.515,.049,P.cream)
      m.box(.114*side,.779,.113,.037,.69,.063,handle)
      for(const y of [.824,1.426])m.box(.114*side,y,.054,.037,.036,.126,handle)
    }
  }
  m.wall(-.026,.192,.026,2.491,.064,P.iron)
  m.wall(-r,2.434,r,2.527,.117,trim)
  m.wall(-r,2.966,r,3.143,.069,P.iron)
  glass.wall(-r,.202,r,2.961,.018,P.glass)
}

function entrance(m,glass,s){
  const {w,opening,trade}=s
  const r=w*.5,door=opening*.5
  const trim=trade==='shoe'||trade==='optics'?handle:P.bronze
  for(const dir of [-1,1]){
    const a=dir*door,b=dir*r
    m.wall(a,-.32,b,.187,.03,P.iron)
    for(const x of [a,b-dir*.076])m.box(x,.021,0,.095,2.795,.15,trim)
    if(glass)glass.wall(a,.185,b,2.741,.015,P.glass)
    if(m.level===2){
      const count=ceil((r-door)/2.264)
      for(let i=1;i<count;i++){
        const x=a+(b-a)*i/count
        m.box(x,.192,.016,.046,2.543,.069,trim)
      }
      const band=trade==='book'?.832:1.193
      m.wall(a,band,b,band+.039,.024,trim)
      m.wall(a,band-.022,b,band-.012,.025,trim)
      if(trade!=='book')label(m,'service',a+dir*.739,1.283,.034,1.119,.242,0xf1dfbb,.879)
      m.box(dir*(door+.625),.159,-.039,1.106,.068,.088,handle)
      m.wall(a,2.536,b,2.653,.091,P.iron)
      m.box(a+dir*.145,.228,.024,.067,2.491,.064,handle)
    }
  }
  m.box(0,2.76,0,w,.41,.195,P.iron)
  m.wall(-r,2.792,r,2.856,.119,P.cream)
  m.wall(-r,-.22,r,0,.119,P.ash)
  if(m.level===2){
    m.floor(-door+.106,-1.11,door-.106,-.104,.007,leather)
    m.floor(-door+.18,-1.05,door-.18,-.164,.009,wine)
    m.box(0,2.731,.113,.211,.092,.143,P.iron)
    m.wall(-.026,2.754,.026,2.781,.187,P.ice)
    for(let i=0;i<3;i++)m.floor(-door,-.091+i*.067,door,-.079+i*.067,.011,pearl)
  }
}

export function stores(batch,glass,site){
  for(const edge of site.edges)for(const s of edge.shops){
    const m=batch.facade(s)
    const {w,trade,ceiling}=s
    const style=theme(s.label)
    if(m.level<0){
      m.wall(-w*.5,.199,w*.5,3.139,.131,P.store,[0,0,round(w/1.978),1])
      m.wall(-w*.5,3.161,w*.5,ceiling,.173,paint(style.board,1.03,0,0,1))
      continue
    }
    lettering(m,s,style,max(4.285,ceiling+.086))
    for(const dir of [-1,1]){
      const x=dir*(w*.5+.094)
      m.wall(x-.1,-.44,x+.1,ceiling+.017,.012,P.ash)
      if(m.level===2)m.box(x,-.28,0,.186,ceiling+.28,.25,P.ash)
    }
    const front=glass?.facade(s)
    if(trade){
      entrance(m,front,s)
      furnish(m,s)
    }else window(m,front,s)
  }
}
