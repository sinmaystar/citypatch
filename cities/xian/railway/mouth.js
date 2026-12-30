import {METAL,CAST,VENT,STRIPE,LIGHT,DECK,SHEET,LINING} from '../overhead/finish.js'

const chalk=0xbfbeb1,cap=0x969c95,inside=0x66685f

// Reinforced concrete threshold, roof vents and two service walks.
export function mouth(m,q){
  const {w,low,u,r,underside:h,top,span}=q
  const length=w-low,x=(low+w)*.5
  m.slab(x,0,length,r*2,h,top,0x888a80,CAST)
  m.slab((low+u)*.5,0,u-low,r*2-.42,-2.7,h,0x202320,CAST)
  m.slab(u,0,.037,2*r-.684,-.7,h,0x090b0c,LINING)
  for(const side of [-1,1]){
    const v=side*(r-.19)
    m.slab(x,v,length,.38,-2.7,h,0xaaa998,CAST)
    m.slab(x,v,length+.36,.475,h-.289,top+.147,chalk)
    m.slab(low+.13,v,.31,.419,-2.7,h,cap,CAST)
    m.slab(w-.121,v,.493,.474,-2.3,h,chalk,CAST)
    if(m.level<0)continue
    m.slab(x,side*(r-.031),length+.32,.19,top+.142,top+.22,cap)
    m.slab(x,side*(r+.001),length,.055,h-.46,h-.29,0x62645c)
    m.slab(w+.069,v,.149,.442,-.2,q.grade+2.08,0xe6b54e,STRIPE)
    m.slab((w+u)*.5,side*(r-.409),w-u,.076,-.3,h,inside,LINING)
    m.slab((w+u)*.5,side*(r-.531),w-u,.272,q.grade+.25,q.grade+.46,cap,DECK)
    m.slab(w-2.89,v,.31,.46,-1.96,h-.27,cap,CAST)
    if(!m.detail)continue
    for(let i=1;i<=4;i++){
      const a=low+length*i/5
      m.slab(a,v,.374,.452,-2.22,h-.289,0xacae9c,CAST)
      m.slab(a+.227,side*r,.051,.025,-1.82,h-.493,0x84857c)
    }
    // A maintenance grille behind the front parapet.
    m.slab(x-6.66,side*r*.461,9.16,2.28,top-.032,top+.21,cap,SHEET)
    m.slab(x-6.66,side*r*.461,8.88,2.05,top+.202,top+.247,0x494e4a,VENT)
    for(let i=0;i<=4;i++){
      const a=u+1.53+i*3.19
      m.slab(a,side*(r-.515),.237,.218,q.grade+.398,h,0x686f6c,METAL)
      m.slab(a,side*(r-.645),.68,.084,q.grade+3.12,q.grade+3.22,0xe5d5a6,LIGHT)
      m.beam([a,h-.091,side*(r-.49)],[a,h-.159,side*.01],.132,0x666b67)
    }
    const c=side*span*.5
    m.slab(w+.29,c,.126,1.073,h+.138,top-.121,0x363c3b)
    m.slab(w+.382,c,.086,.357,h+.35,h+.49,0xebb759,LIGHT)
    if(m.close)for(let j=0;j<3;j++){
      const y=q.grade+.694+j*.248
      m.slab((u+w)*.5,side*(r-.629),w-u,.054,y,y+.068,0x454743)
    }
  }
  m.slab(w,0,.58,r*2+.19,h-.23,top+.024,chalk)
  m.slab(w+.28,0,.17,r*2+.26,top-.12,top+.17,cap)
  m.slab(low,0,.36,r*2-.026,-2.71,top+.04,0x969689,CAST)
  if(m.detail)m.slab(x,0,length,2*r-.52,top-.002,top+.029,0x8e9189,SHEET)
}
