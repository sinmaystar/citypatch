import {signs} from './plan.js'
import {STONE,GLASS,SOFFIT,PANEL,GRILLE,LIGHT,AMBER,BOARD,WOOD,SHELF} from './finishes.js'

const iron=0x39444a
const menus={
  peach:['soup','bread','beef','dumplings'],
  noodle:['handmade','cold','vinegar','pork'],
  tea:['jasmine','milk','black','plum']
}

function kettles(m,u,z,name,dir){
  const tea=name==='tea'
  const color=tea?0x41716b:0x88281e
  m.slab(u,z-2.96,4.4,.2,1.15,2.94,0xb1b0aa,PANEL)
  m.facing(u,z-2.85,4.25,1.89,2.14,1,iron,GRILLE)
  for(let j=0;j<2;j++){
    const key=menus[name][j+(dir+1)]
    const x=u+1.94*(j-.5)
    m.slab(x,z-2.6,1.82,.59,2.18,2.86,color,BOARD)
    m.type(key,x,z-2.28,1.19,2.51,.317,1,0xffe4ac)
    const a=x-.24*dir
    if(tea){
      const h=1.86+j*.24
      m.post(a,z-1.51,1.16,h,.356,0xa7b1b1,PANEL)
      m.post(a,z-1.51,h,h+.046,.366,iron,PANEL,.001)
      m.post(a,z-1.51,1.34,1.41,.367,0x338881)
      m.slab(a,z-1.03,.079,.26,1.42,1.52,iron)
      m.post(a,z-.905,1.37,1.5,.054,iron)
      for(const offset of [.56,.78]){
        const x=a+offset*dir
        m.post(x,z-1.06,1.16,1.51,.073,0xe6cba3,GRILLE,.116)
        m.post(x,z-1.06,1.51,1.54,.123,0xffeabe,PANEL,.007)
      }
      continue
    }
    m.post(a,z-1.13,1.16,1.57,.364,0xb3834e,WOOD)
    for(const y of [1.19,1.33,1.46,1.56])m.post(a,z-1.13,y,y+.024,.371,0x6b5133)
    m.post(a,z-1.13,1.58,1.62,.367,0xd8ad74,WOOD,.005)
    m.post(a,z-1.13,1.62,1.66,.06,iron,WOOD,.029)
    m.post(x+.21,z-2.24,1.16,1.73,.296,0xaaaaa2,PANEL)
    m.post(x+.21,z-2.24,1.73,1.82,.31,0xa2a6a4,PANEL,.084)
  }
}

function service(m,u,z,name){
  if(name==='water'){
    m.slab(u,z-2.62,4.41,.77,1.15,2.76,0xb9bab5,PANEL)
    m.facing(u,z-2.22,4.3,1.16,1.92,1,iron)
    for(let i=-2;i<=2;i++){
      const x=u+.74*i
      m.slab(x,z-1.95,.086,.57,1.73,1.8,0x929793)
      m.post(x,z-1.7,1.63,1.76,.054,0x696f6c)
      m.facing(x,z-2.19,.28,1.95,2.05,1,0xe04c29,LIGHT)
    }
    m.slab(u,z-.56,4.38,.28,1.17,1.29,iron,GRILLE)
    return
  }
  if(name==='luggage'){
    for(let i=-3;i<=3;i++)for(const y of [1.16,1.98]){
      const x=u+i*.616
      m.facing(x,z-2.85,.598,y,y+.79,1,0x778c93,PANEL)
      m.facing(x-.19,z-2.81,.074,y+.37,y+.53,1,iron)
      m.type(i+(y>1.2?11:4),x,z-2.8,.135,y+.64,.152)
    }
  }else{
    m.facing(u,z-.55,3.39,1.15,2.89,1,0x82939a,GLASS)
    m.slab(u,z-.54,3.46,.2,2.32,2.97,0x164168,BOARD)
    m.type('tickets',u,z-.418,1.57,2.64,.46)
    m.facing(u,z-.51,1.24,1.16,1.62,1,iron)
  }
}

// The side faces and lids are visible from the opening between the two
// counters. A row of spines has a narrower pitch than a row of tea boxes.
function packages(m,u,z,name,dir){
  const book=name==='book'
  const tints=book?[0xe9dbbf,0x315578,0x8c3120,0xb5977a,0x46818d]:
    name==='market'?[0xa13c1c,0x712315,0xc18f3c,0x984627,0x5c7a55]:
      [0xc53726,0xebb15a,0x669795,0x7b8c42,0xb38452]
  const n=book?22:12,d=4.32/n
  m.facing(u,z-3,4.46,1.16,2.91,1,0x704832,WOOD)
  for(let i=0;i<=4;i++){
    const y=1.17+.418*i
    m.slab(u,z-2.76,4.48,.46,y,y+.054,0x905f39,WOOD)
    m.facing(u,z-2.516,4.35,y,y+.035,1,0xffd187,LIGHT)
    if(i===4)break
    for(let j=0;j<n;j++){
      const k=(i*9+j*31+Math.floor(u))%17
      const a=u-2.16+d*j,b=a+d*.915
      const v=z-2.58-.05*Math.sin(k)
      const base=y+.054,h=base+.287+.048*Math.cos(k*2)
      const color=tints[Math.abs(Math.floor(.42*k+i))%5]
      m.facing((a+b)*.5,v,b-a,base,h,1,color,SHELF)
      m.flat((a+b)*.5,v-.138,b-a,.276,h,book?0xc9b99e:color)
      const x=dir>0?a:b
      m.facing(x,v-.138,.276,base,h,-dir*2,color,WOOD)
    }
  }
  m.slab(u+dir*.39,z-1.2,2.61,.94,1.16,1.33,0xaf865b,WOOD)
  for(let i=-4;i<=4;i++){
    const a=u+dir*.39+i*.272,v=z-1.11
    const color=tints[Math.abs(i)]
    m.slab(a,v,.255,.62,1.32,1.61,color,WOOD)
    m.facing(a,v+.316,.249,1.33,1.6,1,color,SHELF)
    m.flat(a,v,.118,.49,1.62,0xc5a578)
  }
}

export function annex(m,{x,z,sign}){
  m.slab(x,z,69,1,4.75,5.34,0xb08c69)
  const names=sign>0?['luggage','book','market','shop','noodle']:['peach','tickets','water','store','tea']
  for(let i=0;i<5;i++){
    const u=x+(i-2)*13
    const name=names[i]
    const width=name==='book'||name==='tea'?2.8:name==='water'||name==='shop'?3.42:4.59
    const color=[0x732721,0x244442,0x6d462a,0x22567b,0x8c3d1a][i]
    m.slab(u,z+.23,12.41,.7,3.18,4.61,color,BOARD)
    m.type(name,u,z+.61,width,3.93,1.15)
    if(!m.detail){
      m.facing(u,z,12.27,.18,3.18,1,0x74818c,GLASS)
      continue
    }
    m.slab(u,z-1.48,12.35,2.93,3.06,3.18,0xb9a185,SOFFIT)
    m.facing(u,z-3.04,3.28,.1,3.17,1,color,WOOD)
    m.type(name,u,z-3.02,width*.46,2.13,.55)
    for(const dir of signs){
      m.slab(u+dir*4.63,z+.61,2.18,.082,3.89,3.95,0xffd497,AMBER)
      m.slab(u+dir*2.75,z-1.44,4.5,.39,2.995,3.065,0xffdda6,LIGHT)
      const a=u+dir*3.84
      m.slab(a,z-1.75,4.48,2.64,.12,1.08,color,WOOD)
      m.slab(a,z-1.69,4.52,2.71,1.08,1.16,0xd2b894,STONE)
      if(!m.close)continue
      if(menus[name])kettles(m,a,z,name,dir)
      else if(['luggage','tickets','water'].includes(name))service(m,a,z,name)
      else packages(m,a,z,name,dir)
      m.facing(a,z-.41,4.39,.96,1.025,1,0xffc970,AMBER)
      if(name!=='water'){
        m.slab(a-dir*1.74,z-.79,.49,.36,1.15,1.52,iron,PANEL)
        m.facing(a-dir*1.74,z-.595,.41,1.23,1.45,1,0x4ca3af,LIGHT)
      }
      m.slab(u+dir*6.12,z-.23,.19,.28,.12,3.08,0x6d5440,WOOD)
    }
  }
}
