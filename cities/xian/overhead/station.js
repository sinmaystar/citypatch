import {METAL,CAST,GLASS,VENT,DECK,LIGHT,EDGE} from './finish.js'
import {galleries} from './gallery.js'
import {legend} from './signs.js'
import {shelter} from './roof.js'
import {platforms} from './platform.js'

const colors=[0x277baf,,,0xd497be,,0xaec62c,,,,,0x628092,,,,0x00a69f]
const {round,max,min}=Math
const shell=0xd0d1cb

function hall(m,q,accent){
  const {w,d,track,underside:y}=q
  const hi=track-.12,h=hi-y
  const deep=h>=3.1
  const inset=deep?.84:.095
  m.slab(0,0,w,d,y,y+.68,0xb5b2a5,CAST)
  m.slab(0,0,w-inset,d-inset,y+.68,hi,deep?0x627278:0xb4afa1,deep?GLASS:CAST)
  if(deep){
    m.slab(0,0,w+.05,d+.05,y+.46,y+1.06,0xa0a9a8)
    m.slab(0,0,w+.04,d+.04,hi-.58,hi+.15,0xbcbeb9)
    m.slab(0,0,w+.16,d+.16,y+.79,y+.986,accent,EDGE)
    for(const s of [-1,1]){
      const end=s*(w*.5-.365)
      if(m.level>=0){
        m.slab(end,0,.105,d-.84,hi-1.13,hi-.804,0x464f4d,VENT)
        m.slab(end,0,.116,d-.84,y+1.06,y+1.49,0x404845)
      }
      if(!m.detail)continue
      const n=max(3,round(w/8.33))
      for(let k=0;k<=n;k++){
        const x=(k/n-.5)*(w-1.22)
        m.slab(x,s*(d*.5-.18),.81,.57,y+.76,hi-.51,shell)
        if(k%4===2||k===1)m.slab(x,s*(d*.5-.16),2.56,.51,y+1.07,hi-.6,0x4d5451,VENT)
      }
    }
  }
  if(!m.detail)return
  for(const sign of [-1,1]){
    const v=sign*(d*.5-.73)
    m.slab(0,v,w-.25,.72,y-.64,y+.074,0xaaa89c,CAST)
    m.slab(0,v-sign*.432,w-.23,.158,y-.469,y-.281,0x656c67,DECK)
    const x=(w*.5-.41)*sign
    m.slab(x,0,.86,d-.48,y-.62,y+.016,0x9c9e95,CAST)
    if(m.close){
      for(const beam of q.beams){
        m.slab(beam.u,v,.07,1.53,y-.683,y-.62,0x6b716e)
        m.slab(beam.u+.7,v-sign*1.62,.194,1.54,y-1.018,y-.944,0xf6e6b7,LIGHT)
      }
    }
  }
  const runs=max(3,round(d/4.32))
  for(let j=0;j<runs;j++){
    const v=((j+.5)/runs-.5)*d
    m.slab(0,v,w-1.06,.71,y-.36,y+.09,0x878980,DECK)
    m.slab(0,v,w-1.13,.86,y-.46,y-.37,0x797c73,DECK)
    if(!m.close)continue
    const pitch=max(4,round(w/5.85))
    for(let i=0;i<pitch;i++){
      const x=((i+.5)/pitch-.5)*w
      m.slab(x,v-.7,.074,1.13,y-.349,y-.274,0x69716f)
      m.slab(x,v-1.07,.076,.051,y-.28,y+.038,0x505554)
    }
    for(const z of [v-.73,v-.914])m.slab(0,z,w-1.36,.116,y-.298,y-.182,0x4a5656)
  }
}

function fascia(m,q,s,accent){
  const {w,d,eave,track,platform:y}=q
  const z=d*.5*s
  const low=y+.09,top=eave-.3
  const small=q.line===0
  const n=max(3,round(w/(small?5.55:7.73)))
  const trim=q.line===5?0x9b9588:0xadb4b5
  m.slab(0,z-s*.19,w,.235,track-.18,top,0x546d79,GLASS)
  m.slab(0,z,w+.095,.441,track-.12,low+.28,shell)
  m.slab(0,z,w+.12,.51,low+.014,low+.193,accent,EDGE)
  m.slab(0,z,w+.14,.53,top-.78,eave+.018,shell)
  if(m.level<0)return
  m.slab(0,z+s*.093,w+.16,.42,top-.78,top-.62,0x657072)
  m.slab(0,z+s*.056,w-.18,.24,y+.43,y+.552,trim)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.72)
    const span=i===0||i===n?.75:.255
    m.slab(x,z,span,.442,low+.18,top-.44,trim)
    if(!m.detail||i===n)continue
    if(!small&&(i%6===2||i%6===4)){
      m.slab(x+w*.5/n,z,1.877,.372,y+.31,top-.62,0x4c5655,VENT)
    }else{
      m.slab(x+w*.5/n,z,.071,.18,y+.49,top-.73,shell)
    }
    if(m.close&&i%3!==0){
      for(const side of [-1,1]){
        const mid=x+w*.5/n
        m.beam([mid,top-.758,z+s*.19],[mid+side*1.62,top-1.587,z+s*.082],.061,shell)
      }
    }
  }
  const h=small?1.04:1.35
  const labelWidth=(q.name.length+.38)*h*.835
  const aw=labelWidth+h*1.92
  const signY=low+.87
  for(const x of small?[0]:[-w*.309,w*.309]){
    m.slab(x,z+s*.304,aw,.376,signY-h*.677,signY+h*.69,0xe2e1d8)
    m.slab(x,z+s*.51,aw-.079,.104,signY-h*.589,signY+h*.62,0x244455)
    m.slab(x,z+s*.536,aw-.1,.119,signY-h*.616,signY-h*.496,accent,EDGE)
    legend(m,q.name,x,z+s*.584,signY,h,s,0xfff8e6,labelWidth)
    if(!m.close)continue
    for(const j of [-1,1])m.slab(x+j*aw*.396,z+s*.219,.139,.31,low-.25,signY+h*.746,0x616c6a)
  }
  if(!m.detail)return
  const x=small?w*.297:0
  const height=small?.751:1.065
  m.slab(x,z+s*.29,4.85*height,.19,top-.95-height,top-.86,0xdadbd1)
  legend(m,small?'shuttle':'metro',x,z+s*.412,top-.91-height*.5,height,s,0xac2e38)
}

export function station(m,q){
  const accent=colors[q.line]
  galleries(m,q,accent)
  hall(m,q,accent)
  if(q.gallery){
    const h=q.gallery
    m.slab(0,0,q.w,q.d,h,h+.52,0xc6c6bc,CAST)
    for(const s of [-1,1]){
      const x=s*(q.w/2-.162),z=s*q.d/2
      m.slab(x,0,.29,q.d,h+.52,q.eave-.87,0x526c79,GLASS)
      m.slab(x,0,.51,q.d,h,h+.61,shell)
      m.slab(0,z,q.w+.16,.63,h,h+.77,shell)
      m.slab(0,z,q.w+.12,.68,h+.09,h+.28,accent,EDGE)
      if(m.detail)for(let i=-5;i<=5;i++){
        m.slab(x,i*q.d/11,.38,.135,h+.53,q.eave-.84,0xa1a6a4)
      }
    }
  }
  for(const s of [-1,1])fascia(m,q,s,accent)
  platforms(m,q,accent)
  shelter(m,q)
  if(m.level<0)return
  for(const s of [-1,1]){
    const x=(q.w/2+.118)*s,top=q.eave-1.37
    const floor=q.track
    for(const j of [-1,1]){
      const v=(q.d/2-.314)*j
      m.slab(x,v,.553,.678,floor-.28,top+.24,shell,METAL)
      if(m.detail){
        m.slab(x,v,.634,.692,floor+1.01,floor+1.34,accent,EDGE)
        m.beam([x,floor+3.51,v],[x,top+.35,v-j*min(q.line===10?.719:1.43,q.d*.057)],.163,0xabb2ae)
      }
    }
  }
}
