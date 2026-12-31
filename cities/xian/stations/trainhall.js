import {deck,platform,signs,street} from './plan.js'
import {vault,foyerTop} from './halls.js'
import {textWidth} from './mesh.js'
import {boards} from './railway.js'
import {folded,treeColumn} from './express.js'
import {coffer,endGable,capital,palaceLamp} from './tang.js'
import {STONE,GLASS,SOFFIT,GRILLE,LIGHT,PANEL,BOARD,FLOOR,SEAT,RISER,ROOF,SKY,ESCALATOR,GUIDE,AMBER} from './finishes.js'

const {abs,ceil}=Math
const blue=0x123756,bronze=0xb69c79,concrete=0x8e8e86,iron=0x61696a

export function ceiling(m,{a,b}){
  const s=m.site
  if(s.id==='north')return folded(m,{a,b})
  const w=s.half,n=m.detail?16:8,dz=(a+b)/2,d=b-a,rows=10
  for(let i=0;i<n;i++){
    const l=(i*2/n-1)*w,r=((i+1)*2/n-1)*w
    const h=vault(s,l),k=vault(s,r)
    const glass=abs(i+.5-n*.5)<1
    m.face([l,h,b],[r,k,b],[r,k,a],[l,h,a],glass?GLASS:ROOF,glass?0xb6d3dc:0xbec4c4)
    m.face([l,h-1,a],[r,k-1,a],[r,k-1,b],[l,h-1,b],glass?SKY:SOFFIT,glass?0xb2c5c9:0xd8d2be)
    for(const side of signs){
      const z=side<0?a:b
      if(abs(z)!==s.span)continue
      const sill=foyerTop(s,side)
      m.face([l,h,z],[r,k,z],[r,sill,z],[l,sill,z],GLASS,0xafa797)
      m.beam([l,h-1.12,z],[r,k-1.12,z],.81,0x8b9496,PANEL,2.26)
      m.beam([l,h-2.42,z],[r,k-2.42,z],.55,0x464b4d,GRILLE,.56)
      if(m.detail)m.slab(l,z,.21,.38,sill,h-1.94,0x868886)
    }
    if(m.level<0)continue
    m.slab(l,dz,.18,d,h-.96,h+.05,0x9b9d94,PANEL)
    if(m.detail&&abs(l)===w*.25)lanternRow(m,l,a,b,h-9.14,h-1.58)
    for(let j=0;j<rows;j++)coffer(m,l,r,a+d*j/rows,a+d*(j+1)/rows,h,k,glass)
  }
  for(const side of signs){
    const x=side*w,h=vault(s,x)
    if(side*dz>0&&m.level>=0)endGable(m,side)
    m.slab(x,dz,.28,d,h-1.05,h,concrete)
    m.facing(x,dz,d,deck+4.8,h-1,side*2,0x8f9996,GLASS)
    m.slab(x,dz,.68,d,deck+4.43,deck+4.85,0x857859)
    m.slab(x,dz,.63,d,deck+4.3,deck+4.41,0xffdfa3,LIGHT)
    if(m.level>=0)for(let i=0;i<=rows;i++){
      m.slab(x,a+d*i/rows,.43,.46,deck+4.68,h-.16,0xacb5b3)
    }
  }
}

function arrivalWall(m,side,w){
  const old=m.site.id==='old'
  const z=side*(m.site.span+.59)
  const brass=old?0x906644:0x5a6b71
  const led=old?0xffbb76:0xe8e3d5
  const name=old?'old':'north'
  const extent=w-14
  for(const sign of signs){
    const x=sign*25.5
    const u=sign*(13+extent)*.5
    m.facing(u,z,extent-13,.13,8.95,side,old?0x9f8770:0x9d978e,STONE)
    m.slab(u,z+side*.079,extent-13,.18,.15,.87,brass)
    m.slab(u,z+side*.105,extent-13,.23,8.4,9.26,brass,GRILLE)
    m.slab(u,z+side*.255,extent-13,.12,8.2,8.42,led,LIGHT)
    m.slab(x,z+side*.18,17.63,.41,2.47,7.51,old?0x42372f:0x2c404b,BOARD)
    m.type(name,x,z+.43*side,old?6.67:8.94,5.63,2.81,side,led)
    m.type(old?'oldName':'newName',x,z+.43*side,13.47,3.36,.836,side)
    if(!m.detail)continue
    for(let i=0;i<7;i++){
      const t=sign*(38.52+i*2.44)
      m.slab(t,z+side*.21,.157,.39,.97,8.2,brass)
      m.facing(t,z+side*.416,.12,1,8.1,side,led,AMBER)
    }
    const d=17.45
    for(const j of [-1,1]){
      m.slab(x+j*d*.51,z+side*.25,.25,.5,2.44,7.54,brass)
      m.slab(x,z+side*.25,d,.5,4.99+j*2.53,5.11+j*2.53,brass)
    }
    m.slab(sign*11.58,z+side*.29,.42,.57,.19,9.31,brass)
    m.slab(sign*11.58,z+.64*side,.17,.13,.97,8.71,led,LIGHT)
  }
}

function direction(m,side,w,z,h){
  for(const sign of signs){
    const x=sign*(w-24)
    m.slab(x,z,14.77,.35,3.97,5.08,blue,BOARD)
    for(const dir of signs){
      m.type('automatic',x,z+.19*dir,6.79,4.54,.89,dir)
      const u=x+sign*5.58
      m.type(sign===dir?'right':'left',u,z+.19*dir,.98,4.54,.89,dir)
      m.slab(x+dir*6.31,z,.083,.083,5,h,iron)
    }
    const n=m.site.id==='old'?3:4
    const length=(w-32)/n
    for(let i=0;i<n;i++){
      const a=sign*(21+length*(i+.5))
      m.flat(a,z+side*4.1,length-.12,.32,.152,0xc59949,GUIDE)
    }
    m.flat(sign*12,z+side*5,.28,19,.154,0xd0a753,GUIDE)
  }
}

function lanternRow(m,x,a,b,y,height){
  const old=m.site.id==='old'
  const lamp=old?0xf9bf76:0xffecc4
  const color=old?0x926138:0x9b9f98
  const n=Math.max(2,Math.round(Math.abs(b-a)/18))
  for(let i=0;i<n;i++){
    const z=a+(b-a)*(i+.5)/n
    m.slab(x,z,.094,.094,y+1.32,height,color)
    if(old){
      palaceLamp(m,x,z,y)
      continue
    }
    m.slab(x,z,.86,.86,y+.12,y+1.39,lamp,LIGHT)
    m.slab(x,z,1.03,1.03,y, y+.14,color)
    m.slab(x,z,1.14,1.14,y+1.39,y+1.55,color)
    if(!m.close)continue
    for(const sign of signs)m.slab(x+sign*.408,z,.055,.95,y+.11,y+1.4,color)
  }
}

export function hallLanterns(m,{x,z,side}){
  m.slab(x,z,.99,.99,deck,deck+.68,0x7f898c,PANEL)
  m.post(x,z,deck+.68,deck+3.49,.132,iron)
  m.post(x,z,deck+3.49,deck+4.35,.264,0xffdfae,LIGHT)
  m.slab(x,z,.72,.72,deck+4.35,deck+4.42,0x768082)
  const u=x+side*2.73
  m.slab(u,z,6.44,.31,deck+2.31,deck+3.29,blue,BOARD)
  for(const dir of signs){
    const v=z+dir*.178
    m.type('gate',u,v,2.28,deck+2.87,.593,dir)
    m.type('gateEn',u,v,1.86,deck+2.49,.246,dir)
    m.type(side===dir?'right':'left',u+side*2.16,v,.95,deck+2.76,.76,dir,0xffcf75)
  }
}


export function foyer(m,{z,w,d,side}){
  const s=m.site,h=foyerTop(s,side)
  const back=side*s.span,z0=z+side*d*.5
  for(const sign of signs){
    const x=sign*(s.half+w)*.5
    if(w>s.half)m.slab(x,back,w-s.half,.74,deck,h,0xbaafa0,STONE)
    m.facing(sign*w,z,d,18.81,h,sign*2,0x99b5bd,GLASS)
    if(s.id==='old'&&side>0){
      m.slab(sign*72,z,.4,d,18.77,h+.82,0xbdb29e,STONE)
    }
  }
  if(m.level<0)return
  m.slab(0,back,10,.39,.1,deck-.48,concrete,STONE)
  arrivalWall(m,side,w)
  if(m.detail){
    direction(m,side,w,z0-side*21,h)
    for(const sign of signs)lanternRow(m,sign*13.12,back,z0,h-5.7,h)
  }
  for(let i=0;i<5;i++){
    const zz=back+side*(i+.5)*d/5
    m.slab(0,zz,w*2,.59,h-.77,h-.03,0xc4b49d,PANEL)
    m.slab(0,zz,w*2,.34,h-.81,h-.77,0xffdda2,LIGHT)
    if(m.close){
      for(let j=-5;j<=5;j++){
        const x=w*j/6
        m.slab(x,zz,1.62,3.24,h-1.23,h-.81,bronze,GRILLE)
        m.flat(x,zz,1.39,3.01,h-1.27,0xfff3d9,LIGHT)
      }
    }
  }
  m.slab(0,back+side*6,20,.45,13.15,15.02,blue,BOARD)
  for(const sign of signs){
    const next=side>0?'south':'northPlaza'
    m.type(side===sign?'lounge':next,0,back+side*6+.24*sign,14.57,14.07,1.41,sign)
    if(side!==sign)m.type('ahead',sign*8.52,back+side*6+.24*sign,1.07,14.07,1.32,sign,0xffcf75)
    m.slab(sign*8.89,back+side*6,.082,.082,15,h,iron)
    if(m.detail){
      const x=sign*11
      m.slab(x,z0-side*10,17.86,.59,3.22,4.27,blue,BOARD)
      const front=z0-side*9.66
      if(s.id==='old')m.type(sign===side?'motto':'transfer',x,front,sign===side?12.76:9.7,3.75,.89,side)
      else{
        m.type('security',sign*9.84,front,6.12,3.75,.592,side)
        m.type('ahead',sign*6.26,front,.58,3.75,.64,side,0xffcf75)
        m.type('motto',sign*16.54,front,5.93,3.75,.414,side)
        m.facing(sign*13.1,front,.047,3.38,4.11,side,0xbbd1d8)
      }
      m.type('exit',x,z0-side*10.34,7.4,3.75,.89,-side,0x91ebc0)
      for(const u of [-6.1,6.1])m.slab(x+u,z0-side*10,.087,.087,4.27,h,iron)
    }
  }
  const stop=s.id==='old'?h:5.61
  const bar=s.id==='old'?5.33:3.52
  for(const sign of signs)m.slab(sign*9.44,z0-side*1.64,.091,.12,bar+1.48,stop,iron)
  m.slab(0,z0-side*1.64,23,.33,bar,bar+1.51,blue,BOARD)
  m.type(side>0?'south':'northPlaza',0,z0-side*1.82,15.2,bar+.78,1.19,-side)
  m.type('lounge',0,z0-side*1.46,13.85,bar+.78,1.19,side)
}

export function stairs(m,{run}){
  const {base,top,length,w,rise,at,split}=run
  const stepped=m.close||m.detail&&w===10
  const n=stepped?ceil((top-base)/.162):1
  const p=(x,v,h)=>{const [u,z]=at(x,v);return [u,h,z]}
  const edge=w*.5
  function flight(l,r,lift){
    for(let j=0;j<n;j++){
      const a=length*j/n,b=length*(j+1)/n
      const lo=base+a*rise,hi=base+b*rise,y=stepped?hi:lo
      m.face(p(a,r,y),p(b,r,hi),p(b,l,hi),p(a,l,y),lift?ESCALATOR:FLOOR,lift?iron:0xc1baad)
      if(!stepped)continue
      m.face(p(a,l,lo),p(a,r,lo),p(a,r,hi),p(a,l,hi),lift?ESCALATOR:RISER,lift?0x4b5354:0xc5bfb2)
      if(m.close)m.face(p(a,r,hi+.009),p(a+.04,r,hi+.009),
        p(a+.04,l,hi+.009),p(a,l,hi+.009),PANEL,lift?0xc7a559:0xddd6c6)
    }
  }
  function rail(v,lift){
    m.face(p(0,v,base-.48),p(length,v,top-.48),p(length,v,top+.42),p(0,v,base+.42),PANEL,0x9ca19f)
    m.beam(p(0,v,base+1.02),p(length,v,top+1.02),lift?.17:.12,0x343a3f)
    if(lift){
      m.face(p(0,v,base+.39),p(length,v,top+.39),p(length,v,top+1.01),p(0,v,base+1.01),PANEL,0x8c9da4)
      m.beam(p(0,v,base+.92),p(length,v,top+.92),.061,0xffeabc,LIGHT)
      if(m.close)for(const end of [0,length]){
        const y=base+rise*end
        const [x,,z]=p(end,v,y)
        m.post(x,z,y+.29,y+.96,.104,iron)
        m.post(x,z,y+.81,y+.895,.116,0x67d5aa,LIGHT)
      }
    }
    m.beam(p(0,v,base+.37),p(length,v,top+.37),.072,0xffd599,LIGHT)
    if(m.detail&&!lift){
      m.beam(p(0,v,base+.73),p(length,v,top+.73),.045,iron)
      const posts=m.close?10:4
      for(let j=0;j<=posts;j++){
        const x=j*length/posts,y=base+x*rise
        m.beam(p(x,v,y+.15),p(x,v,y+1),.052,iron)
      }
    }
  }
  m.face(p(0,-edge,base-.48),p(length,-edge,top-.48),p(length,edge,top-.48),
    p(0,edge,base-.48),PANEL,0x9d9e9b)
  flight(-edge,split??edge,w<3)
  if(split!=null){
    flight(split,edge,true)
    rail(split,true)
  }
  rail(-edge,w<3)
  rail(edge,w<3||split!=null)
}

export function board(m,{x,z,y}){
  m.slab(x,z,15,.83,y,y+4.73,0x12202a,BOARD)
  m.slab(x,z,15,.95,y+3.64,y+4.76,blue,BOARD)
  for(const u of [-6.6,6.6])m.slab(x+u,z,.143,.143,y+4.7,vault(m.site,x+u,z)-.91,iron)
  const {departures}=boards(m.site)
  const express=m.site.id==='north'
  const active=m.site.activePlatform
  for(const side of signs){
    const f=z+.43*side
    m.type('route',x,f+.068*side,9.36,y+4.2,.925,side)
    for(const [i,[city,n]] of departures.entries()){
      const v=y+3.08-i*.798
      m.type(city,x-side*4.9,f,textWidth(city,.697),v,.697,side,0xffcb70)
      m.type('gate',x-side*1.31,f,textWidth('gate',.66),v,.66,side,0xf3ba60)
      if(express){
        for(const dir of signs){
          const u=x+side*(1.41+dir*.693),w=n<10?.295:.581
          m.type(n,u-side*.179,f,w,v,.59,side,0xffcf82)
          m.type(dir<0?'A':'B',u+side*w*.5,f,.314,v,.59,side,0xffcf82)
        }
      }else m.type(n,x+side*1.04,f,.422,v,.59,side,0xffcf82)
      const state=n===active?'check':'prepare'
      m.type(state,x+side*4.51,f,textWidth(state,.66),v,.66,side,n===active?0x52eeaa:0xebc380)
    }
  }
}

// One continuous folded shell per bank of seats. The local u coordinate
// counts individual seats so the fabric repeats between armrests.
export function seats(m,{x,z,n,y}){
  if(!m.detail)return
  for(let j=-2;j<=2;j++){
    const u=x+j*5.1,w=n*.82
    const left=u-w*.5,right=u+w*.5
    for(const side of signs){
      const point=(x,d,h)=>[x,y+h,z+side*d]
      const panel=(a,b,c,d,rgb)=>{
        m.face(point(left,a,b),point(right,a,b),point(right,c,d),point(left,c,d),SEAT,rgb,n)
      }
      panel(.64,.47,.13,.43,0x507493)
      panel(.13,.42,.037,1.03,0x214461)
      if(m.close){
        panel(.64,.39,.64,.47,0x334962)
        panel(.64,.39,0,.38,iron)
        for(const offset of [-.27,.27]){
          const t=u+offset*w
          m.face(point(t,.5,0),point(t+.12,.5,0),point(t+.12,.12,.39),point(t,.12,.39),PANEL,iron)
          m.face(point(t,.5,0),point(t,.22,0),point(t,.06,.4),point(t,.12,.4),PANEL,iron)
        }
      }
    }
    if(!m.close){
      m.facing(u,z,w*.62,y,y+.46,1,iron)
      continue
    }
    m.flat(u,z,w,.074,y+1.03,iron)
    for(let i=0;i<=n;i++){
      const a=left+i*.82
      m.flat(a,z,.063,1.14,y+.656,0xadb0af)
      for(const side of signs){
        const v=z+side*.556
        m.face([a,y+.43,v],[a,y+.43,z],[a,y+.65,z],[a,y+.65,v],PANEL,0x848c8c)
      }
    }
  }
}

export function pillar(m,{x,z}){
  m.post(x,z,platform,deck,.68,0xc1c5c3,PANEL)
  if(m.site.id==='old')capital(m,x,z,vault(m.site,x)-2.52)
  else treeColumn(m,x,z)
}

export function stall(m,{x,z,sign,i}){
  m.slab(x,z,5.45,9.54,deck,deck+3.16,0x9d8d72,GLASS)
  m.slab(x,z,5.7,9.78,deck+3.12,deck+4.21,0x544137,BOARD)
  m.slab(x,z,5.75,9.83,deck+3.07,deck+3.14,0xffdc93,LIGHT)
  m.type(i%8===2?'shop':'tea',x-2.87*sign,z,4,deck+3.7,.83,-sign*2)
}

export function service(m,{x,z,sign}){
  m.slab(x,z,.38,22,1.13,4.93,0x6f8387,GLASS)
  m.slab(x,z,.57,22,4.77,6.29,blue,BOARD)
  m.type('automatic',x-sign*.32,z,11,5.55,1.31,-sign*2)
  if(!m.detail)return
  for(let j=-3;j<=3;j++){
    const v=z+2.75*j
    m.slab(x-sign*.64,v,1.12,1.34,street,2.37,0x6c7980,PANEL)
    m.facing(x-sign*1.21,v,.94,1.3,1.98,-sign*2,0x69adc4,LIGHT)
    m.facing(x-sign*1.21,v,.71,.72,.87,-sign*2,0x293032)
  }
}

export function check(m,{x,z,side}){
  m.slab(x,z,.52,2.3,street,1.16,0xa4a9a8,PANEL)
  if(!m.close)return
  m.slab(x,z,.54,2.21,1.16,1.31,iron)
  m.slab(x,z+side*.87,.41,.23,1.31,1.57,0x31444b)
  m.slab(x,z+side*.89,.34,.22,1.56,1.58,0x7eeeb8,LIGHT)
  m.slab(x,z+side*1.16,.39,.047,1.01,1.1,0x4efe98,LIGHT)
  m.slab(x,z-side*.72,.248,.166,1.2,1.98,0x262e33)
  m.facing(x,z-side*.63,.193,1.54,1.87,side,0x395368,BOARD)
  m.facing(x,z-side*.62,.142,1.61,1.64,side,0x7edbc4,LIGHT)
  m.facing(x,z-side*.62,.063,1.89,1.95,side,0x718184)
  m.flat(x,z+side*.87,.262,.169,1.585,0x273a43)
}

export function baggage(m,{x,z}){
  const steel=0x9c9d96,body=0xc6c3b5,screen=0x243b47
  m.slab(x,z,1.32,1.8,street,2.08,body,PANEL)
  m.slab(x,z,1.1,3.14,street,.67,steel)
  m.slab(x,z,1.18,3.14,.64,.72,0x3d423d)
  for(const sign of signs){
    m.slab(x,z+sign*.91,1.09,.082,.72,1.79,screen,GRILLE)
    m.slab(x,z+sign*.926,.91,.108,1.88,1.964,0x317d82)
    m.slab(x+sign*.576,z,.074,3.16,.717,.826,steel)
    if(m.close)for(let j=0;j<7;j++){
      const v=z+sign*(.976+j*.092)
      m.slab(x,v,1.05,.064,.713,.751,steel)
    }
  }
}

export function arch(m,{x,z,side}){
  m.slab(x,z,2.45,.62,2.46,2.71,0xc1c5bc,PANEL)
  m.slab(x,z+.31*side,1.92,.079,2.5,2.66,0x1e423f,BOARD)
  m.slab(x,z+.36*side,1.33,.039,2.55,2.61,0x49e89a,LIGHT)
  for(const sign of signs){
    m.slab(x+sign*1.07,z,.16,.56,street,2.51,0x959c99,PANEL)
    if(m.detail)m.slab(x+sign*1.07,z+.29*side,.074,.043,1.36,2.28,0x34898c)
  }
}
