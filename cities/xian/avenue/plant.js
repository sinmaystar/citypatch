import {frame,turn} from '../zhonglou/architecture.js'
import {P,paint} from '../zhonglou/material.js'

const {PI,floor,min,max,cos,sin}=Math
const zinc=paint(0xa5abb0,.13,0,.53)
const blue=paint(0x4f6973,.078,0,.34)
const membrane=paint(0x595757,.083,1)
const skylight=paint(0x4f717a,.36,2,.53)
const duct=paint(0xd8cfc1,.15,0,.33)

function apron(m,w,d){
  const a=w/2,b=d/2
  m.floor(-a-.41,-b-.44,a+.41,b+.44,.032,membrane)
  for(const angle of [0,PI]){
    const s=turn(m,0,0,angle)
    s.floor(-a-.36,b,a+.36,b+.41,.053,P.granite,undefined,[.75,.75,.09,.09])
    s.floor(a,-b,a+.41,b,.054,P.granite,undefined,[.09,.74,.74,.09])
  }
}

function monitor(m,w,d,h){
  const a=w/2,b=d/2,e=.471
  m.box(0,0,0,w,e,d,P.ash)
  for(const angle of [0,PI]){
    const s=turn(m,0,0,angle)
    s.quad(skylight,[-a,e,b],[a,e,b],[a,h,0],[-a,h,0])
    s.quad(blue,[a,e,b],[a,e,-b],[a,h,0],[a,h,0])
    if(m.level<0)continue
    const bays=floor(w/1.72),n=max(2,floor(b/1.56))
    for(let i=0;i<=bays;i++){
      const u=w*(i/bays-.5)
      s.quad(zinc,[u-.047,e+.035,b],[u+.047,e+.035,b],[u+.047,h+.035,0],[u-.047,h+.035,0])
    }
    for(let j=1;j<n;j++){
      const v=j*b/n,y=h+.061-(h-e)*j/n
      s.quad(P.aluminum,[-a,y,v+.042],[a,y,v+.042],[a,y,v-.042],[-a,y,v-.042])
    }
    s.box(0,e-.086,b,w+.11,.143,.134,P.steel)
    if(s.level>0){
      for(let j=-1;j<=1;j++){
        const u=j*b*.454
        s.box(a,.059,u,.089,(h-e)*(1-Math.abs(u)/b)+.391,.103,zinc)
      }
      s.box(0,.134,b+.012,w-.32,.197,.041,blue)
    }
  }
  if(m.level>=0)m.box(0,h-.025,0,w+.03,.105,.156,zinc)
}

function shaft(m,w,d,h){
  const b=d/2
  m.box(0,0,0,w,h,d,P.granite)
  if(m.level<0)return
  m.box(0,h-.18,0,w+.31,.21,d+.29,P.ash)
  m.floor(.124-w/2,.144-b,w/2-.124,b-.144,h+.052,membrane)
  m.wall(-1.921,.036,-.62,2.29,b+.027,P.steel)
  m.wall(-1.845,.092,-.69,2.226,b+.054,blue)
  m.wall(.21,1.02,w/2-.26,2.15,b+.028,P.steel)
  m.box(-1.27,2.31,b+.284,1.83,.085,.83,zinc)
  if(m.level<1)return
  m.box(-1.27,.05,b+.211,1.53,.154,.491,P.ash)
  m.box(-.803,1.11,b+.096,.049,.257,.09,P.aluminum)
  for(let i=0;i<8;i++)m.wall(.21,1.04+.14*i,w/2-.26,1.118+.14*i,b+.093,zinc)
  const u=w*.22
  m.box(u,h+.04,-.41,1.17,.22,d-.75,duct)
  m.box(u,h+.19,-b+.36,1.266,.39,.61,zinc)
  m.wall(u+.509,h+.321,u-.509,h+.488,-b+.038,P.steel)
}

function fan(m,x,z,r,h){
  const n=m.level>0?12:8
  m.rod([x,h-.085,z],[x,h+.052,z],r,zinc,n,r,false)
  m.rod([x,h+.044,z],[x,h+.058,z],r*.91,P.steel,n)
  if(m.level<1)return
  const point=(turn,size)=>[x+r*size*cos(turn),h+.071,z+r*size*sin(turn)]
  for(let i=0;i<5;i++){
    const t=i*PI*.4+z
    m.quad(P.aluminum,point(t,.13),point(t+.24,.78),point(t-.36,.84),point(t-.53,.13))
  }
  m.rod([x,h+.056,z],[x,h+.114,z],r*.17,duct,6)
  if(m.level>1){
    for(let j=-2;j<=2;j++){
      const v=r*.314*j,l=Math.sqrt(.79*r*r-v*v)
      m.floor(x-l,z+v-.018,x+l,z+v+.018,h+.126,zinc)
    }
  }
}

function chillers(m,w,d,h){
  const cols=max(2,floor(w/3.06)),rows=d>=6.3?2:1
  const l=w/cols,b=(d-.53)/rows
  m.box(0,0,0,w,.236,d,P.granite)
  if(m.level<0){
    m.box(0,.23,.15,w,h-.23,d-.4,P.ash)
    return
  }
  m.box(0,h-.239,0,w,.082,d,P.steel)
  for(let i=0;i<cols;i++){
    const x=l*(i+.5)-w/2
    for(let j=0;j<rows;j++){
      const z=b*(j+.5)-d/2+.53
      m.box(x,.23,z,l-.139,h-.31,b-.122,duct)
      m.box(x,h-.15,z,l-.059,.141,b-.048,P.ash)
      fan(m,x,z,min(l,b)*.407,h)
    }
    const first=x-l/2+.177,last=x+l/2-.177
    m.wall(first,.36,last,h-.19,d/2-.036,P.steel)
    if(m.level<1)continue
    for(let y=.394;y<h-.219;y+=.12)m.wall(first,y,last,y+.044,d/2+.011,zinc)
    m.box(x,.39,-d/2+.91,.087,h*.421,.61,P.grout)
    m.box(x+.083,.318,-d/2+.34,.085,.638,.19,P.steel)
  }
  for(let i=0;i<2;i++){
    const y=.413+i*.317,z=-d/2+.227
    m.rod([-w/2+.058,y,z],[w/2-.058,y,z],.118,i?zinc:blue,6)
  }
}

export function plantDeck(batch,site){
  if(!site.equipment||batch.level< -1)return
  for(const [kind,x,z,w,d,h] of site.equipment){
    const m=frame(batch,x,site.y+site.h,z)
    if(batch.level>=0)apron(m,w,d)
    if(kind==='monitor')monitor(m,w,d,h)
    else if(kind==='stair')shaft(m,w,d,h)
    else if(d>w)chillers(turn(m,0,0,PI/2),d,w,h)
    else chillers(m,w,d,h)
  }
}
