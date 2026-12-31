import {signs} from './plan.js'
import {STONE,GLASS,PANEL,GRILLE,LIGHT,AMBER,SMOKED} from './finishes.js'
import {terrace} from './terrace.js'

const buff=0xc4b194,cap=0xd5c2a5,copper=0x78634e,lead=0x494441,pewter=0xa7b2b6
const {sin,cos,PI,abs}=Math

// The drop-off photograph gives a pier width of .40 bay and the
// diameter of the projecting stone bosses at about .11 bay.
export function boss(m,x,z,y,side){
  const profile=[[.43,0],[.43,.12],[.386,.14],[.35,.14],[.35,.23],[.32,.26],[0,.26]]
  const n=m.close?16:8
  for(let i=1;i<profile.length;i++){
    const point=(j,[r,h])=>[x+r*cos(j*2*PI/n),y+r*sin(j*2*PI/n),z+side*h]
    const p=profile[i-1],q=profile[i]
    for(let j=0;j<n;j++){
      m.face(point(j,p),point(j+1,p),point(j+1,q),point(j,q),STONE,i===3?copper:buff)
    }
  }
  m.slab(x,z+side*.314,.367,.23,y-.207,y+.221,buff,STONE)
  m.slab(x,z+side*.44,.092,.054,y-.082,y+.248,copper)
}

function pier(m,x,z,side){
  const face=z+6.76*side
  m.slab(x,z+5.06*side,3.2,3.4,0,14.28,buff,STONE)
  m.slab(x,z+5.06*side,3.24,3.45,.06,.73,0x968877,STONE)
  if(m.level<0)return
  m.facing(x,face+side*.037,.176,terrace+.21,12.14,side,lead,GRILLE)
  m.facing(x,face+side*.037,.176,1.23,5.41,side,copper,GRILLE)
  if(!m.detail)return
  boss(m,x,face,13.32,side)
  m.slab(x,face+side*.087,.18,.27,11.5,12.07,copper)
  m.facing(x,face+side*.229,.117,11.55,12.02,side,0xffe197,AMBER)
  for(const dir of signs)m.slab(x+dir*.13,face+side*.038,.052,.082,terrace+.09,12.19,cap,STONE)
}

export function gutter(m,x,z,h){
  const n=m.detail?10:6
  const point=(u,i)=>[u,h+.191*cos(i*2*PI/n),z+.191*sin(i*2*PI/n)]
  for(let i=0;i<n;i++)m.face(point(-x,i),point(x,i),point(x,i+1),point(-x,i+1),PANEL,pewter)
}

export function stoneFront(m,{side,w,h,z,bay}){
  const length=w*2,front=z+6.76*side
  const edge=front+side*2.84
  m.slab(0,z+3.38*side,length,6.76,14.17,h-.61,buff,STONE)
  m.slab(0,z+3.22*side,length,5.99,12.26,14.18,buff,STONE)
  m.slab(0,front+side*.047,length,.215,h-.83,h-.62,copper)
  m.slab(0,front+side*.42,length+2.4,3.92,h-.62,h+.11,0xd6dce0,PANEL)
  m.slab(0,edge-side*.63,length+2.4,1.24,h-.06,h+.056,0x9dafb7,GLASS)
  gutter(m,w+1.3,edge,h+.087)
  for(const sign of signs){
    const width=w-4.5*bay,x=sign*(w-width*.5)
    m.slab(x,z,width,1.11,0,terrace-.09,buff,STONE)
    m.slab(x,z+side*.81,width-1,1.55,4.53,5.02,0x917e65)
    m.type(sign===side?'tickets':'help',x,z+side*.62,9.57,3.23,1.58,side,0x832d28)
    m.slab(sign*76,z,16,.68,terrace,12.26,buff,STONE)
    m.facing(sign*76,z+side*.364,12,terrace+.21,12.18,side,0x736e67,GRILLE)
  }
  for(let i=-8;i<=8;i++){
    const x=i*bay
    if(i!==8)pier(m,x+bay*.5,z,side)
    m.slab(x+bay*.5,z,1.59,1.23,terrace,12.27,buff,STONE)
    if(abs(x+bay*.5)<=36)m.slab(x+bay*.5,z,1.67,1.16,0,terrace-.19,buff,STONE)
    const gate=abs(i)===3||abs(i)===6
    for(const dir of signs)if(gate){
      m.facing(x+dir*2.71,z,1,terrace,10.72,side,0x646f72,SMOKED)
    }
    const low=gate?10.65:terrace
    m.facing(x,z,6.49,low,12.27,side,0x748587,SMOKED)
    if(!m.detail)continue
    for(const a of [-2.03,0,2.03])m.slab(x+a,z+.085*side,.094,.29,low,12.26,lead)
    m.slab(x,z+.079*side,6.51,.23,10.68,10.87,lead)
  }
  if(m.level<0)return
  for(let i=0;i<148;i++){
    const x=length*((i+.5)/148-.5)
    m.facing(x,front+side*.031,.153,h-2.97,h-1.45,side,lead,GRILLE)
    if(m.detail)m.facing(x,front+side*.052,.081,h-2.91,h-1.49,side,0xa79680,STONE)
  }
  if(!m.detail)return
  const n=102
  for(let i=0;i<n;i++){
    const x=(length+2.4)*(i/n-.5),d=(length+2.4)/n
    m.beam([x,h-.48,edge-1.69*side],[x,h+.069,edge],.103,pewter,PANEL,.205)
    const a=front+.18*side,b=front+2.35*side
    for(const v of [a,b])m.beam([x,h-.646,v],[x+d,h-.646,v===a?b:a],.041,0x586065)
    if(i%8===4){
      m.slab(x,front+side*.17,.51,.36,h-.97,h-.62,pewter)
      m.facing(x,front+side*.365,.43,h-.94,h-.661,side,0xf8e7bf,LIGHT)
    }
  }
}
