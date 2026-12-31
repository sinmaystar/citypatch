import {deck,street,signs} from './plan.js'
import {FLOOR,STONE,BOARD,GRILLE,PANEL,LIGHT} from './finishes.js'

// OSM entrance loops 4466 and 5671 have a +6.08 m profile. Follow
// the inside curb, including the 4.5 percent skew at the north door.
// The public stairs terminate inside the station, behind the road rail.
export const terrace=6.24
const ends=[
  {edge:-267.64,back:-247,skew:.0454},
  {edge:260.56,back:242,skew:-.0054}
]
const passages=[[-68,-50.22],[-45.78,-26.22],[-21.78,21.78],[26.22,45.78],[50.22,68]]

function guard(s,x,z,w,d,y,skew=0){
  s.block(x,z,w||.12,d||.12,y,y+1.08,skew)
  s.part('terraceRail',x,z,{w,d,y,skew})
}

export function arrivals(s,side,z){
  const {edge,back,skew}=ends[(side+1)*.5]
  const length=Math.abs(edge-back)
  s.floor(0,(back+edge)/2,136,length,terrace-.63,terrace,FLOOR,skew)
  guard(s,0,edge,136,0,terrace,skew)
  for(const [l,r] of passages){
    guard(s,(l+r)/2,back,r-l,0,terrace,skew)
    s.block((l+r)/2,z,r-l,.68,terrace,12.25)
  }
  s.path(-62,z+side*1.9,62,z+side*1.9,terrace,6.3)
  for(const sign of signs){
    const x=sign*68
    guard(s,x,(edge+back)/2+x*skew,0,length,terrace)
    s.block(sign*76,z,16,.68,terrace,12.25)

    const out=sign*48,exit=back+out*skew
    s.stair(out,exit-side*16,0,side*16,4.21,street,terrace,.66)
    const u=sign*24,start=back+u*skew,top=start-side*14.4
    const span=Math.abs(top)-s.span,v=(top+side*s.span)*.5
    s.stair(u,start,0,-side*14.4,4.21,terrace,deck,.66)
    s.floor(u,v,4.21,span,deck-.52,deck,FLOOR)
    for(const a of signs)guard(s,u+a*2.11,v,0,span,deck)
    s.path(u,side*(s.span+.56),u,top-side*.14,deck,7.4)
    s.part('upperPortal',out,z,{side,exit:true})
    s.part('upperPortal',u,z,{side,exit:false})
  }
}

export function terraceRail(m,{x,z,w,d,y,skew}){
  const t=(p,h)=>[x+w*p,y+h,z+(d+skew*w)*p+x*skew]
  m.face(t(-.5,.12),t(.5,.12),t(.5,.86),t(-.5,.86),PANEL,0x879993)
  m.beam(t(-.5,1.04),t(.5,1.04),.094,0x6b7477)
  if(!m.detail)return
  const n=Math.ceil((w+d)/2.4)
  for(let j=0;j<=n;j++){
    const [u,,v]=t(j/n-.5,0)
    m.slab(u,v,.076,.076,y,y+1.08,0x535b5c)
  }
}

export function upperPortal(m,{x,z,side,exit}){
  const y=terrace,f=z+side*.48
  m.slab(x,z,4.53,.59,y+3.06,y+4.46,0x243444,BOARD)
  m.slab(x,z,4.53,.49,y+4.45,12.42,0x4c5353,GRILLE)
  for(const sign of signs){
    m.slab(x+sign*2.21,z,.22,.77,y,y+4.81,0x9e9991,STONE)
    m.facing(x+sign*2.21,f,.086,y+.8,y+3.62,side,0xffeacc,LIGHT)
  }
  if(exit){
    m.type('behind',x-side*1.74,f,.394,y+3.76,.621,side,0x9aead6)
    m.type(side>0?'south':'northPlaza',x+side*.32,f,3.12,y+3.76,.62,side,0x9aead6)
  }else{
    m.type(side>0?9:10,x-side*1.393,f,side>0?.534:.897,y+3.76,1.06,side,0xfed895)
    m.type(side>0?'entrySouth':'entryNorth',x+side*.49,f,2.51,y+3.92,.742,side,0xfed895)
    m.type('entryEn',x+side*.49,f,1.61,y+3.35,.325,side)
  }
  m.type('dropoff',x,z-side*.32,3.96,y+3.76,.58,-side)
}
