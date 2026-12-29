import {M,paint} from '../heritage/finishes.js'
import {roof} from '../heritage/roof.js'
import {tablet} from './print.js'
import text from './trades.json' with {type:'json'}

export const wood=paint(0x633826,.85,3,.22)
export const clay=paint(0x7c4935,.82,3,.16)
export const sage=paint(0x446e62,.72,3,.31)
export const ochre=paint(0xc9b583,.96,3,.32)
export const aged=paint(0x9e988b,.34,3,.12)
const grey=paint(0x99958c,.38,1,.19),panel=paint(0xae8064,.82,15,.18)
const lattice=paint(0xc5ad8d,.97,15,.21),shadow=paint(0x382b28,.31,3,.11)
const jade=paint(0x3c7167,1.21,4,.5)
const {PI,sin,cos,tan,round}=Math

export function plaque(g,t,x,y,z,w,h,word){
  g.box(x,y,z,w+.16,h+.145,.183,wood)
  t.wall(x-w/2,y+.071,x+w/2,y+h+.071,z+.096,tablet(word))
}

export function bracket(g,x,y,z,p=wood){
  if(g.level<1)return
  g.box(x,y-.32,z,.465,.316,.435,p)
  if(g.level===2){
    g.box(x,y-.097,z,.93,.172,.418,sage)
    g.box(x,y+.05,z+.128,.34,.208,.824,sage)
    g.box(x,y+.013,z+.518,.279,.164,.115,ochre)
    for(const sign of [-1,1]){
      g.beam(x,y-.143,x+.53*sign,y+.22,z+.149,.163,.175,p)
      g.box(x+sign*.52,y+.127,z+.231,.247,.19,.212,M.teal)
    }
  }
}

export function column(g,x,z,y,h,r=.18,p=wood){
  const bottom=[x,y+.12,z],top=[x,h,z]
  g.rod(bottom,top,r,p,g.level===2?10:6,r*.84,false)
  if(g.level<1)return
  g.rod([x,y-.19,z],[x,y+.23,z],r*1.49,M.stone,8,r*1.28)
  if(g.level<2)return
  g.rod([x,y+.19,z],[x,y+.25,z],r*1.34,aged,8)
  g.rod([x,y+.25,z],[x,y+.36,z],r*1.23,aged,10,r*1.12,true)
  g.rod([x,h-.34,z],[x,h-.24,z],r*1.068,M.bronze,8,r*1.068,false)
}

export function beam(g,w,y,d,p=wood){
  g.box(0,y-.46,d,2*w+.134,.42,.39,p)
  if(g.level<0)return
  g.wall(-w,y-.435,w,y-.069,d+.201,M.beam,[0,0,Math.max(1,round(w*.41)),1])
  if(g.level<2)return
  g.box(0,y-.51,d,2*w+.18,.056,.438,ochre)
  g.wall(-w,y-.613,w,y-.511,d+.113,M.scroll,[0,0,round(w*1.4),1])
}

export function window(g,x,y,z,w,h){
  const a=x-w,b=x+w
  const repeats=Math.max(3,round(w*2.6))
  g.wall(a,y,b,y+h,z-.01,shadow)
  g.wall(a,y,b,y+h,z,lattice,[0,0,repeats,h*1.21])
  if(g.level<1)return
  const soffit=y+h*.31
  g.wall(a,y,b,soffit,z+.026,clay)
  g.wall(a,soffit-.05,b,soffit+.03,z+.053,M.brocade)
  for(const u of [a,x,b])g.box(u,y,z+.051,.081,h,.097,wood)
  if(g.level<2)return
  for(const v of [y,soffit,y+h-.094])g.box(x,v,z+.05,w*2,.098,.125,wood)
  for(const u of [a+w*.5,b-w*.5]){
    g.box(u,soffit,z+.071,.058,y+h-soffit,.059,wood)
    g.box(u,soffit+.05,z+.062,w-.094,.047,.083,ochre)
    g.wall(u-w*.4,y+.13,u+w*.4,soffit-.055,z+.035,panel,[0,0,1.73,1.45])
  }
}

export function wing(batch,s){
  const g=batch.facade(s),{w,d,n}=s
  g.box(0,-.192,-.37,w*2,4.296,d*2-.74,grey)
  roof(batch,s,{w:w+.847,d:d+.68,eave:4.42,rise:1.08,run:1.38,kick:.37,peak:5.98})
  if(g.level<0)return
  g.box(0,-.216,0,w*2+.15,.517,d*2+.27,M.stone)
  g.wall(-w,.318,w,3.95,d-.728,M.lime,[0,0,w,1])
  beam(g,w,3.69,d-.082)
  for(let j=0;j<=n;j++){
    const x=(j*2/n-1)*w
    column(g,x,d-.146,.291,3.36,.157)
    if(g.level===2)bracket(g,x,3.66,d-.083)
    if(j<n)window(g,x+w/n,.315,d-.698,w/n-.136,2.82)
  }
  if(g.level>0){
    g.floor(-w,d-1.16,w,d,3.52,M.soffit)
    for(const i of [1,2,3]){
      const rear=batch.facade(s,i)
      const {w,d}=rear.frame
      rear.wall(-w,-.18,w,4.11,d+.015,grey,[0,0,w*.84,1.77])
      rear.wall(-w,-.16,w,.681,d+.027,M.dark,[0,0,w,1])
    }
  }
}

export function gate(batch,letters,s){
  const g=batch.facade(s)
  const {w,d,h,kind,open}=s
  const high=kind==='gate',triple=kind==='link'
  const bottom=high?3.61:h-1.21
  g.box(0,bottom,0,w*2,h-bottom,d*2,wood)
  for(const side of [-1,1]){
    g.box((w+open)*.5*side,-.18,0,w-open,h+.18,d*2-.68,grey)
    if(triple)g.box(side*1.98,-.18,0,.38,h+.18,d*2-.68,wood)
  }
  roof(batch,s,{w:w+.97,d:d+.937,eave:h+.14,rise:1.26,run:1.63,kick:.41,peak:h+2.057,glazed:!triple})
  if(high)roof(batch,s,{w:w+1.14,d:d+1.16,eave:4.318,rise:.81,run:1.44,kick:.283})
  if(g.level<0)return
  g.floor(-open,-d,open,d,bottom-.012,M.brocade,[0,0,4,6])
  for(const side of [-1,1]){
    const inner=batch.facade(s,side>0?1:3)
    inner.wall(-d+.32,-.11,d-.32,bottom,open-.016,clay)
    inner.wall(-d+.65,.581,d-.65,bottom-.48,open-.049,M.fret,[0,0,2,2])
  }
  for(const i of [0,2]){
    const f=batch.facade(s,i),lintel=bottom+.51
    beam(f,w,lintel,d+.12)
    if(high)beam(f,w,h-.478,d+.11)
    const posts=high?[-w,-5.11,-open,open,5.11,w]:triple?[-w,-open,-1.98,1.98,open,w]:[-w,-open,open,w]
    for(const x of posts){
      column(f,x,d+.041,0,bottom+.25,.191)
      if(g.level>0)bracket(f,x,lintel-.03,d+.091)
    }
    if(high){
      for(let j=-2;j<=2;j++)window(f,j*3.376,4.682,d+.054,1.531,1.23)
      if(!i)plaque(f,letters.facade(s),0,3.27,d+.53,2.611,.963,text.wood)
    }
    if(!triple)for(const side of [-1,1]){
      const n=high?2:1,bay=(w-open)/n
      for(let j=0;j<n;j++)window(f,side*(open+(j+.5)*bay),.24,d-.258,bay/2-.22,bottom-.44)
    }
  }
}

// Polygonal eaves use an apothem and straight sides except for the
// upswept corners. The upper edge is shared by all triangular roof bays.
function spire(batch,s,n,d,eave,rise,top,lift){
  const {level}=batch
  const rows=level>0?5:2,cols=level===2?9:4
  const w=d*tan(PI/n)
  for(let i=0;i<n;i++){
    const g=batch.facade({...s,angle:s.angle+i*2*PI/n})
    const point=(u,t,h=0)=>{
      const scale=1-t*(1-top/d)
      return [w*u*scale,eave+h+rise*(.26*t+.74*t*t)+lift*u**6*(1-t)**2,d*scale]
    }
    for(let j=0;j<cols;j++){
      const a=j*2/cols-1,b=(j+1)*2/cols-1
      for(let k=0;k<rows;k++){
        const t=k/rows,u=(k+1)/rows
        g.quad(jade,point(a,t),point(b,t),point(b,u),point(a,u),[a*w*.6,t*1.8,b*w*.6,u*1.8])
        if(level>0&&k<2)g.quad(M.soffit,point(a,t,-.19),point(b,t,-.19),point(b,u,-.19),point(a,u,-.19))
      }
      g.quad(M.drip,point(a,0,-.19),point(b,0,-.19),point(b,0),point(a,0),[a*w,0,b*w,1])
    }
    if(level>0)for(let k=0;k<rows;k++){
      g.rod(point(1,k/rows,.061),point(1,(k+1)/rows,.061),.104,sage,5,.104,false)
    }
  }
}

function finial(g,bottom){
  g.rod([0,bottom,0],[0,bottom+.9,0],.236,M.bronze,9,.061)
  if(g.level<1)return
  for(let i=0;i<4;i++){
    const y=bottom+i*.173
    g.rod([0,y,0],[0,y+.09,0],.299-.052*i,ochre,8,.166-.029*i)
  }
  g.rod([0,bottom+.79,0],[0,bottom+1.33,0],.111,M.bronze,8,.012)
}

export function tower(batch,letters,s){
  const main=batch.facade(s)
  for(const [j,[y,d,eave]] of [[0,3.77,4.56],[4.42,2.98,8.23],[8.04,2.41,11.87]].entries()){
    const hall=j===0,high=j===2
    const w=d*tan(PI/8),lintel=eave-.61
    for(let i=0;i<8;i++){
      const floor={...s,angle:s.angle+i*PI/4}
      const g=batch.facade(floor)
      g.wall(-w,y-.2,w,eave,d,hall?grey:wood)
      if(g.level<0)continue
      g.wall(-w,y+.1,w,lintel-.31,d+.022,lattice,[0,0,4,3])
      column(g,w,d,y,lintel,.163)
      beam(g,w,lintel,d+.048)
      if(g.level>=1){
        bracket(g,w,lintel,d+.06)
        g.box(0,y-.098,d,w*2,.42,.438,hall?M.stone:sage)
        if(hall){
          window(g,0,y+.241,d+.059,w-.18,2.984)
          if(!i)plaque(g,letters.facade(s),0,3.19,d+.494,2.166,.856,text.tower)
        }else{
          g.box(0,y+.584,d+.145,w*2,.719,.12,wood)
          g.wall(-w,y+.623,w,y+1.278,d+.209,M.fret)
          g.box(0,y+1.29,d+.15,w*2,.1,.156,M.teal)
          if(g.level===2)for(const x of [-.59,0,.59])g.box(x,y+1.32,d+.046,.087,1.73,.094,wood)
        }
      }
    }
    spire(batch,s,8,d+1.047,eave,high?2.76:1.19,high?0:d-1.37,.523)
  }
  finial(main,14.56)
}

export function pavilion(batch,letters,s){
  const main=batch.facade(s)
  spire(batch,s,6,4.46,4.26,3.44,0,.71)
  finial(main,7.69)
  main.rod([0,3.22,0],[0,4.27,0],3.474,wood,6,3.62)
  for(let i=0;i<6;i++){
    const g=batch.facade({...s,angle:s.angle+i*PI/3})
    const d=4.03*cos(PI/6)
    column(g,2.015,d,0,3.59,.214)
    if(g.level<0)continue
    bracket(g,2.015,3.601,d)
    beam(g,2.015,3.72,d)
    if(!i)plaque(g,letters.facade(s),0,2.99,d+.34,1.16,.924,text.phoenix)
  }
  for(const side of [-1,1]){
    const x=side*8.19
    column(main,x,0,0,3.03,.196)
    const a=side*4.03
    for(const sign of [-1,1]){
      const z=2.053*sign
      main.rod([a,3.027,z],[x,3.027,0],.174,wood,6,.174,false)
    }
    const {c,s:sn}=main.frame
    const left={...s,x:s.x+c*side*5.73,z:s.z+sn*side*5.73,angle:s.angle+side*PI/2}
    spire(batch,left,3,1.79,3.341,1.883,0,.62)
  }
}
