import {APRON,CLADDING,GLASS,LIT,METAL,GLAZE,TIMBER} from './material.js'
import {linkRoof} from './transfer.js'

const {ceil,hypot}=Math
const pearl=0xb4b7b7,cement=0x888786,sky=0xa7c5cc,iron=0x454d51

export function pickup(m,h){
  const {id,t,r,b,doors,kerb,bollards}=h
  const close=m.level>=1
  if(m.level<0)return
  m.slab(APRON,0x999995,r+.85,t,r+kerb,b,-.013)
  if(close)for(const {x,z} of bollards){
    m.beam(iron,[x,-.02,z],[x,.74,z],.108,.093,METAL,7)
    m.beam(0xe1bd62,[x,.61,z],[x,.705,z],.11,.11,LIT,7)
  }
  for(const v of doors){
    const end=r+(id===5?29:25)
    for(const v0 of [v-4,v+4]){
      m.slab(0,0xe4b554,r+1.28,v0-.123,r+kerb-.1,v0+.123,-.011)
    }
    if(id===5){
      for(let u=r+kerb+.56;u<r+15;u+=.93)m.slab(0,0xd1cbb8,u-.217,v-3.84,u+.217,v+3.84,-.013)
    }
    if(v===(id===5?1493:1543)){
      m.slab(APRON,0xadaaa0,r+kerb,v-4.6,end,v+4.6,-.06)
    }
  }
}

export function walkway(m,{id,l,r,v,props}){
  if(m.level<0)return
  const span=r-l,mid=(r+l)/2
  m.slab(APRON,0xb4b0ad,l-1,v-5.1,r+3,v+5.1,-.051)
  m.slab(0,0xb89142,l-1,v-.22,r+3,v+.22,-.044)
  for(const z of [v-3.82,v+3.82]){
    m.slab(0,0x514e52,l-1,z-.28,r+3,z+.28,-.043)
    m.cube(METAL,pearl,mid,4.82,z,span,.43,2.58)
    m.cube(LIT,0xffdeb5,mid,4.797,z,span,.058,.31)
  }
  m.cube(GLAZE,sky,mid,5.09,v,span,.168,5.07)
  for(const [x,z] of props){
    m.beam(iron,[x,-.098,z],[x,4.96,z],.22,.214,METAL,7)
    if(m.level>0){
      m.beam(pearl,[x,-.098,z],[x,.83,z],.316,.297)
      m.beam(0xffd384,[x,.81,z],[x,.94,z],.301,.281,LIT)
      m.beam(iron,[x,3.4,z],[x,5.12,z>v?z-1.74:z+1.74],.12,.071)
    }
    if(z<v)m.cube(METAL,pearl,x,4.68,v,.29,.38,10.19)
  }
  if(m.level<1)return
  for(const x of [l+6,r-6]){
    m.cube(0,0x192a35,x,3.05,v,.38,1.179,6.11)
    m.label('metro',x-.198,3.181,v,5.39,.891,0xffde89,-1)
    m.label('toT'+id,x+.198,3.181,v,5.69,.899,0xffe3a2)
    for(const side of [-1,1])m.cube(METAL,iron,x,4.21,v+side*2.65,.093,.89,.084)
  }
}

function interchange(m,ring){
  const [ne,se,sw,nw]=ring
  const count=m.level>=0?28:10
  const lerp=(a,b,t,y,x=0)=>[a[0]+(b[0]-a[0])*t+x,y,a[1]+(b[1]-a[1])*t]
  const left=(t,h=linkRoof(t),offset=0)=>lerp(nw,sw,t,h,offset)
  const right=(t,h=linkRoof(t),offset=0)=>lerp(ne,se,t,h,offset)
  for(let j=0;j<count;j++){
    const v=j/count,w=(j+1)/count
    const a=linkRoof(v),c=linkRoof(w)
    m.quad(j%7===3?GLAZE:CLADDING,0xb2b5b9,left(v,a,-4),left(w,c,-4),
      right(w,c,4),right(v,a,4),97/count,324)
    for(const edge of [left,right])m.quad(GLASS,0x60818a,edge(v,-.12),edge(w,-.12),edge(w),edge(v),97/count,(a+c)/2)
    if(m.level>=0){
      m.beam(pearl,left(v,-.122,-.51),left(v,a-.16,-2),.18,.114,METAL,5)
      m.beam(0xf7c57c,left(v,a-.176,-4),left(w,c-.176,-4),.164,.171,LIT,4)
    }
  }
  for(const [a,b] of [[nw,ne],[sw,se]]){
    m.wall(GLASS,sky,...a,...b,-.133,17.76)
    if(m.level>=0)for(let j=0;j<33;j++){
      const [x,,v]=lerp(a,b,(j+.5)/33,0)
      m.cube(METAL,pearl,x,0,v,.41,17.84,.63)
    }
  }
  const [l,,v]=left(.5)
  m.cube(METAL,0x2e424a,l-2.15,12.16,v,.72,6.21,47)
  m.label('gtc',l-2.58,12.77,v,44,5.18,0xfbdb94,-1)
}

export function hub(m,{id,ring,levels,h}){
  if(id===0)return interchange(m,ring)
  m.cap(METAL,0x878984,ring,h)
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length]
    const w=hypot(a-x,b-z)
    if(w<.1)continue
    const p=(u,y)=>[x+(a-x)*u/w,y,z+(b-z)*u/w]
    if(m.level<0){
      m.wall(GLASS,cement,x,z,a,b,-.12,h)
      continue
    }
    m.wall(METAL,pearl,x,z,a,b,h-.84,h)
    for(let j=0;j<levels;j++){
      const y=j*3.36
      m.wall(CLADDING,j===0?0x686461:0x918778,x,z,a,b,y-.14,y+1.26)
      m.wall(GLASS,0x172125,x,z,a,b,y+1.26,y+3.24)
      m.beam(0xd4a169,p(0,y+3.16),p(w,y+3.16),.051,.051,LIT,4)
    }
    if(m.level>0){
      const n=ceil(w/5.54)
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n
        m.beam(pearl,p(u,0),p(u,h),.318,.318,METAL,4)
        for(const v of [-.51,.51])m.beam(0xae7857,p(u+v,0),p(u+v,h),.164,.162,TIMBER,4)
      }
    }
  }
  if(id===2||id===3){
    const v=(ring[0][1]+ring[2][1])*.5
    m.cube(METAL,iron,3984,3.51,v,1.94,4.21,24.34)
    m.label('parking',3982.99,4.01,v,21.92,3.38,0xffda95,-1)
  }
}

export function planter(m,{u,v}){
  if(m.level<0)return
  m.cube(METAL,0x70675f,u,-.144,v,4.44,.55,9.93)
  m.slab(0,0x41372a,u-1.78,v-4.52,u+1.78,v+4.52,.417)
  for(const s of [-1,1]){
    const x=u+s*2.07
    m.cube(TIMBER,0x906141,x,.348,v,.63,.134,10.11)
    m.cube(TIMBER,0x906141,u,.348,v+s*4.81,3.64,.134,.51)
    m.cube(LIT,0xffc97b,x+s*.17,.26,v,.059,.055,9.81)
    if(m.level>0)for(let j=-4;j<=4;j++){
      m.cube(0,iron,x,.473,v+j,.59,.016,.022)
    }
  }
}
