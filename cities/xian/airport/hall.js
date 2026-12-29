import {canopy} from './terminals.js'
import {GLASS,ROOF,TIMBER,LIT,GLAZE,TILE,METAL,SCREEN,MONITOR,CONCOURSE,CLADDING} from './material.js'

const {ceil,sin,PI}=Math
const pearl=0xcbc9bf,alloy=0xc3c5c0,ivory=0xe6dbc7,graphite=0x33393f
const crystal=0x6e95a2,oak=0xae7b4e,amber=0xfac263,ice=0xc3ddec

export function wing(m,{ring,y,h,id}){
  const upper=y>0,drop=upper?1.26:.31
  m.cap(METAL,upper?0xb9b9b2:0x85878b,ring,h)
  if(upper&&m.level>=0)m.cap(TIMBER,0x947152,ring,y)
  for(let j=0;j<ring.length;j++){
    const [u,v]=ring[j], [s,t]=ring[(j+1)%ring.length]
    const len=Math.hypot(s-u,t-v)
    if(len<.035)continue
    const glass=upper?crystal:0x555c5e
    m.wall(GLASS,glass,u,v,s,t,y,h-drop)
    m.wall(METAL,upper?pearl:0x727679,u,v,s,t,h-drop,h)
    if(m.level<0||!upper)continue
    const a=(s-u)/len,b=(t-v)/len
    const q=(x,d,k)=>[u+a*x+b*d,k,v+b*x-a*d]
    m.quad(ROOF,pearl,q(0,0,h),q(len,0,h),q(len,1.83,h-.098),q(0,1.83,h-.098),len,1.83)
    m.quad(METAL,alloy,q(0,1.83,h-.098),q(len,1.83,h-.098),q(len,1.83,h-.721),q(0,1.83,h-.721))
    m.quad(LIT,0xc38346,q(0,1.83,h-.721),q(len,1.83,h-.721),q(len,1.83,h-.85),q(0,1.83,h-.85))
    const n=ceil(len/(id===5?17:12))
    for(let i=0;i<n;i++){
      const x=(i+.5)*len/n
      m.beam(alloy,q(x,.214,y),q(x,1.07,h-.627),.176,.117,METAL,4)
    }
  }
}

function roof(m,f){
  const {l,t,r,b,id}=f
  const near=m.level>=0,hi=m.level>0
  const front=id===5?16:6.91
  const rows=hi?64:near?32:16,steps=hi?32:near?20:13
  const w=r-l+front+5.6
  const q=(i,j,dh=0)=>{
    const z=(j/rows)*(b-t+9)+t-4.5
    const edge=sin(PI*j/rows)**2
    const x=l-5.6+(w+edge*front*.866)*i/steps
    return [x,canopy(f,x,z)+dh,z]
  }
  const height=(b-t)/rows
  for(let j=0;j<rows;j++){
    for(let i=0;i<steps;i++){
      const a=q(i,j),p=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1)
      const sky=hi?i%8===3&&j%16>1:near?i%5===2&&j%8>0:i%4===2
      m.quad(sky?GLAZE:ROOF,sky?0x728890:0xc9cac6,d,c,p,a,w/steps,height)
      if(near){
        const q0=q(i,j,-1.63),q1=q(i+1,j,-1.63),q2=q(i+1,j+1,-1.63),q3=q(i,j+1,-1.63)
        m.quad(sky?GLAZE:TIMBER,sky?0x819497:0xc38753,q0,q1,q2,q3,w/steps,height)
        if(!j)m.quad(METAL,alloy,a,p,q1,q0)
        if(j===rows-1)m.quad(METAL,alloy,d,c,q2,q3)
        if(i===0)m.quad(METAL,pearl,a,d,q3,q0)
        if(i===steps-1)m.quad(METAL,pearl,p,c,q2,q1)
        if(hi&&i===steps-1){
          m.quad(LIT,0xffc47c,p,c,q(i+1,j+1,-.23),q(i+1,j,-.23))
        }
      }
      if(hi&&i>=steps*.45&&!(j%2)){
        const l=q(i,j,-1.8),r=q(i+1,j,-1.8)
        m.beam(0xd8c7a9,l,r,.212,.212,METAL,4)
        l[1]-=.26
        r[1]-=.26
        m.beam(0xfde4af,l,r,.052,.052,LIT,3)
      }
    }
  }
}

function supports(m,h){
  for(const {x,z} of h.columns){
    const y=canopy(h,x,z)
    const dx=h.id===5?7.3:4.2
    const branch=y*.51
    m.beam(pearl,[x,0,z],[x,branch,z],.72,.52,METAL,9)
    for(const side of [-1,1])for(const sign of [-1,1]){
      const u=x+side*dx,v=z+sign*8
      m.beam(pearl,[x,branch-.37,z],[u,canopy(h,u,v)-1.22,v],.383,.197,METAL,6)
    }
    m.beam(0x656861,[x,0,z],[x,.85,z],.758,.74)
    m.beam(amber,[x,.823,z],[x,.912,z],.746,.75,LIT)
  }
}

function curtain(m,h){
  const {l,t,r,b,back,id}=h
  const hi=m.level>0
  const west=0x778790
  const dx=(r-l)/16
  for(const z of [t,b]){
    for(let i=0;i<16;i++){
      const x=l+dx*i
      const a=canopy(h,x,z)-1.23,c=canopy(h,x+dx,z)-1.23
      m.quad(GLASS,west,[x,0,z],[x+dx,0,z],[x+dx,c,z],[x,a,z],dx,(a+c)*.5)
    }
  }
  const span=b-t,n=ceil(span/6.8)
  for(let i=0;i<n;i++){
    const z=t+span*i/n,v=t+span*(i+1)/n
    function panel(u,base,colour){
      const y=canopy(h,u,z)-.81,H=canopy(h,u,v)-.81
      m.quad(GLASS,colour,[u,base,v],[u,base,z],[u,y,z],[u,H,v],v-z,(y+H)/2-base)
    }
    panel(l,0,west)
    panel(r,5.57,crystal)
    if(hi){
      panel(back,10.71,0x78756f)
      m.beam(alloy,[r+.28,5.57,z],[r+1.92,canopy(h,r,z)-1.11,z],.185,.102,METAL,4)
      m.beam(0xa5a59a,[r-.44,5.57,z],[r-.42,canopy(h,r,z)-1.83,z],.121,.121,METAL,4)
    }
  }
  for(const [start,end] of h.walls)m.wall(GLASS,0x6791a0,r,end,r,start,0,5.57)
  m.cube(METAL,alloy,r+.35,5.57,.5*(t+b),1.9,.759,span)
  for(const sign of [-1,1]){
    const v=(t+b)*.5+span*.296*sign
    const low=id===5?16.94:10.08
    m.cube(METAL,graphite,r+1.974,low,v,.73,8.22,43.87)
    m.label('t'+id,r+2.37,low+.51,v,41,7.37,0xffefe0)
  }
  const z=(t+b)*.5
  const base=id===5?17.27:10.07
  m.cube(CLADDING,0x32454d,r+2.65,base,z,.796,9.74,82.57)
  m.label('airport',r+3.11,base+2.79,z,77.43,6.4)
  m.label('airportEn',r+3.11,base+.36,z,66.6,2.23,ice)
  if(!hi)return
  for(const [j,z] of h.doors.entries()){
    const w=id===5?14.7:11.3
    m.cube(METAL,pearl,r+2.6,4.25,z,8.38,.51,w+4.37)
    m.cube(0,0x253334,r+6.67,4.37,z,.42,1.33,w+2.41)
    m.label(j===2?'depart':'entry',r+6.91,4.52,z,w+.72,1.04,0xffe8b8)
    m.cube(LIT,amber,r+6.9,4.226,z,.13,.112,w+3.82)
    for(const s of [-1,1]){
      const v=z+s*(.5*w+.31)
      m.cube(METAL,alloy,r,0,v,.875,5.57,.718)
      m.wall(GLASS,crystal,r-1.93,v,r+1.92,v,0,4.25)
      m.cube(LIT,ice,r+1.94,.15,v,.106,3.93,.106)
      for(const dir of [-1,1])m.cube(METAL,alloy,r+1.87*dir,0,v,.122,4.23,.122)
    }
    m.cube(0,graphite,r-.9,4.53,z,.31,1.15,w+1.2)
    m.label('ground',r-1.066,4.65,z,w,.91,0xffe697,-1)
  }
}

function counter(m,f,i,h){
  const {x,z,w,d}=f
  const code='efghjklmn'[i]
  const l=x-w/2,r=x+w/2
  const wall=h.id===5?0x213649:0x263e4b
  const line=0x986845
  m.cube(0,0x454449,x,.011,z,w,.137,d)
  m.cube(METAL,line,x,.148,z,w-.16,.73,d-.178)
  m.cube(METAL,pearl,x,.88,z,w,.156,d)
  m.cube(0,0x282c30,x,1.39,z,w-.2,.74,d-3.21)
  m.cube(TIMBER,oak,x,3.469,z,w+.37,.461,d+.16)
  for(const s of [-1,1]){
    const v=z+s*(d*.5-1.14)
    m.cube(LIT,ice,x,3.413,v,w-.41,.115,.219)
    const n=ceil(w/3.87)
    for(let i=0;i<n;i++){
      const u=l+(i+.5)*w/n
      m.cube(0,0x2b343a,u,1.021,v,.103,2.46,.103)
      m.cube(0,0x282a2b,u,2.342,v,2.43,.96,.163)
      m.cube(MONITOR,0x23528f,u,2.405,v+s*.083,2.28,.842,.053)
      m.cube(0,0x14181a,u,1.031,v+s*.91,.55,.363,.095)
    }
  }
  m.cube(0,wall,x,1.15,z,w-1.09,3.81,2.69)
  m.cube(METAL,wall,r-.024,1.02,z,.58,6.29,5.68)
  m.label('checkin',r+.304,2.71,z,5.34,.64,ice)
  m.label(code,r+.309,3.65,z,3.77,3.37,0xffc156)
  m.cube(LIT,0xffd895,r+.292,7.37,z,.32,.127,5.91)
}

function seats(m,{x,z,w,d}){
  const n=12
  for(const s of [-1,1]){
    m.cube(METAL,0x555a5c,x,.279,z+d*.25*s,w,.124,.145)
    for(let i=0;i<n;i++){
      const u=x-w*.5+(i+.5)*w/n
      const tint=i%5===0?0x845c43:0x263843
      m.cube(0,tint,u,.395,z+d*.227*s,w/n-.031,.104,.584)
      m.cube(0,tint,u,.468,z+.127*s,w/n-.031,.624,.124)
      if(i%3===0)m.cube(METAL,alloy,u-w/n*.5,0,z+.38*s,.062,.663,.224)
    }
  }
}

function arrivals(m,h){
  const {r,t,b,back}=h
  m.wall(CLADDING,0x94735c,back,b,back,t,0,10.71)
  for(const y of [1.04,7.81,9.87]){
    m.cube(METAL,graphite,back+.095,y,(t+b)/2,.219,.26,b-t)
    m.cube(LIT,amber,back+.204,y+.18,(t+b)/2,.052,.064,b-t)
  }
  m.label('welcome',back+.242,7.93,(t+b)/2,21.74,1.89,amber)
  for(const v of h.doors){
    m.wall(GLASS,0x6f8894,back+.13,v+9,back+.13,v-9,0,5.61)
    m.cube(0,0x253546,back+.27,5.05,v,.43,2.29,18)
    m.label('security',back+.513,5.22,v,15.5,1.76,0xffe387)
    m.cube(0,0x151d27,r-25,5.83,v,.67,6.29,12.26)
    m.cube(LIT,ice,r-25,5.82,v,.38,.11,11.78)
    m.wall(SCREEN,0x1c4361,r-24.63,v+5.91,r-24.63,v-5.91,6.07,11.92,1,1)
    m.label('ground',r-25.36,7.63,v,11.01,1.26,0xffe3a8,-1)
    for(const s of [-1,1])m.beam(0x847d75,[r-25,11.7,v+s*4.9],[r-25,canopy(h,r-25,v)-1.48,v+s*4.9],.067)
  }
  h.islands.forEach((x,i)=>counter(m,x,i,h))
  h.seats.forEach(a=>seats(m,a))
}

export function hall(m,h){
  roof(m,h)
  curtain(m,h)
  if(m.level<0)return
  const {r,t,b,back}=h
  m.slab(h.id===5?CONCOURSE:TILE,0xb9b2a6,back,t,r+.86,b,0)
  supports(m,h)
  if(m.level>0)arrivals(m,h)
}

export function fascia(m,wing){
  const {ring,y,h}=wing
  if(!y||m.level<0)return
  for(let i=0;i<ring.length;i++){
    const [l,t]=ring[i], [x,z]=ring[(i+1)%ring.length]
    const w=Math.hypot(x-l,z-t)
    if(w<44)continue
    const n=ceil(w/32),dx=(x-l)/w,dz=(z-t)/w
    for(let j=0;j<n;j++){
      const s=(j+.5)*w/n
      const a=l+s*dx,b=t+s*dz
      const hinge=[a+dz*1.55,h-1.09,b-dx*1.55]
      const rear=[a+dz*.37,h-3.68,b-dx*.37]
      m.beam(0x807a71,rear,hinge,.085)
    }
  }
}
