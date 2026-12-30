import {EDGE,CAST,METAL,STRIPE} from '../overhead/finish.js'
import {legend} from '../overhead/signs.js'

const {PI,sin,cos}=Math
const iron=0x292c28,vermilion=0xc33327,white=0xece7d6

function warning(m,u,v,h,s){
  const face=u+s*.082
  function triangle(r,depth,tint){
    const x=face+s*depth
    m.face([x,h+.57*r,v],[x,h-.287*r,v+.5*r],[x,h-.287*r,v-.5*r],null,EDGE,tint)
  }
  triangle(1.154,0,iron)
  triangle(.97,.009,0xf7c337)
  if(!m.close)return
  const x=face+s*.026
  function patch(a,b,w,t){
    m.facing(x,v+s*a,w,h+b,h+b+t,2*s,0x161e1c,METAL)
  }
  patch(.01,-.094,.387,.156)
  patch(-.119,.044,.124,.121)
  patch(-.119,.153,.146,.026)
  patch(.113,.052,.063,.078)
  patch(.113,.128,.097,.024)
  patch(.194,-.109,.088,.049)
  for(let j=-1;j<=1;j++){
    const a=v+j*.139
    for(let i=0;i<9;i++){
      const p=k=>[x+s*.004,h-.117+.054*sin(k*PI/4.5),a+.054*cos(k*PI/4.5)]
      m.face(p(i),p(i+1),[x+s*.004,h-.117,a],null,METAL,iron)
    }
  }
}

function semaphore(m,u,v,y,s){
  m.slab(u,v,.37,.388,y+.05,y+1.14,0x747e79)
  for(const sign of [-1,1]){
    const p=v+sign*.238
    m.slab(u,p,.224,.437,y+1.578,y+2.069,0x252a2a)
    m.facing(u+s*.119,p,.258,y+1.688,y+1.952,s*2,0x5d2622)
    m.slab(u+s*.177,p,.287,.314,y+1.96,y+2.023,0x1d2526)
  }
  const z=v+s*.414
  m.slab(u,z,.364,.282,y-.16,y+.964,0xd8b83f,STRIPE)
  for(let i=0;i<9;i++){
    const b=[u,y+.79+i*.51,z-i*s*.072]
    m.beam(b,[u,b[1]+.509,b[2]-s*.071],.105,i%2?vermilion:white,EDGE,.163)
  }
}

export function railSigns(m,q){
  if(!m.detail)return
  m.site=q
  for(const {u,v,h,direction:s,span} of q.posts){
    const high=span?4.31:3.412
    m.slab(u,v,.315,.312,h-.162,h+.375,0xb1aa96,CAST)
    m.post(u,v,h+.256,h+high,.073,0x989b90,METAL,.054)
    if(q.barrier)semaphore(m,u,v,h,s)
    else{
      for(let i=0;i<5;i++){
        const y=h+.381+i*.242
        m.post(u,v,y,y+.241,.079,i%2?white:vermilion,EDGE)
      }
    }
    warning(m,u,v,h+3.06,s)
    const label=q.barrier?'halt':'watch'
    m.slab(u,v,.175,1.1,h+2.233,h+2.681,iron)
    m.facing(u+s*.102,v,1.048,h+2.258,h+2.659,2*s,0xf0e7d0,EDGE)
    legend(m,label,u+s*.123,v,h+2.462,.256,2*s,0x222723,.948)
    if(span){
      for(const i of [-1,1]){
        const x=u+s*(.083+.023*i)
        m.beam([x,h+3.791,v-.629*i],[x,h+4.322,v+.629*i],.127,white,METAL,.128)
        m.beam([x+s*.041,h+3.821,v-.545*i],[x+s*.041,h+4.292,v+.545*i],.081,vermilion,EDGE,.087)
      }
    }
    if(!m.close)continue
    m.slab(u,v,.166,.19,h+1.422,h+1.5,0x636b64)
    for(const z of [-.093,.093]){
      m.slab(u-.094,v+z,.026,.026,h+.372,h+.401,0x65675e)
      m.slab(u+.094,v+z,.026,.026,h+.372,h+.401,0x65675e)
    }
  }
}
