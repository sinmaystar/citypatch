import {signs} from './plan.js'
import {hipRise,tilt,postLine} from './frontage.js'
import {STONE,GLASS,TILE,SOFFIT,PANEL,GRILLE,LIGHT,AMBER,FACADE_CLOCK,BOARD,WOOD,ROOF,SMOKED} from './finishes.js'

const {abs,round}=Math
const bronze=0x875132,cream=0xe5cfaa
const red=0xd41c20,iron=0x3d4549

function southGate(m,x,z,span,entry){
  m.slab(x,z,span,.33,3.36,4.32,0x14283c,BOARD)
  m.type(entry?'entry':'arrivals',x+.24,z+.2,1.78,3.99,.54)
  m.type(entry?'entryEn':'arrivalsEn',x+.24,z+.2,1.13,3.62,.265)
  m.type('ahead',x-1.06,z+.2,.49,3.84,.64)
  if(entry){
    m.facing(x,z,span,4.31,5.12,1,0x697778,SMOKED)
    m.type('south',x,z-.2,2.96,3.84,.57,-1)
  }
  if(!m.detail)return
  for(const sign of signs){
    m.slab(x+sign*span*.38,z,.091,.12,4.3,5.33,iron)
    m.slab(x+sign*1.69,z+.18,.028,.031,3.52,4.17,0x9dadae)
  }
}

export function doors(m,{x,z,w,side,fixed}){
  m.facing(x,z,w,3.53,6.22,side,0x758b96,GLASS)
  for(const sign of signs){
    const u=x+sign*w*(1-fixed)*.5
    m.facing(u,z,w*fixed,.1,3.65,side,0x72818c,GLASS)
    if(m.detail){
      m.slab(u,z,w*fixed,.09,1.12,1.19,0x8c4337)
      m.slab(u,z,w*fixed,.09,.09,.34,0x778181)
      m.slab(x+sign*w*(.5-fixed),z,.105,.24,.09,3.7,0x9fa6a7)
      m.slab(x+sign*w*.48,z,.115,.25,.08,5.86,0xaeb1ae)
      if(m.close){
        const handle=x+sign*(w*(.5-fixed)+.16)
        m.post(handle,z+side*.16,.93,1.61,.026,0xc9caca)
        for(const h of [1,1.48])m.slab(handle,z+side*.092,.054,.14,h,h+.042,0xa0a6a7)
      }
    }
  }
  m.slab(x,z,w,.35,3.35,3.61,0x9da39d)
  m.slab(x,z+side*.11,w*.58,.53,3.28,3.34,0xffedd0,LIGHT)
  if(m.site.id==='old'&&side===1&&abs(x)>18)southGate(m,x,z+.26,w-.16,false)
}

function signframe(m,letters,gap,z,y,h,side,base){
  const n=letters.length
  for(let j=0;j<n;j++){
    const x=side*(j-(n-1)/2)*gap
    if(m.detail){
      for(const sign of signs){
        const u=x+sign*h*.253
        m.slab(u,z-side*.3,.093,.084,base,y+h*.82,iron)
        m.beam([u,base,z-side*1.87],[u,y+h*.76,z-side*.33],.089,iron)
        m.beam([u,y+.15,z-side*.36],[u-sign*.39*h,y+h*.79,z-side*.36],.074,iron)
      }
    }
    const name=letters[j],brush=name.endsWith('Brush')
    if(brush)m.type(name,x+.047,z-side*.046,h*1.05,y+h*.5,h*1.06,side,0xf7e4c5)
    m.type(name,x,z,brush?h:h*1.12,y+h*.5,h,side,red)
  }
}

// Two eave profiles meet along each hip. Lift the corners over the
// last bay and keep the gutter, soffit, ridge and upturned ends in step.
export function hipped(m,{x,z,w,d,y,h,hip}){
  const r=w*.5
  const historic=z>0
  const jade=historic?0x375646:0x325451,roof=historic?0x506944:0x385656
  const lift=u=>h*tilt(u/r)
  const pitch=t=>h*hipRise(t)
  const n=m.close?16:8,steps=m.close?4:2
  const point=(u,t,side)=>[x+u*(r-t*hip),y+pitch(t)+lift(u*r)*(1-t),z+side*d*.5*(1-t)]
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
    const u=x+side*(r-hip)
    if(hip>d*.125){
      m.beam([u-side*1.49,y+h,z],[u+side*.1,y+h+.43,z],.45,jade)
      m.beam([u+side*.1,y+h+.43,z],[u-side*.26,y+h+.96,z],.38,jade)
    }
  }
  m.beam(point(-1,1,1),point(1,1,1),.48,jade)
  m.slab(x,z,w-.16,d-.09,y-.32,y-.06,bronze,SOFFIT)
}

function fret(m,x){
  const alloy=0xa6a294
  for(const u of [-1.28,1.28])m.slab(x+u,154.16,.113,.18,6.04,17.6,alloy)
  if(!m.close)return
  // Pairs of opposing hooked returns share a vertical stile.
  const bar=(a,b,y,h)=>m.facing(x+(a+b)*.5,154.26,abs(b-a),y,h,1,alloy)
  bar(-.04,.04,6.04,17.6)
  for(const dir of signs)for(let row=0;row<5;row++){
    const y=6.1+row*2.28
    bar(0,dir*1.28,y,y+.077)
    for(const end of signs){
      const at=t=>dir*(.64+end*t)
      const h=y+(end>0?.27:1.39)
      bar(at(-.59),at(.31),h,h+.08)
      bar(at(.23),at(.31),h+.08,h+.67)
      bar(at(-.33),at(.31),h+.67,h+.75)
      bar(at(-.33),at(-.25),h+.33,h+.67)
      bar(at(-.25),at(.02),h+.33,h+.41)
    }
  }
}

function clockWindow(m){
  m.slab(0,154.25,4.57,.62,14.49,17.58,0x544634)
  m.slab(0,154.58,4.43,.093,14.56,17.51,0xa99c7e)
  m.facing(0,154.65,4.28,14.65,17.42,1,0xe9e9da,FACADE_CLOCK)
  for(const sign of signs){
    for(const x of [2.25,3.03])m.slab(sign*x,154.18,.138,.28,6.12,17.71,0x8e9088)
    if(m.detail)for(let i=0;i<8;i++){
      const y=8.72+i*1.11
      for(const dir of signs){
        const x=sign*2.64
        m.beam([x,y,154.24],[x+.3*dir,y+.52,154.24],.067,0xbebaa9)
        m.beam([x+.3*dir,y+.52,154.24],[x,y+1.04,154.24],.067,0xbebaa9)
      }
    }
  }
}

function corbel(m,x,z,y){
  m.slab(x,z,1.14,.81,y,y+.24,0xcba679,STONE)
  for(const sign of signs){
    m.slab(x+sign*.4,z+.16,.32,.93,y+.23,y+.54,cream,STONE)
    m.slab(x+sign*.72,z+.34,.76,.86,y+.52,y+.68,0xe4be87,STONE)
    m.slab(x+sign*.96,z+.52,.26,.87,y+.67,y+.86,cream,STONE)
  }
}

function frontWindows(m,w){
  m.slab(0,154,w,1.03,17.57,19.89,0xe4c894,STONE)
  m.slab(0,154.61,w,.87,17.84,18.06,cream)
  m.slab(0,155.24,w+1.04,1.89,19.29,19.81,0xd7b071,STONE)
  const bay=6.4,center=10.5
  for(let i=-9;i<=9;i++){
    const x=i===0?0:Math.sign(i)*(center*.5+(abs(i)-.5)*bay)
    const width=i===0?center:bay
    m.facing(x,153.94,width,6.13,17.59,1,0x59625d,SMOKED)
    if(m.detail){
      for(let j=0;j<5;j++){
        const y=6.25+2.27*j
        m.slab(x,154.02,width,.17,y,y+.079,0x747972)
      }
      if(i!==0)fret(m,x)
    }
  }
  for(const sign of signs){
    for(let j=0;j<=9;j++){
      const x=sign*(center*.5+j*bay)
      m.slab(x,154.08,.86,.98,5.47,17.87,0xdbc69e,STONE)
      if(!m.detail)continue
      corbel(m,x,155.21,18.52)
      if(j>0)for(const dir of signs){
        const u=x-sign*bay*.5
        m.beam([u+dir*1.03,18.12,154.67],[u,18.97,154.67],.13,0xc9a678)
      }
    }
    m.slab(sign*67.1,154,8.6,1,5.4,17.64,0xd4bf9d,STONE)
    m.slab(sign*(w/2-.24),128,.48,52,18.72,19.97,cream,STONE)
  }
  clockWindow(m)
}

export function historic(m,{w,columns}){
  m.slab(0,115,w,26,19.72,23.4,0xb8aa91,SOFFIT)
  m.slab(0,141,w,26,19.72,20.34,cream,SOFFIT)
  m.slab(0,148,22.8,12,21,23.52,0x263c3b,TILE)
  signframe(m,['xiBrush','anBrush'],9.1,155.8,23.31,6.83,1,22.23)
  m.post(0,155.29,21,33.18,.078,0xbfc1b8)
  frontWindows(m,w)
  m.slab(0,154,94,1.22,5.82,6.31,cream,STONE)
  m.slab(0,160,36,12,7.46,7.84,0xb19164,SOFFIT)
  m.slab(0,164,36,1.1,5.08,7.46,0xe1cda8,STONE)
  m.slab(0,164.64,36,.69,5.83,6.02,0xbc935b)
  m.slab(0,165.12,36,2.15,6.81,7.49,0xd5b178,STONE)
  southGate(m,0,164,2*columns[0],true)
  for(const sign of signs){
    southGate(m,sign*(columns[0]+columns[1])*.5,164,columns[1]-columns[0],true)
    m.slab(sign*59.2,154,24.4,1,0,5.43,0xcab492,STONE)
    for(const x of [5.1,12,17,28,40])m.slab(sign*x,154,.94,1.23,.05,6.02,0xd6c3a1,STONE)
    for(const x of columns){
      const u=x*sign
      m.slab(u,164,.97,.97,0,5.62,0xe2d6c0,STONE)
      m.slab(u,164,1.14,1.14,.06,.97,0x786f68,STONE)
      m.slab(u,164,1.08,1.08,.97,1.07,0xbeb4a6)
      if(m.detail)corbel(m,u,164.81,5.99)
    }
    const x=sign*44
    m.slab(x,158,54,8,5.22,5.75,0xc2a784,SOFFIT)
    for(let i=0;i<7;i++){
      const u=sign*(21+7.5*i)
      m.slab(u,161,.72,.72,0,5.31,0xc3aa84,STONE)
      if(m.close)corbel(m,u,161.1,4.45)
    }
    m.type(sign>0?'tickets':'help',sign*59,154.56,8.5,3.37,1.64,1,0x99261b)
    if(!m.detail)continue
    for(const u of [5.1,17,47.42,65.22]){
      m.slab(u*sign,154.69,.68,.53,2.55,4.4,0x543c2c)
      m.slab(u*sign,154.98,.46,.11,2.76,4.22,0xffcd84,LIGHT)
    }
    for(const u of [4,12])m.slab(u*sign,159,6.34,.19,7.37,7.48,0xffefd4,LIGHT)
  }
}

// 陕工网, 26 April 2021. Twenty assemblies span the north frontage.
// Each steps out ten metres, rises eight and flares to nine metres.
function dougong(m,x,z,h){
  const low=h-8,clay=0xb18c67,oak=0x80593d
  if(m.level<0){
    m.slab(x,z-4,4.81,7.06,low,low+5.69,clay,WOOD)
    m.slab(x,z-5,9,10,low+5.69,h,oak,WOOD)
    return
  }
  m.slab(x,z-4.53,2.33,3.5,low,low+.98,clay,WOOD)
  for(let i=0;i<4;i++){
    const half=1.8+.9*i,y=low+.87+i*1.59
    const front=z-7-i,v=(z+front)*.5
    m.slab(x,v,.97,z-front,y,y+.74,oak,WOOD)
    m.slab(x,z-4.45,2*half,1.15,y+.39,y+1.07,clay,WOOD)
    for(const sign of signs){
      const u=x+sign*(half-.46)
      m.slab(u,v,.88,z-front,y+.97,y+1.59,oak,WOOD)
      if(!m.detail)continue
      m.beam([x+sign*.62,y-.48,z-4.48],[u,y+.74,z-4.48],.49,0x8e6242,WOOD)
      m.facing(u,front-.025,.58,y+1.07,y+1.49,-1,0xd7b178)
      m.facing(u,front-.05,.39,y+1.18,y+1.38,-1,0x73543f)
      m.slab(u,front+.34,.55,.41,y+.91,y+.99,0xffd79a,AMBER)
    }
  }
  m.slab(x,z-5,9,10,h-.79,h,0xb59164,WOOD)
}

function danfeng(m,{w,z,h,bay}){
  const lip=z-10,granite=0xd1bea4,base=0x86776d
  m.slab(0,z-5,w*2,10,h-.83,h,0x695344,GRILLE)
  m.slab(0,lip,w*2+1.56,.48,h-.28,h-.11,0xffc983,AMBER)
  m.slab(0,z-4.58,w*2,1.83,h-8.42,h-7.62,0xbfaa8f,STONE)
  for(let i=-10;i<10;i++){
    const x=(i+.5)*bay,v=postLine(z,x)
    m.slab(x,z,1.67,1.16,0,h,granite,STONE)
    m.slab(x,v,1.85,1.83,.07,h-7.7,granite,STONE)
    m.slab(x,v,2.08,2.02,.09,1.21,base,STONE)
    m.slab(x,v,2.21,2.15,h-9.16,h-8.19,0xb49b7e,STONE)
    if(m.detail){
      m.slab(x,v-.94,.81,.16,1.26,h-9.27,0x937757)
      m.slab(x,v-1.07,.37,.14,2.55,h-10.31,0x584337)
      m.facing(x,v-1.16,.164,2.77,h-10.55,-1,0xffd896,AMBER)
      for(const sign of signs){
        m.slab(x+sign*.78,v-1.02,.085,.23,1.24,h-9.39,0xae9c7c)
        m.slab(x+sign*.69,v-1.06,.058,.13,2.37,4.82,0x7a6449)
      }
    }
    dougong(m,x,z,h)
  }
  for(const sign of signs){
    const x=sign*(w+bay*4.5)*.5,width=w-bay*4.5
    m.slab(x,z,width,1.12,0,6.18,granite,STONE)
    m.slab(x,z-.74,width,.61,4.89,5.22,0x8b7559)
    m.type(sign>0?'help':'tickets',sign*60,z-.61,7.64,3.54,1.52,-1,0x9e251d)
    m.slab(sign*105,z,10,1.05,6.18,h,granite,STONE)
    m.facing(sign*105,z-.57,6.72,6.41,14.68,-1,0x73573b,GRILLE)
    for(let i=0;i<3;i++)m.facing(sign*(103.1+i*1.97),z-.62,.15,6.71,14.3,-1,0xffd798,AMBER)
  }
  for(let i=-10;i<=10;i++){
    const x=i*bay
    m.facing(x,z,bay-1.5,6.17,h-.52,-1,0x869490,GLASS)
    if(m.detail){
      for(const a of [-2.03,0,2.03])m.slab(x+a,z-.134,.101,.32,6.15,h-.58,0x7b7770)
      for(let j=0;j<5;j++){
        const y=6.14+j*3.26
        m.slab(x,z-.14,bay-1.67,.28,y,y+.143,0xa9aba1)
      }
    }
  }
  for(let i=-4;i<=4;i++)gateLabel(m,i,bay,z,-1)
  for(const sign of signs){
    m.slab(sign*12.1,lip+.41,.092,.19,h-.16,h+1.82,iron)
    m.slab(sign*4.7,lip+.41,.092,.19,h-.16,h+1.82,iron)
  }
  m.type('oldName',0,lip+.22,24.7,h+1.03,1.58,-1,red)
  signframe(m,['xi','an','zhan'],11.6,lip+.29,h+1.81,8,-1,h-.14)
}

function gateLabel(m,i,bay,z,side){
  const x=i*bay,entry=i===0?(side>0?'entrySouth':'entryNorth'):'entry'
  const entrance=abs(i)<=1||abs(i)===4
  m.slab(x,z+side*.31,bay-1.52,.49,3.99,5.52,entrance?0x143a5c:0x104942,BOARD)
  m.type(entrance?entry:'arrivals',x,z+side*.59,i===0?4.08:2.59,4.99,.89,side)
  m.type(entrance?'entryEn':'arrivalsEn',x,z+side*.59,1.86,4.33,.432,side)
  m.slab(x,z-.07*side,bay-1.52,.11,4.13,5.36,0x123d42,BOARD)
  m.type('exit',x,z-.15*side,4.58,4.76,.82,-side,0xbce6dc)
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
  const facade=0xc4ae96
  const lip=z+side*6.5
  const top=h-1
  const length=w*2
  const middle=(z+side*m.site.span)*.5,d=abs(z)-m.site.span
  m.slab(0,middle,length,d,top,h,0xb6b8b4,PANEL)
  if(old)return danfeng(m,{w,z,h,bay})
  m.flat(0,middle,length-.28,d,h+.026,0xb5b9b9,ROOF)
  if(m.level>=0)roofPlant(m,side,h)
  m.slab(0,lip-side*3.44,length,6.88,15.8,top+.32,facade,STONE)
  m.slab(0,lip+side*1.64,length+9,5.68,top+.26,h+.39,0xe8e6da,SOFFIT)
  m.beam([-w-4.7,h+.37,lip+4.54*side],[w+4.7,h+.37,lip+4.54*side],.44,0x9ea9ad)
  m.slab(0,lip+2.3*side,length+8,.53,h-.04,h+.092,0xfff3d6,AMBER)
  m.slab(0,lip+side*.04,length,.32,h-3.61,h-3.29,0x8f7b62)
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
    m.slab(x,lip-side*1.44,2.14,3,0,16.06,facade,STONE)
    m.slab(x,lip-side*1.41,2.25,3.1,.09,.93,0x8f8172,STONE)
    m.slab(x,lip-side*1.17,2.49,3.72,14,16.17,0xb09c81,STONE)
    if(m.detail){
      m.slab(x,lip+side*.13,.26,.34,1.2,11.82,0x95826c)
      m.slab(x,lip+side*.36,.22,.21,3.42,7.2,0xffda94,LIGHT)
      m.slab(x,lip+side*.33,.63,.66,12.42,13.31,0x907c61)
      m.slab(x,lip+side*.58,.66,.34,12.67,13.05,0xffcc8a,AMBER)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=bay*i
    m.facing(x,z,bay-1.5,6.18,15.93,side,0xa8b0ad,GLASS)
    gateLabel(m,i,bay,z,side)
  }
  const columns=round(length/2.22)
  for(let j=0;j<columns;j++){
    const u=((j+.5)/columns-.5)*length
    m.facing(u,lip+side*.04,.216,h-2.93,h-1.39,side,0x655b50,GRILLE)
    if(m.detail){
      m.beam([u,h+.28,lip+side*.57],[u,h+.28,lip+side*4.56],.118,0x81929b,PANEL,.32)
    }
  }
  m.type('newName',43*side,lip+side*.21,29,h-4.64,1.39,side,0xffc484)
  signframe(m,['xi','an','bei','zhan'],11.6,lip+side*3,h+.28,7.94,side,h-.12)
}
