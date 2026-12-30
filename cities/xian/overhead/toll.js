import {legend} from './signs.js'
import {CABIN,CAST,DECK,EDGE,LIGHT,SHEET,STRIPE,VENT} from './finish.js'

const {min}=Math
const gray=0xbfc3bc,green=0x10644c,blue=0x17527b

function booth(m,{u,sill:y,deep,service}){
  m.slab(u,0,1.42,deep*2+2.75,y-.56,y,0xbbb8a5,CAST)
  for(const sign of [-1,1]){
    const v=(deep+.948)*sign
    m.slab(u,v,1.29,.669,y,y+.434,0xf7c333,STRIPE)
    if(m.detail){
      for(const side of [-1,1])m.post(u+side*.46,v,y+.4,y+1.13,.059,0xcab566)
      m.slab(u,v,1.047,.111,y+1.06,y+1.179,0xf6d045,STRIPE)
    }
  }
  if(!service)return
  m.slab(u,0,1.39,2.84,y,y+.953,gray)
  m.slab(u,0,1.32,2.77,y+.953,y+2.209,0x56787f,CABIN)
  m.slab(u,0,1.464,2.91,y+2.209,y+2.512,gray)
  m.slab(u,0,1.63,3.11,y+2.52,y+2.655,blue)
  if(!m.detail)return
  for(const s of [-1,1]){
    m.slab(u+s*.689,0,.079,2.952,y+.86,y+.986,0x555f5e)
    for(const t of [-1,1])m.slab(u+s*.653,t*1.37,.086,.124,y+.89,y+2.23,gray)
    m.slab(u+s*.653,.119,.086,.084,y+.912,y+2.23,0x969f9a)
    const x=u+s*.37,z=s*2.46
    m.slab(x,z,.449,.458,y,y+1.183,0xe6a031)
    m.slab(x,z,.456,.471,y+.648,y+.852,0x353c39)
    m.beam([x+s*.247,y+1.009,z],[x+s*.48,y+4.356,z],.117,0xf1f1dc)
    for(let j=0;j<5;j++)m.slab(x+s*(.271+j*.044),z,.15,.131,y+j*.631+1.35,y+j*.631+1.63,0xbd3929)
    if(!m.close)continue
    m.slab(u-s*.451,z,.286,.273,y,y+1.73,0xdaaa3d)
    m.slab(u-s*.451,z,.318,.333,y+1.68,y+2.133,0x222e35)
    m.facing(u-s*.451,z+s*.173,.199,y+1.798,y+1.971,s,0x6ed999,LIGHT)
    m.slab(u,1.446*s,.63,.11,y+2.243,y+2.449,0x546162,VENT)
    m.slab(u,.996*s,1.31,.084,y+2.175,y+2.23,0xe2e9d6,LIGHT)
  }
}

function signal(m,u,v,y,s,electronic){
  m.slab(u,v,3.191,.288,y-.689,y+.338,0x273333)
  m.slab(u-.432*s,v+s*.139,2.205,.073,y-.62,y+.264,electronic?green:blue)
  legend(m,electronic?'electronic':'manual',u-.432*s,v+.185*s,y-.175,.633,s,0xf9edab,1.92)
  const x=u+1.079*s,z=v+.174*s
  const greenLED=0x39e291
  m.slab(x,z,.126,.057,y-.351,y+.104,greenLED,LIGHT)
  for(const j of [-1,1])m.beam([x,y-.458,z],[x+.256*j,y-.217,z],.096,greenLED,LIGHT,.078)
  if(m.close){
    for(const side of [-1,1])m.slab(u+side*1.122,v,.092,.092,y+.312,y+.687,0x545650)
  }
}

export function plaza(m,q){
  const {w,d,underside:y,eave:top}=q
  const sheet=q.id%3!==1,accent=sheet?green:blue
  m.slab(0,0,w,d,y,top,gray,DECK)
  m.slab(0,0,w+.48,d+.38,top-.34,top+.189,0xc9c8ba,SHEET)
  for(const s of [-1,1]){
    const z=s*d*.5
    m.slab(0,z,w+.48,.68,y-.121,top+.247,0xdad8cb)
    m.slab(0,z+s*.196,w+.565,.346,y-.061,y+.394,accent)
    m.slab(0,z+s*.223,w+.576,.321,y+.372,y+.478,0xc69330,EDGE)
    if(m.level<0)continue
    const label=q.name||'shaanxi'
    const h=min(2.69,w*.09)
    const width=h*((q.name.length||4)+.22)
    m.slab(0,z-s*.33,width+.535,.62,top+.036,top+h+.413,0x53686a,VENT)
    legend(m,label,0,z+s*.084,top+h*.5+.234,h,s,0xf5ebca,width)
    if(!m.detail)continue
    for(let i=0;i<q.lanes.length;i++){
      const u=q.lanes[i]
      signal(m,u,z-s*.825,y-.55,s,i%5!==1)
      for(const v of [1.81,d*.329]){
        m.slab(u,v*s,.546,1.648,y-.098,y+.033,0x63675e)
        m.slab(u,v*s,.437,1.512,y-.112,y-.087,0xe9dfba,LIGHT)
      }
    }
    m.slab(0,z-s*.884,.971*w,.5,y-.249,y+.044,0x8c948d)
    for(const p of q.posts)if(p.v*s>0){
      const edge=Math.min(w/2-.33,Math.abs(p.u))
      const u=Math.sign(p.u)*edge
      m.slab((u+p.u)/2,p.v,Math.abs(u-p.u)+1.26,1.37,y-.471,y+.11,0xa5aaa3,CAST)
      if(m.close){
        m.beam([p.u,y-1.028,p.v],[u,y-.244,p.v+1.931*s],.361,0xadb3b4)
      }
    }
  }
  for(const p of q.booths)booth(m,p)
}
