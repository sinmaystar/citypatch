import {signs} from './plan.js'
import {hipRise,tilt} from './frontage.js'
import {STONE,GLASS,TILE,SOFFIT,PANEL,GRILLE,LIGHT,AMBER,CLOCK,BOARD,WOOD,ROOF} from './finishes.js'

const {abs,round}=Math
const bronze=0x875132,cream=0xe5cfaa,band=0xdca570
const jade=0x325451,roof=0x385656,red=0xe61c11,iron=0x3d4549

export function doors(m,{x,z,w,side,fixed}){
  m.facing(x,z,w,3.53,6.22,side,0x758b96,GLASS)
  for(const sign of signs){
    const u=x+sign*w*(1-fixed)*.5
    m.facing(u,z,w*fixed,.1,3.65,side,0x72818c,GLASS)
    if(m.detail){
      m.slab(u,z,w*fixed,.09,1.07,1.21,0x754230)
      m.slab(u,z,w*fixed,.09,.09,.34,0x778181)
      m.slab(x+sign*w*(.5-fixed),z,.105,.24,.09,3.7,0x9fa6a7)
      m.slab(x+sign*w*.48,z,.115,.25,.08,5.86,0xaeb1ae)
    }
  }
  m.slab(x,z,w,.35,3.35,3.61,0x9da39d)
  m.slab(x,z+side*.11,w*.58,.53,3.28,3.34,0xffedd0,LIGHT)
}

function signframe(m,n,gap,z,y,h,side,brush){
  for(let j=0;j<n;j++){
    const x=side*(j-(n-1)/2)*gap
    if(m.detail){
      for(const sign of signs){
        const u=x+sign*h*.253
        m.slab(u,z-side*.3,.093,.084,y-.4,y+h*.82,iron)
        m.beam([u,y+.26,z-side*1.87],[u,y+h*.76,z-side*.33],.089,iron)
        m.beam([u,y+.15,z-side*.36],[u-sign*.39*h,y+h*.79,z-side*.36],.074,iron)
      }
    }
    const name=brush?['xiBrush','anBrush'][j]:['xi','an','bei','zhan'][j]
    if(brush)m.type(name,x+.047,z-side*.046,h*1.05,y+h*.5,h*1.06,side,0xf7e4c5)
    m.type(name,x,z,h,y+h*.5,h,side,red)
  }
}

// Two eave profiles meet along each hip. Lift the corners over the
// last bay and keep the gutter, soffit, ridge and upturned ends in step.
export function hipped(m,{x,z,w,d,y,h}){
  const r=w*.5
  const lift=u=>h*tilt(u/r)
  const pitch=t=>h*hipRise(t)
  const n=m.close?16:8,steps=m.close?4:2
  const point=(u,t,side)=>[x+u*(r-t*d*.35),y+pitch(t)+lift(u*r)*(1-t),z+side*d*.5*(1-t)]
  for(const side of signs){
    for(let i=0;i<n;i++){
      const a=i*2/n-1,b=(i+1)*2/n-1
      for(let j=0;j<steps;j++){
        const va=j/steps,vb=(j+1)/steps
        const p=point(a,va,side),q=point(b,va,side)
        m.face(p,q,point(b,vb,side),point(a,vb,side),TILE,roof,1,1,side<0)
      }
      const a0=point(a,0,side),a1=point(b,0,side)
      m.beam(a0,a1,.28,jade,TILE,.32)
      if(m.detail){
        m.beam([a0[0],a0[1]-.19,a0[2]],[a1[0],a1[1]-.19,a1[2]],.15,0xffc275,AMBER,.068)
      }
    }
    const edge=x+side*r
    for(const dir of signs){
      const p=point(side,0,dir),q=point(side,1,dir)
      m.face([edge,y,z],p,q,null,TILE,roof)
      m.beam(p,q,.27,jade)
      m.beam(p,[edge+side*.59,y+lift(r)+.24,p[2]+dir*.24],.31,jade)
    }
    const u=x+side*(r-d*.35)
    m.beam([u-side*1.49,y+h,z],[u+side*.1,y+h+.43,z],.45,jade)
    m.beam([u+side*.1,y+h+.43,z],[u-side*.26,y+h+.96,z],.38,jade)
  }
  m.beam(point(-1,1,1),point(1,1,1),.48,jade)
  m.slab(x,z,w-.16,d-.09,y-.32,y-.06,bronze,SOFFIT)
}

function bracket(m,x,z,y,side){
  m.slab(x,z,.76,.9,y-.95,y-.43,0xa45b32,WOOD)
  for(let i=0;i<3;i++){
    const h=y-.84+i*.26
    m.slab(x,z+side*i*.19,1.15+i*.84,.57+i*.11,h,h+.19,i%2?bronze:band,WOOD)
    for(const s of signs){
      const u=x+s*(.32+i*.34)
      m.slab(u,z+side*i*.19,.33,.99+i*.24,h+.14,h+.32,0xb7804e)
    }
  }
}

export function historic(m){
  const z=154
  m.slab(0,115,142,26,19.72,23.4,0xb8aa91,SOFFIT)
  m.slab(0,141,142,26,19.72,20.34,cream,SOFFIT)
  m.slab(0,148,22.8,12,21,24.2,0x263c3b,TILE)
  signframe(m,2,9.1,155.8,23.31,6.83,1,true)
  const bay=6.57
  for(let i=-9;i<=9;i++){
    const x=i*bay
    m.facing(x,z-.12,bay,5.18,19.43,1,0x778787,GLASS)
    m.slab(x,z+.15,bay,.64,18.8,19.83,cream,STONE)
    if(m.detail){
      for(const offset of [-1.61,1.61])m.slab(x+offset,z,.145,.31,5.34,18.8,0xa6a8a3)
      for(const y of [8.22,11.05,13.88,16.71,18.75])m.slab(x,z+.09,bay,.23,y,y+.132,0x9b9d9c)
      m.slab(x,z+.08,bay,.64,19.86,20.1,0xffd29a,AMBER)
    }
  }
  for(let j=-10;j<10;j++){
    const x=(j+.5)*bay
    m.slab(x,z,.83,.94,5.86,19.49,0xcdb795,STONE)
    if(m.close)bracket(m,x,z+.73,20.13,1)
  }
  for(const sign of signs){
    m.slab(sign*66.7,z,8.6,1,5.43,19.75,0xd4bf9d,STONE)
    m.slab(sign*59,z,24,1,0,5.43,0xcab492,STONE)
    for(const x of [5.1,12,17,28,40])m.slab(sign*x,z,.94,1.23,.05,6.02,0xc2ac8d,STONE)
    for(const x of [6.6,15.5]){
      const u=x*sign
      m.slab(u,164,1.12,1.12,0,6.83,0xd2b791,STONE)
      m.slab(u,164,1.32,1.32,.06,.87,0x8d7762,STONE)
      if(m.close)bracket(m,u,164.4,6.65,1)
    }
    const x=sign*44
    m.slab(x,158,54,8,5.22,5.75,0xc2a784,SOFFIT)
    for(let i=0;i<7;i++){
      const u=sign*(21+7.5*i)
      m.slab(u,161,.72,.72,0,5.31,0xc3aa84,STONE)
      if(m.close)bracket(m,u,161.1,5.48,1)
    }
    m.slab(sign*31,162.13,25,.44,4.06,5.54,0x1b2326,BOARD)
    m.type(sign<0?'journey':'motto',sign*31,162.37,sign<0?9.9:18.4,4.8,1.13,1,0xffbe59)
    m.type(sign<0?'tickets':'arrivals',sign*59,154.56,8.5,3.37,1.64,1,0xb52719)
    if(m.detail){
      for(const x of [5.42,18.45,47.21,65.22]){
        m.slab(x*sign,154.78,.68,.37,2.55,4.4,0x543c2c)
        m.slab(x*sign,154.98,.46,.11,2.76,4.22,0xffcd84,LIGHT)
      }
    }
  }
  m.slab(0,154,37,1.22,5.82,6.31,cream,STONE)
  m.slab(0,160,36,12,6.72,7.1,0xb7855d,SOFFIT)
  m.slab(0,165.5,30,.64,4.55,6.63,0x202327,BOARD)
  m.type('entry',0,165.86,7.63,5.79,1.64,1,0xff6034)
  m.type('entryEn',0,165.86,3.42,4.93,.46)
  for(const x of [-9.7,9.7])m.type(x<0?'welcome':'direction',x,165.86,6.22,5.58,.84,1,0xfcb962)
  m.slab(0,154.37,4.7,.43,14.05,18.76,0x90806a)
  m.facing(0,154.6,4.48,14.16,18.64,1,0xe6e3d7,CLOCK)
  if(m.detail){
    for(const x of [-2.86,2.86])for(let i=0;i<9;i++){
      const y=9.37+i*.99
      for(const side of signs){
        m.beam([x,y,154.53],[x+.27*side,y+.47,154.53],.055,cream)
        m.beam([x+.27*side,y+.47,154.53],[x,y+.94,154.53],.055,cream)
      }
    }
  }
}

function roofPlant(m,side,h){
  for(const sign of signs){
    const x=sign*66,z=side*224
    m.slab(x,z,5.6,34,h,h+.22,0x7d8584)
    m.slab(sign*53,z,2.9,34,h,h+.29,0x828886)
    for(let i=-2;i<=2;i++){
      const v=z+6.5*i
      m.slab(x,v,4.85,5.57,h+.21,h+.79,0x969b99,GRILLE)
      m.flat(x,v,4.37,5.04,h+.81,0x596062,GRILLE)
      m.flat(sign*53,v,2.46,5.9,h+.31,0xadbdbe,GLASS)
      if(m.detail)for(const dir of signs){
        m.slab(x+dir*1.21,v,.29,5.21,h+.77,h+.83,0xc1c4be)
        m.slab(sign*53+dir*1.27,v,.14,6.69,h+.29,h+.45,0xaeb0a7)
      }
    }
    m.slab(sign*83.75,z,.36,52,h,h+.32,0xb7b9b2)
  }
}

export function terminal(m,{side,w,h,z,bay}){
  const old=m.site.id==='old'
  const facade=old?0xc1aa8d:0xc4ae96
  const lip=z+side*6.5
  const top=h-1
  const length=w*2
  const middle=(z+side*m.site.span)*.5,d=abs(z)-m.site.span
  m.slab(0,middle,length,d,top,h,0xb6b8b4,PANEL)
  if(!old){
    m.flat(0,middle,length-.28,d,h+.026,0xb5b9b9,ROOF)
    if(m.level>=0)roofPlant(m,side,h)
  }
  m.slab(0,lip-side*3.44,length,6.88,15.8,top+.32,facade,STONE)
  if(old){
    m.slab(0,lip+side*.35,length+3,6.2,20.13,21.81,0x65462e,GRILLE)
    m.slab(0,lip+side*.74,length+4.2,5.62,19.93,20.15,0xe4a04b,AMBER)
    m.slab(0,lip,length,1.71,15.72,16.55,0x774933,WOOD)
  }else{
    m.slab(0,lip+side*1.64,length+9,5.68,top+.26,h+.39,0xe8e6da,SOFFIT)
    m.beam([-w-4.7,h+.37,lip+4.54*side],[w+4.7,h+.37,lip+4.54*side],.44,0x9ea9ad)
    m.slab(0,lip+2.3*side,length+8,.53,h-.04,h+.092,0xfff3d6,AMBER)
    m.slab(0,lip+side*.04,length,.32,h-3.61,h-3.29,0x8f7b62)
  }
  for(const sign of signs){
    const width=w-4.5*bay
    m.slab(sign*(w-width*.5),z,width,1.11,0,15.81,facade,STONE)
    const x=sign*(w-width*.5)
    m.facing(x,z+.57*side,width-5,5.1,14.51,side,0xb1ae9f,GLASS)
    m.slab(x,z+side*.81,width-1,1.55,4.53,5.02,0x917e65)
    m.type(sign===side?'tickets':'help',x,z+side*.62,11.15,3.34,1.94,side,0x832d28)
    if(m.detail)for(let i=1;i<(width-4)/6;i++){
      m.slab(sign*(bay*5+i*6),z+side*.63,.57,.6,5,14.66,facade,STONE)
    }
  }
  for(let i=-5;i<5;i++){
    const x=bay*(i+.5)
    m.slab(x,z,1.67,1.16,0,15.83,facade,STONE)
    m.slab(x,lip-side*1.44,old?1.8:2.14,3,0,16.06,old?0x9b7358:facade,STONE)
    m.slab(x,lip-side*1.41,2.25,3.1,.09,.93,0x8f8172,STONE)
    m.slab(x,lip-side*1.17,2.49,3.72,14,16.17,0xb09c81,STONE)
    if(m.detail){
      m.slab(x,lip+side*.13,.26,.34,1.2,11.82,0x95826c)
      m.slab(x,lip+side*.36,.22,.21,3.42,7.2,0xffda94,LIGHT)
      m.slab(x,lip+side*.33,.63,.66,12.42,13.31,0x907c61)
      m.slab(x,lip+side*.58,.66,.34,12.67,13.05,0xffcc8a,AMBER)
      if(old)bracket(m,x,lip,15.9,side)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=bay*i
    m.facing(x,z,bay-1.5,6.18,15.93,side,0xa8b0ad,GLASS)
    const entrance=i%2===0
    m.slab(x,z+side*.35,bay-1.49,.67,4.39,6.37,entrance?0x144b70:0x19625c,BOARD)
    const entry=i===0?(side>0?'entrySouth':'entryNorth'):'entry'
    m.type(entrance?entry:'arrivals',x,z+side*.7,i===0?5.16:3.44,5.67,1.19,side)
    m.type(entrance?'entryEn':'arrivalsEn',x,z+side*.7,2.62,4.82,.54,side)
  }
  const columns=old?0:round(length/2.22)
  for(let j=0;j<columns;j++){
    const u=((j+.5)/columns-.5)*length
    m.facing(u,lip+side*.04,.216,h-2.93,h-1.39,side,0x655b50,GRILLE)
    if(m.detail){
      m.beam([u,h+.28,lip+side*.57],[u,h+.28,lip+side*4.56],.118,0x81929b,PANEL,.32)
    }
  }
  m.type(old?'oldName':'newName',43*side,lip+side*.21,29,h-4.64,1.39,side,0xffc484)
  signframe(m,old?2:4,11.6,lip+side*3,h+.28,7.94,side,old)
  if(old){
    for(const sign of signs){
      m.slab(sign*91,-166,30,8,0,17.4,0x997965,STONE)
      for(const x of [53,62,71]){
        m.slab(sign*x,-167.1,1.36,2.6,0,16,0x9a7858,STONE)
        m.slab(sign*x,-167.1,1.78,2.78,0,1.1,0x6d5242,STONE)
        if(m.close)bracket(m,sign*x,-168.7,15.87,-1)
      }
      if(m.detail)for(let i=-5;i<=5;i++){
        m.slab(sign*91+i*2.17,-170.16,.267,.29,3.97,14.41,0xb78954)
        m.facing(sign*91+i*2.17,-170.33,.065,4.05,14.28,-1,0xfec885,LIGHT)
      }
      m.facing(sign*91,-170.03,25,4,14.35,-1,0x45362b,GRILLE)
    }
  }
}
