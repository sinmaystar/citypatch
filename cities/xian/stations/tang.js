import {deck,signs} from './plan.js'
import {STONE,WOOD,PANEL,GRILLE,AMBER,LIGHT,BOARD} from './finishes.js'
const timber=0x7f5634,teak=0x5c3822,brass=0xb59260,ivory=0xe2cfaa
const gold=0xffc874

// The four rings follow the roof pitch. Inset the diffuser so its lip
// occludes it at grazing angles from the concourse.
export function coffer(m,l,r,a,b,h,k,skylight){
  function ring(t,y){
    const rise=(k-h)*t/(r-l)
    return [[l+t,h+rise-y,a+t],[r-t,k-rise-y,a+t],[r-t,k-rise-y,b-t],[l+t,h+rise-y,b-t]]
  }
  let edge=ring(0,2.68)
  function step(u,y,finish,tint){
    const next=ring(u,y)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      m.face(edge[i],edge[j],next[j],next[i],finish,tint)
    }
    edge=next
  }
  step(.28,2.68,WOOD,teak)
  if(m.detail){
    step(.32,2.43,WOOD,timber)
    step(.89,2.43,PANEL,ivory)
    step(.94,2.18,WOOD,brass)
    if(m.close)step(1.19,2.18,GRILLE,timber)
    step(1.24,1.92,AMBER,gold)
  }
  step(1.64,1.02,WOOD,timber)
  if(skylight||!m.detail)return
  const x=(l+r)*.5,z=(a+b)*.5,y=(h+k)*.5-1.56
  m.slab(x,z,2.41,2.41,y,y+.83,brass)
  m.flat(x,z,1.96,1.96,y-.04,0xffefca,LIGHT)
}

export function endGable(m,side){
  const z=side*(m.site.span-.89)
  m.slab(0,z,43,.78,20.19,27.99,teak,WOOD)
  m.slab(0,z,45.4,1.19,20.08,20.52,brass)
  m.slab(0,z,46.9,1.36,27.98,28.64,timber,WOOD)
  m.type('xianStation',0,z-.438*side,13.38,24.98,4.58,-side,0xf4c273)
  m.type('oldName',0,z-.438*side,14.51,21.82,1.04,-side,ivory)
  if(!m.detail)return
  for(const sign of signs)for(let j=0;j<9;j++){
    const x=sign*(10.5+j*1.29)
    m.slab(x,z-.44*side,.28,.32,20.54,27.95,brass)
    m.facing(x,z-.638*side,.091,21.1,27.29,-side,0xf7bc63,AMBER)
  }
}

export function capital(m,x,z,top){
  m.slab(x,z,1.31,1.31,deck,top,ivory,STONE)
  m.slab(x,z,1.43,1.43,deck,deck+.96,0x826e59,STONE)
  m.slab(x,z,1.45,1.45,deck+.96,deck+1.14,brass)
  m.slab(x,z,1.71,1.71,top-5.73,top-4.73,timber,WOOD)
  for(let i=0;i<3;i++){
    const y=top-4.8+1.6*i,w=3.33+1.78*i
    m.slab(x,z,w,1.32,y,y+.62,timber,WOOD)
    m.slab(x,z,1.32,w,y+.61,y+1.24,teak,WOOD)
    m.slab(x,z,w-.95,w-.95,y+1.22,y+1.59,brass)
    if(m.detail)for(const sign of signs){
      m.slab(x+sign*(w*.5-.51),z,.91,1.75,y+.61,y+1.23,brass)
      m.slab(x,z+sign*(w*.5-.51),1.75,.91,y+1.22,y+1.6,timber,WOOD)
    }
  }
  if(!m.close)return
  m.slab(x,z,1.74,1.74,top-5.72,top-5.6,gold,LIGHT)
  for(const sign of signs){
    m.slab(x+sign*.66,z,.1,1.48,deck+1.14,top-5.62,brass)
    m.slab(x,z+sign*.66,1.31,.1,deck+1.14,top-5.62,brass)
  }
}

export function palaceLamp(m,x,z,y){
  m.flat(x,z,1,1,y+.05,0xffdfac,LIGHT)
  m.post(x,z,y,y+.14,.73,teak)
  m.post(x,z,y+.14,y+.37,.69,brass,WOOD,.85)
  m.post(x,z,y+.37,y+1.91,.82,0xffd594,LIGHT)
  m.post(x,z,y+1.9,y+2.17,.97,teak,WOOD,.69)
  m.post(x,z,y+2.17,y+2.33,.71,brass)
  if(!m.close)return
  for(let i=0;i<10;i++){
    const dx=Math.cos(i*Math.PI/5),dz=Math.sin(i*Math.PI/5)
    m.slab(x+.82*dx,z+.82*dz,.064,.064,y+.33,y+1.91,teak)
    if(i%2===0)m.slab(x+.64*dx,z+.64*dz,.074,.074,y-.44,y,0x9b3824)
  }
}

const names=new Map([[0,'chongde'],[1,'baoning'],[4,'yongxing'],[8,'jingshan'],[11,'changle']])
export function ward(m,{x,z,side,i}){
  const u=x+side*2.08
  m.slab(x,z,1,1,deck,deck+.59,0x76644f,STONE)
  m.slab(x,z,.68,.68,deck+.59,deck+4.67,timber,WOOD)
  m.slab(x,z,.84,.84,deck+.58,deck+.72,brass)
  m.slab(u,z,5.11,.41,deck+2.76,deck+4.21,teak,WOOD)
  m.slab(u,z,5.3,.62,deck+4.16,deck+4.36,brass)
  m.slab(u,z,5.1,.47,deck+2.58,deck+2.76,brass)
  m.slab(u,z,5.1,.32,deck+2.18,deck+2.59,0x193b4c,BOARD)
  m.slab(x,z,1.16,1.16,deck+4.37,deck+4.57,teak,WOOD)
  if(m.detail)palaceLamp(m,x,z,deck+4.56)
  for(const face of signs){
    const text=names.get(i)
    m.type(text||'gate',u,z+.234*face,2.56,deck+3.45,1.09,face,gold)
    m.type('gateEn',u,z+.19*face,1.89,deck+2.38,.324,face)
    m.type(face===side?'right':'left',u+side*1.91,z+.19*face,.61,deck+2.38,.324,face,gold)
    if(!m.detail)continue
    m.facing(x,z+.36*face,.58,deck+.94,deck+1.97,face,0xf2b457,AMBER)
    m.type('time'+i,x,z+.39*face,.54,deck+1.44,.39,face,0x4d301d)
    m.slab(u+face*2.27,z,.111,.49,deck+2.76,deck+4.13,brass)
  }
}

export function serviceDesk(m,{x,z}){
  const desk=deck+1.14
  m.slab(x,z,4.64,3.03,deck,desk,teak,WOOD)
  m.slab(x,z,4.86,3.21,desk-.065,desk+.056,ivory,STONE)
  m.slab(x,z,4.18,.57,desk+1.41,desk+2.11,teak,WOOD)
  m.slab(x,z,4.43,.71,desk+2.06,desk+2.23,brass)
  for(const side of signs){
    m.slab(x+side*1.87,z,.12,.162,desk,desk+1.49,brass)
    m.slab(x,z+side*1.491,4.31,.088,deck+.18,desk-.12,brass)
    m.type('help',x,z+side*1.56,2.84,deck+.59,.54,side,teak)
    m.type('wuben',x,z+side*.31,1.62,desk+1.74,.59,side,gold)
    m.type('info',x+side*2.36,z,1.57,deck+.6,.46,side*2,gold)
    if(!m.detail)continue
    m.slab(x,z+side*1.53,4.31,.05,desk-.14,desk-.09,gold,LIGHT)
    for(const i of [-1.14,1.14]){
      m.slab(x+i,z+side*.62,.19,.12,desk+.05,desk+.31,0x47433e)
      m.slab(x+i,z+side*.62,.58,.089,desk+.21,desk+.59,0x2a2c2e)
      m.facing(x+i,z+side*.55,.52,desk+.245,desk+.558,-side,0x32749e,BOARD)
    }
  }
}
