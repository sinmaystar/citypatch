import {deck,signs,vault} from './plan.js'
import {PANEL,BOARD,POSTER} from './finishes.js'

const blue=0x101f3b,gold=0xff9138,frame=0x43474c

// The paired floor signs repeat at each island. Large hanging screens
// serve alternate aisles. The gate suffix is on the viewer's right
// from both entrances, while the arrow always points to the same side.
function label(m,n,x,z,h,y,dir,sign){
  const w=(n<10?.51:1.01)*h
  m.type(n,x-dir*.198*h,z,w,y,h,dir,gold)
  m.type(sign>0?'A':'B',x+dir*w*.5,z,.39*h,y-.11*h,.75*h,dir,gold)
}

export function wayfinder(m,{x,z,sign,number}){
  m.slab(x,z,1.84,.33,deck,deck+3.57,frame,PANEL)
  for(const dir of signs){
    const v=z+dir*.181,y=deck+3.2
    m.facing(x,v,1.814,y-.33,y+.33,dir,blue,BOARD)
    m.type(sign===dir?'right':'left',x+sign*.772,v+dir*.017,.246,y,.213,dir)
    m.type('gate',x-sign*.591,v+dir*.017,.492,y+.06,.169,dir)
    m.type('gateEn',x-sign*.591,v+dir*.017,.369,y-.103,.113,dir)
    for(const [i,n] of number.entries()){
      const a=x+sign*.142+dir*(2*i+1-number.length)*.236
      label(m,n,a,v+dir*.017,.289,y,dir,sign)
    }
    if(!m.detail)continue
    m.facing(x,v,1.826,deck+.34,deck+2.81,dir,0x8e1d22,BOARD)
    m.type('journey',x,v+dir*.015,1.38,deck+2.48,.211,dir,0xffebce)
    m.facing(x,v+dir*.016,1.789,deck+1.21,deck+2.12,dir,0xffffff,POSTER)
    m.type('north',x,v+dir*.016,.82,deck+.79,.244,dir,0xffebce)
  }
}

// Camera fit to the 12A/13A, 8A/9A and 4A/5A signs. The screen above
// the seats spans 11.18 by 4.78 m including the dark check-in strip.
export function hanging(m,{x,z,sign,number}){
  const y=deck+9.03
  m.slab(x,z,11.18,.267,y,y+4.78,blue,BOARD)
  for(const side of signs){
    const u=x+side*4.21
    m.slab(u,z,.076,.076,y+4.77,vault(m.site,u,z)-3.1,frame)
  }
  for(const dir of signs){
    const u=x+sign*4.79,v=z+dir*.154
    for(const [i,n] of number.entries())label(m,n,u,v,.896,y+3.99-i*1.12,dir,sign)
    m.type('gate',u,v,.975,y+1.36,.387,dir,gold)
    m.type('gateEn',u,v,.84,y+1.05,.206,dir,gold)
    m.type(sign===dir?'right':'left',u,v,.751,y+2.074,.678,dir,gold)
    m.facing(x-sign*.785,v,9.49,y+.049,y+4.72,dir,0xffffff,POSTER)
    m.facing(u,v,1.579,y+.049,y+.818,dir,0xe8e5d6,BOARD)
    m.type('north',u,v+dir*.024,1.212,y+.43,.338,dir,blue)
  }
}
