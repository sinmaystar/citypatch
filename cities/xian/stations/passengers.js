import {deck,street,signs} from './plan.js'
import {SIGNAL,PANEL,STONE,LIGHT,BOARD,GRILLE} from './finishes.js'

const steel=0x99a5ab,lead=0x333c41,white=0xd6dedd,ink=0x163453,light=0xebf5ef
const ready=0x65e4ad,amber=0xffbd67

// North station has service points on both approach levels. Leave
// room on the axis for through passengers, and to the side for queues.
export function booths(s,side,extent){
  for(const [x,v,y] of [[4.46,extent-5.18,street],[-4.86,s.span-11.69,deck]]){
    const z=side*v
    s.block(x,z,4.32,2.68,y,y+3.39)
    s.part('helpBooth',x,z,{y})
  }
}

export function helpBooth(m,{x,z,y}){
  m.slab(x,z,4.21,2.51,y,y+1.14,0xaa493e,PANEL)
  m.slab(x,z,4.32,2.68,y+1.09,y+1.19,white,STONE)
  m.slab(x,z,4.21,2.51,y+2.57,y+3.31,ink,BOARD)
  m.slab(x,z,4.32,2.68,y+3.31,y+3.39,steel)
  m.slab(x,z,4.09,2.47,y+2.51,y+2.57,light,LIGHT)
  for(const sign of signs){
    m.slab(x+sign*1.97,z,.155,1.76,y+1.18,y+2.56,steel)
    m.slab(x,z+sign*1.25,4.14,.11,y+.11,y+.99,white,PANEL)
    m.type('xindong',x,z+sign*1.29,2.45,y+2.93,.62,sign)
    m.type('help',x,z+sign*1.34,2.26,y+.54,.421,sign,0x973937)
    m.type('info',x+sign*2.14,z,1.41,y+2.94,.535,sign*2)
    if(!m.detail)continue
    m.slab(x+sign*2.05,z,.05,1.57,y+1.34,y+2.37,lead,GRILLE)
    m.slab(x,z+sign*1.18,3.12,.16,y+1.19,y+1.29,steel)
    const u=x+sign*.92,v=z+sign*.79
    m.slab(u,v,.14,.18,y+1.19,y+1.63,lead)
    m.slab(u,v,.62,.1,y+1.42,y+1.84,lead)
    m.facing(u,v-sign*.074,.56,y+1.45,y+1.81,-sign,0x407789,BOARD)
  }
}

// In town the shared stair and escalator have a single separating
// rail. At North there are two stair lanes and one escalator lane.
export function inspection(s,x,z,sign,number){
  const u=x-sign*2.88
  const old=s.id==='old'
  const controls=old?[-2.52,-sign*.89,2.52]:[-2.35,-.78,.78,2.35]
  for(const a of controls)s.block(u,z+a,1.82,.31,deck,deck+1.17)
  if(!old)s.block(u,z+sign*3.75,.62,.89,deck,deck+3.74)
  s.part('ticketLanes',u,z,{sign,number,controls})
}

export function ticketLanes(m,{x,z,sign,number,controls}){
  const y=deck,active=number.includes(m.site.activePlatform)
  for(const a of controls){
    const v=z+a
    m.slab(x,v,1.82,.31,y,y+1.02,steel,PANEL)
    m.slab(x,v,1.83,.32,y+.93,y+1.09,lead)
    if(!m.detail)continue
    m.slab(x,v,1.71,.34,y,y+.117,lead)
    m.slab(x-sign*.52,v,.39,.27,y+1.09,y+1.17,0x2b363b)
    m.slab(x-sign*.51,v,.24,.19,y+1.17,y+1.18,0x327f8a,BOARD)
    for(const side of signs){
      m.facing(x+side*.928,v,.205,y+.958,y+1.03,side*2,active?ready:amber,active?SIGNAL:LIGHT)
      if(m.close)m.slab(x,v+side*.165,.61,.045,y+.32,y+.917,0x75a1ac)
    }
  }
  if(m.site.id==='old')return
  const v=z+sign*3.75
  m.slab(x,v,.62,.89,y,y+3.74,steel,PANEL)
  m.slab(x,v,.72,.98,y,y+.24,lead)
  m.slab(x,v,.65,.93,y+3.63,y+3.71,light,LIGHT)
  for(const side of signs){
    const dir=side*2,u=x+side*.346
    m.facing(u,v,.79,y+1.14,y+3.59,dir,ink,BOARD)
    const size=number.length===1?.6:.39
    for(const [i,n] of number.entries()){
      const offset=number.length===1?0:i?-.199:.199
      m.type(n,u+.019*side,v+offset,size,y+3.16,.545,dir,amber)
    }
    m.type('gate',u+side*.019,v,.66,y+2.71,.24,dir)
    if(!m.detail)continue
    m.facing(u+side*.022,v,.68,y+1.24,y+2.18,dir,0x376681,BOARD)
    m.type(active?'check':'ticketInfo',u+side*.04,v,.613,y+2.03,.178,dir,active?ready:white)
    for(let j=0;j<4;j++){
      const h=y+1.34+.147*j
      m.facing(u+side*.04,v,.51,h,h+.039,dir,j===0?amber:light,BOARD)
    }
  }
}
