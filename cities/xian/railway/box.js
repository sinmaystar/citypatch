import {METAL,LIGHT,DECK,PIER,STRIPE,EDGE,CAST,LINING} from '../overhead/finish.js'
import {legend} from '../overhead/signs.js'

const {PI,sin,cos,ceil}=Math
const pitch=7.4

function frame(m,q,sign){
  const {r,w,rise}=q
  const x=sign<0?0:w,y=sign<0?0:rise
  m.slab(x,0,.544,2*r+1.32,y+5.325,y+6.614,0xb2ae9e,CAST)
  m.slab(x,0,.673,2*r+1.38,y+6.476,y+6.692,0x8c8f86)
  m.slab(x,0,.618,2*r+.89,y+5.426,y+5.723,0xe5ba55,STRIPE)
  for(const side of q.sides){
    const z=(r+.26)*side
    m.slab(x,z,.786,.616,y-.249,y+5.38,0xb7b6ac,CAST)
    m.slab(x,z,.811,.612,y+.155,y+1.61,0xf1c857,STRIPE)
    if(m.detail){
      m.slab(x,z,.857,.68,y+1.66,y+1.722,0x83867d)
      m.slab(x+sign*.436,z,.06,.379,y+3.69,y+3.91,0x404039)
      m.slab(x+sign*.469,z,.03,.346,y+3.723,y+3.852,0xffcf62,EDGE)
    }
  }
  if(!m.detail)return
  const h=y+5.966,front=x+sign*.364
  // White disc with a red annulus. The printed height allows for the
  // lighting trays and the rising carriageway under each header.
  for(let i=0;i<20;i++){
    const point=(j,r)=>[front,h+r*cos(j*PI*.1),r*sin(j*PI*.1)]
    m.face(point(i,.541),point(i+1,.541),point(i+1,.454),point(i,.454),EDGE,0xba2923)
    m.face(point(i,.454),point(i+1,.454),[front,h,0],null,EDGE,0xf6f6e9)
  }
  legend(m,'limit',front+sign*.013,0,h,.331,sign*2,0x1e2321,.783)
}

// Divided carriageways sometimes share an opening. Cap the leading edge
// wherever the central wall resumes beyond the common header.
function nose(m,q,adjacent,sign){
  const x=sign<0?0:q.w,y=sign<0?0:q.rise
  for(const s of q.sides){
    if(adjacent.sides.includes(s))continue
    const z=s*(q.r+.1955),a=z+sign*.1955,b=z-sign*.1955
    m.face([x,y+q.bottom,a],[x,y+q.bottom,b],[x,y+5.424,b],[x,y+5.424,a],CAST,0x989d93)
    if(!m.detail)continue
    const u=x+sign*.021
    m.slab(u,z,.056,.407,y+.166,y+1.61,0xedbf54,STRIPE)
    m.slab(u,z,.052,.407,y+2.498,y+2.683,0x4b4a41)
    m.slab(x+sign*.058,z,.032,.324,y+2.533,y+2.661,0xf5c464,EDGE)
  }
}

function build(m,q){
  const {w,r,rise}=q
  function flat(left,right,h,kind,rgb){
    m.face([0,h,left],[w,rise+h,left],[w,rise+h,right],[0,h,right],kind,rgb)
  }
  function side(v,low,high,kind,rgb){
    m.face([0,low,v],[w,rise+low,v],[w,rise+high,v],[0,high,v],kind,rgb,1,1,v>0)
  }
  flat(-r-.396,r+.396,5.42,DECK,0x737972)
  flat(r+.396,-r-.396,6.573,CAST,0x868475)
  for(const s of [-1,1]){
    side(s*(r+.396),5.42,6.573,CAST,0x9f9d91)
    const edge=s*r
    if(q.sides.includes(s)){
      side(edge,-.24,5.424,LINING,0xbfc4be)
      side(s*(r+.391),q.bottom,5.424,PIER,0xbebca9)
      if(m.detail){
        side(edge-s*.027,.021,.592,PIER,0x545c59)
        side(edge-s*.018,1.151,1.363,METAL,0x2f676c)
        side(edge-s*.018,1.451,1.499,EDGE,0x509290)
        const z=edge-s*.106
        m.beam([0,4.267,z],[w,4.267+rise,z],.117,0x525c56)
        m.beam([0,.566,z],[w,.566+rise,z],.197,0x939585,CAST)
        m.beam([0,4.77,edge],[w,4.77+rise,edge],.48,0x7a817e,CAST,.97)
        if(m.close){
          m.beam([0,4.036,z],[w,4.036+rise,z],.058,0x995747)
          m.beam([0,4.153,z],[w,4.153+rise,z],.043,0x393f40)
          for(let i=1;i<4;i++){
            const t=i*.25,y=rise*t
            m.slab(w*t,z,.057,.237,3.984+y,4.394+y,0x6d726f)
          }
        }
      }
    }
    if(!m.detail)continue
    const z=s*r*.617
    m.beam([0,5.319,z],[w,5.319+rise,z],.186,0x4c5653,DECK,.131)
    for(let a=ceil(q.offset/pitch-.5)*pitch+pitch*.5-q.offset;a<w;a+=pitch){
      const y=rise*a/w
      m.slab(a,z,1.51,.385,5.161+y,5.321+y,0x3d4640)
      m.slab(a,z,1.372,.347,5.121+y,5.177+y,0xfff5d5,LIGHT)
      if(m.close)for(const v of [-.3,.3]){
        m.slab(a+v,z,.036,.416,5.111+y,5.218+y,0x666861)
      }
    }
  }
}

export function box(m,section){
  const p=section.panels
  for(let i=0;i<p.length;i++){
    const q=p[i]
    m.site=q
    build(m,q)
    if(q===p[0])frame(m,q,-1)
    else nose(m,q,p[i-1],-1)
    if(q===p.at(-1))frame(m,q,1)
    else nose(m,q,p[i+1],1)
  }
}
