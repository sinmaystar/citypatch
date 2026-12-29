import {position} from '../heritage/layout.js'
import {P,paint} from './material.js'
import {eachWall,frame,lantern,plantRoom,shell,storefront,tablet} from './architecture.js'
import {walkLevel} from './northWalk.js'
import {boutiques} from './boutiques.js'

const {abs,max,min,round}=Math
const silk=paint(0xb6aaa0,.249,1)
const basalt=paint(0x574e48,.142,7)
const patina=paint(0x5b564c,.17,0,.54)
const shade=paint(0x43362d,.083,0,.27,4)
const lacquer=paint(0x6f2421,.61,0,.16)
const brass=paint(0xcfaa78,.41,0,.36)
const opal=paint(0xeae0c9,1.32,0,.23,2)
const frost=paint(0xefd693,.68,0,.33,2)

function band(m,y,h,d,finish){
  m.box(0,y,d*.43,m.span+.042,h,d,finish)
}

function roomBays(m,top,rows,first,side){
  if(m.level< -1||m.span<2.57)return
  const n=max(1,round(m.span/(side?3.91:4.2)))
  const w=m.span/n,h=(top-first)/rows
  if(!side||m.level>=0)band(m,first-.216,.273,.496,patina)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-m.span*.5
    const hw=min(1.33,w*(side?.298:.351))
    const l=x-hw,r=x+hw
    if(!side&&m.level>=0){
      m.box(l-.16,first,.098,.19,top-first,.21,basalt)
      m.box(r+.16,first,.098,.19,top-first,.21,basalt)
    }
    for(let k=0;k<rows;k++){
      const base=first+k*h
      const a=base+.69,b=base+h-.5,seed=i*5+round(m.frame.site.x)
      if(m.level>0)m.wall(l-.112,a-.12,r+.112,b+.111,.023,P.void)
      m.wall(l,a,r,b,.088,P.window,[seed,k,seed+3,k+1],[.88,.88,.39,.39])
      if(m.level<1)continue
      m.wall(l-.092,a-.154,r+.089,a,.212,patina)
      m.floor(l-.091,.045,r+.089,.22,a,P.ash)
      if(side||m.level<2)continue
      for(const u of [l,r])m.quad(P.dark,[u,a,.084],[u,a,.227],[u,b,.227],[u,b,.084])
      m.wall(l,a+.48,r,a+.536,.152,P.steel)
      for(const t of [-1,1])m.wall(x+t*hw*.336-.031,a,x+t*hw*.336+.031,b,.144,P.steel)
      m.wall(l+.085,a+.077,r-.085,a+.09,.142,brass)
    }
    if(side||m.level<1||i%4!==0)continue
    m.wall(l-.61,first+.092,l-.26,top-.15,.169,P.sconce)
    m.box(l-.436,first+.21,.175,.32,.09,.24,P.lamp)
  }
}

function canopy(m,x,w,y,depth){
  m.box(x,y,.47*depth,w,.23,depth,P.dark)
  m.box(x,y+.053,depth-.02,w+.04,.12,.144,brass)
  if(m.level<1)return
  const n=Math.max(2,Math.ceil(w/1.83))
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    m.box(u,y-.076,depth*.49,.078,.092,depth,P.steel)
    if(i<n)m.floor(u+.117,.21,u+w/n-.117,.287,y-.018,opal)
  }
  for(const s of [-1,1]){
    const u=x+(w*.5-.44)*s
    m.rod([u,y+.976,.113],[u,y+.224,depth*.893],.031,patina)
  }
}

function lobby(m,g,x,w,base,top){
  m.box(x,base-.28,.27,w,top-base+.28,.594,shade)
  const head=top-1.238
  m.wall(x-w/2+.38,base,x+w/2-.38,head,.311,P.window,[.03,0,5.98,.91])
  if(m.level>0){
    const n=6,step=(w-.754)/n
    for(let i=-3;i<3;i++){
      const a=x+i*step+.019,r=a+step-.041
      if(g)g.wall(a,base+.088,r,head,.47,P.glass)
      m.wall(a-.033,base,r-step+.029,head,.486,P.brass)
      m.wall(a,base+.1,r,base+.19,.488,P.brass)
      if(i===-1||i===0){
        m.box(x+(i+.5)*.362,base+.714,.573,.047,1.25,.045,P.brass)
        m.wall(a,base+1.13,r,base+1.251,.496,opal)
      }else if(m.level>=2){
        m.wall(a+.134,base+.35,r-.134,head-.32,.354,i>0?P.vase:P.silk)
      }
    }
  }
  m.box(x,head,.38,w,1.2,.423,patina)
  tablet(m,'seasons',x-.991,head+.17,.603,3.6,.896,0xffecd3,2.86)
  tablet(m,'stay',x+2.07,head+.39,.605,1.84,.41,0xffefd6,1.87)
  canopy(m,x,w+.59,head-.17,2.06)
}

const bays=[
  [0,11.7,'camera',0x50483a],[11.7,26.8,'phone',0x242835],
  [26.8,36.5,'gifts',0x742823],[36.5,41.3,'tea',0x205355],
  [41.3,53.4,null],[53.4,62.9,'salon',0x625d50],
  [62.9,69.2,'milk',0x365d4f],[69.2,80.9,'seasons'],
  [80.9,90.4,'fashion',0x833834],[90.4,100.26,'drinks',0x255651]
]
function shopRow(m,g,data){
  const y=m.frame.site.y
  for(const [a,b,id,tint] of bays){
    if(b<=36.5&&m.level>=0)continue
    const x=(a+b-m.span)*.5,w=b-a-.173
    const [wx,wz]=position(m.frame,x,.42)
    const base=walkLevel(data,wx,wz)-y-.079,top=4.54
    if(id==='seasons')lobby(m,g,x,w,base,top)
    else if(id){
      storefront(m,g,x,0,w,base,top-base,id,tint,round(a))
      if(id==='phone'&&m.level>=1){
        for(const d of [-1,1]){
          m.wall(x+d*5.07-1.61,top-.964,x+d*5.07+1.61,top-.132,.485,patina)
          tablet(m,'service',x+d*5.07,top-.71,.501,2.83,.36,0xf9f8f4,1.24)
        }
      }
    }else {
      m.box(x,base-.19,.143,w,top-base+.19,.328,basalt)
      if(m.level>0)for(let i=-24;i<=24;i++){
        m.wall(x+i*.21-.041,base,x+i*.21+.041,top,.37,patina)
      }
    }
    m.box(x-w*.5-.092,base-.47,.22,.213,top-base+.47,.51,basalt)
  }
}

function hotel(batch,glass,site,data){
  shell(batch,site,silk)
  boutiques(batch,glass,site.retail)
  const h=site.h
  eachWall(batch,site,(m,w,i)=>{
    const main=i===13
    if(!main&&w<4.33)return
    roomBays(m,h-.73,4,5.14,!main)
    if(m.level< -1)return
    band(m,h-.781,.62,.416,patina)
    if(m.level>=0){
      band(m,h-.186,.139,.73,P.ash)
      if(main)band(m,h-.39,.072,.543,P.strip)
    }
    if(main){
      const g=glass&&glassFrame(glass,m)
      shopRow(m,g,data)
      band(m,4.54,.4,.795,basalt)
      band(m,4.94,.123,.841,P.ash)
      if(m.level>=0){
        m.box(24.6,h-.645,.293,11.74,2.09,.452,patina)
        tablet(m,'seasons',23.13,h-.369,.536,6.07,1.56,0xffefd7,2.35)
        tablet(m,'stay',28.37,h+.04,.538,3.31,.799,0xffecd4,1.91)
      }
    }else if(m.level>=0){
      m.wall(-w/2,-.91,w/2,4.84,.069,basalt)
      if(w>12)roomBays(m,4.64,1,.31,true)
    }
  })
  const g=frame(batch,-135,site.y,-230)
  plantRoom(g,-16,11,h,17,7.1,2.33)
  plantRoom(g,16,-32,h,8.8,8.4,2.58)
}

function glassFrame(glass,m){
  return glass.facade(m.frame.site)
}

function awning(m,w,y){
  if(m.level<0)return
  const n=Math.ceil(w/.53),step=w/n
  for(let i=0;i<n;i++){
    const l=i*step-w*.5,r=l+step
    const c=i%2?lacquer:paint(0x963b2b,.38)
    m.quad(c,[l,y,1.241],[r,y,1.241],[r,y+.494,.22],[l,y+.494,.22])
    m.wall(l,y-.148,r,y,1.241,c)
    if(m.level>0&&i%5===0)m.rod([l,y,1.183],[l,y+.41,.219],.022,patina,5)
  }
}

function shop(batch,glass,site,data){
  const ticket=site.id==='ticket',rooms=site.id==='rooms'
  shell(batch,site,rooms?P.ash:basalt)
  eachWall(batch,site,(m,w)=>{
    if(w<2.22||m.level< -1)return
    const front=m.frame.s<-.92&&m.frame.site.x> -107
    const flank=abs(m.frame.c)>.9&&w>12.8
    const top=site.h-.31
    if(rooms)roomBays(m,top,4,4.18,true)
    if(!front&&!flank){
      if(!rooms)roomBays(m,top,1,.44,true)
      return
    }
    const {x,z,y}=m.frame.site
    const base=walkLevel(data,x,z)-y-.074
    const g=glass&&glassFrame(glass,m)
    const height=rooms?3.92:ticket?4.24:4.37
    const count=front&&!rooms?1:max(1,round(w/9.67)),span=w/count
    for(let i=0;i<count;i++){
      const u=(i+.5)*span-w*.5
      const id=rooms?['soup','drinks','milk','flavor'][i%4]:ticket?
        (front?'tour':i%2?'ticket':'desk'):(front?'pastry':i%2?'bake':'gifts')
      storefront(m,g,u,0,span-.095,base,height,id,rooms?0x65422a:ticket?0x155e62:0x802827,i*2)
    }
    if(rooms||m.level<0){
      if(front&&m.level>0)canopy(m,0,w+.14,4.12,1.45)
      return
    }
    band(m,top-.21,.238,.84,patina)
    band(m,top-.24,.068,.79,P.strip)
    if(ticket){
      canopy(m,0,w+.184,4.081,1.123)
      if(front&&m.level>0)for(const k of [-1,1]){
        const x=k*(w*.5-.238)
        m.box(x,base-.305,.47,.223,4.41,.194,patina)
        m.wall(x-.031,.157,x+.031,3.427,.574,frost)
      }
    }else{
      band(m,4.448,top-4.448,.443,shade)
      if(m.level>0){
        for(let i=-Math.floor(w*2.59);i<=w*2.59;i++){
          const x=i*.19
          m.wall(x-.041,4.478,x+.041,top-.281,.438,brass)
        }
      }
      if(front){
        tablet(m,'bakery',0,4.751,.487,w*.82,.963,0xf6d7a1,1.76)
        for(const d of [-1,1])if(m.level>0)lantern(m,d*(w*.5-.64),4.978,.88,.419,top)
      }
      awning(m,w,2.936)
    }
  })
}

export const northShops=new Map([['seasons',hotel],['ticket',shop],['bakehouse',shop],['rooms',shop]])
