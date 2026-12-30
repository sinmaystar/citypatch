import {local} from '../overhead/survey.js'
import {catenary} from './wires.js'
import {depth} from './pairs.js'
import {shuttle,segment} from './guides.js'

const {abs}=Math

function inside(f,span){
  if(!f.stops?.length)return false
  const [x,,z]=span.at((span.a+span.b)*.5,0)
  return f.stops.some(q=>{
    const [u,v]=local(q,x,z)
    return abs(u)<q.w*.5+1.24&&abs(v)<q.d*.5+1.12
  })
}

// Direct fixation on twin plinths. Polished heads, the dark rail web
// and fasteners are separate from the poured track bed.
function plinths(k,span,level){
  const {at,a,b,phase,ribbon}=span
  ribbon(0x827f75,-1.744,0,1.744,0)
  if(!level)return
  ribbon(0x535148,-.33,.007,.33,.007)
  for(const s of [-1,1]){
    const c=s*.7175
    ribbon(0xb1a99a,c-.211,.071,c+.211,.071)
    for(const v of [-1,1]){
      ribbon(0x858174,c+v*.21,.071,c+v*.252,.001)
    }
    ribbon(0x694f3b,c-.084,.082,c+.084,.082)
    ribbon(0x654533,c,.083,c,.153)
    k.ballast.strip(1,0x987861,at(a,c-.038,.153),at(b,c-.038,.153),
      at(b,c+.038,.153),at(a,c+.038,.153))
    if(level!==2)continue
    for(let t=phase(.625);t<b;t+=.625){
      const a=t-.086,d=t+.086
      k.deck.face(0x35322f,at(a,c-.175,.094),at(d,c-.175,.094),
        at(d,c+.175,.094),at(a,c+.175,.094))
      for(const v of [-.121,.121]){
        k.deck.face(0x886651,at(a,c+v-.029,.094),at(t,c+v-.029,.128),
          at(t,c+v+.029,.128),at(a,c+v+.029,.094))
      }
    }
  }
}

function concrete(f,span,level,edges){
  const {ribbon}=span
  const low=-depth(f)
  const trim=f.rapid===3?0x277782:0x798d91
  ribbon(0x767369,-1.12,low,1.12,low)
  for(const s of [-1,1]){
    const out=(s<0?edges&1:edges&2)!==0
    const w=out?2.267:1.743
    ribbon(0xb0aa9b,s*1.12,low,s*1.42,-.41)
    ribbon(0x949187,s*1.42,-.41,s*w,-.246)
    ribbon(0xc5bfad,s*w,-.246,s*w,.002)
    if(!out)continue
    ribbon(0xb9af9d,s*1.74,0,s*w,0)
    ribbon(0xc5bba8,s*w,0,s*w,.684)
    ribbon(0x999892,s*1.858,0,s*1.938,.684)
    ribbon(trim,s*1.938,.684,s*w,.684)
    if(!level)continue
    ribbon(trim,s*(w+.008),.501,s*(w+.008),.686)
    ribbon(0x827f70,s*(w+.007),-.186,s*(w+.007),-.109)
    ribbon(0x666861,s*1.51,.018,s*1.88,.018)
    ribbon(0x939080,s*1.513,.031,s*1.843,.031)
  }
}

export function transitDeck(k,at,part,f,a,b,level,raised){
  if(f.rapid===0){
    const i=part.i/2,left=f.cant?.[i-1]||0,right=f.cant?.[i]||0
    const rail=(t,v)=>at(t,v,-v*(left+(right-left)*t/part.d))
    shuttle(k.deck,segment(k.deck,rail,a,b,part.offset),f,level)
    return
  }
  const span=segment(k.deck,at,a,b,part.offset)
  const station=inside(f,span)
  const hood=f.hoods?.some(q=>{
    const [x,,z]=span.at((a+b)*.5,0)
    return local(q,x,z)[0]<q.w+2.25
  })
  const edges=station||hood?0:f.flanks[part.i/2]
  plinths(k,span,level)
  if(raised)concrete(f,span,level,edges)
  catenary(k,f,span,edges,level,part.offset,station,raised)
}
