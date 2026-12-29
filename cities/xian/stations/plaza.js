import {signs,ground} from './plan.js'
import {STONE,GLASS,LIGHT,AMBER,BOARD,PANEL,SOFFIT,GRILLE,ASPHALT,WOOD,GUIDE,CAR,TYRE} from './finishes.js'
const {cos,sin,PI}=Math
const bronze=0x67574b,ink=0x242a2e,teal=0x187172

export function planter(m,{x,z,w,d,y}){
  m.slab(x,z,w-.18,d-.18,y-.13,y+.44,0x938675,STONE)
  m.slab(x,z,w,d,y+.39,y+.54,0xb1a390,STONE)
  m.flat(x,z,w-.46,d-.46,y+.55,0x565545)
  if(m.detail){
    for(const sign of signs){
      m.slab(x,z+sign*(d*.5-.075),w-.28,.091,y+.31,y+.377,0xffc077,AMBER)
      m.slab(x,z+sign*(d*.5-.172),w-.64,.32,y+.54,y+.61,0x8d5a36,WOOD)
    }
  }
}

export function light(m,{x,z,y,tall}){
  const h=y+(tall?15:5.3)
  m.post(x,z,y-.11,h,tall?.21:.144,0x646466,PANEL,.083)
  m.post(x,z,y-.09,y+.58,tall?.37:.217,0x61594f)
  if(tall){
    m.post(x,z,h-.73,h-.37,.97,0x484a4d,PANEL,1.31)
    m.post(x,z,h-.37,h,.84,0x898786,PANEL,.02)
    for(let i=0;i<8;i++){
      const u=x+cos(PI*i*.25),v=z+sin(PI*i*.25)
      m.slab(u,v,.38,.38,h-.79,h-.61,0xffe4b4,LIGHT)
    }
  }else{
    m.post(x,z,h-1,h,.249,0xffd596,LIGHT,.321)
    m.post(x,z,h,h+.187,.39,bronze,PANEL,.38)
    if(m.detail)for(const side of signs)m.slab(x+.251*side,z,.051,.43,h-.98,h,bronze)
  }
}

export function kiosk(m,{x,z,y,side,bus}){
  m.slab(x,z,6.2,2.5,y-.095,y+2.81,0x746d5b,GLASS)
  m.slab(x,z,6.41,2.63,y+2.61,y+3.16,bus?teal:0x61332a,BOARD)
  for(const dir of signs){
    m.type(bus?'bus':'info',x,z+dir*1.33,2.89,y+2.88,.48,dir)
    m.slab(x+dir*3,z,.16,2.6,y,y+2.75,bronze)
  }
  m.slab(x,z,6.22,2.53,y,y+.75,0x949088,PANEL)
  if(m.detail){
    m.slab(x,z+1.39*side,6.42,.87,y+2.51,y+2.63,0xffefbb,LIGHT)
    for(let i=0;i<7;i++)m.slab(x+i-3,z+side*1.29,.076,.074,y+.74,y+2.5,bronze)
    m.slab(x,z+side*1.38,5.82,.34,y+.85,y+1.07,0x9f9485,STONE)
  }
}

function bus(m,x,z,y,direction,tint){
  const white=0xe1dfd7
  m.slab(x,z,11.91,2.53,y+.36,y+2.93,white,CAR)
  m.slab(x,z,11.95,2.55,y+1.17,y+2.79,0x1e3038,CAR)
  m.slab(x,z,11.98,2.55,y+.27,y+.86,tint,CAR)
  if(!m.detail)return
  const front=x+direction*6,back=x-direction*6
  m.slab(x,z,11.99,2.58,y+2.8,y+3.03,tint,CAR)
  if(!m.close)return
  m.slab(x-.62*direction,z,6.7,1.79,y+3.03,y+3.29,0xa9a9a2,GRILLE)
  m.facing(front,z,2.47,y+.71,y+2.79,direction*2,0x24363e,CAR)
  m.facing(back,z,1.57,y+.46,y+1.09,-direction*2,0x414948,GRILLE)
  for(const side of signs){
    const sideZ=z+side*1.284
    for(let j=0;j<=7;j++)m.facing(x-5.39+j*1.54,sideZ,.091,y+1.18,y+2.8,side,ink)
    m.facing(front+direction*.01,z+side*.87,.47,y+.58,y+.74,direction*2,0xffdab3,LIGHT)
    m.facing(back,z+side*.87,.42,y+.73,y+1.16,-direction*2,0xde3924,AMBER)
    m.type('coach',x,sideZ,1.78,y+1.03,.305,side,tint)
    m.slab(front,z+side*1.44,.26,.2,y+1.95,y+2.49,ink)
    m.facing(front,z+side*1.34,.37,y+2.43,y+2.54,direction*2,ink)
  }
  for(const u of [4.74,-1.33]){
    const q=x+u*direction
    m.facing(q,z+direction*1.29,1.26,y+.26,y+2.88,direction,ink)
    for(const sign of signs)m.facing(q+.3*sign,z+direction*1.302,.53,y+.47,y+2.72,direction,0x344853,CAR)
  }
  m.facing(front+direction*.022,z,2.2,y+2.29,y+2.8,direction*2,ink)
  m.type('bus',front+direction*.032,z,1.72,y+2.53,.357,direction*2,0xfdb532)
}

function taxi(m,x,z,y,direction,tint){
  const frame=0xe1dfcf,glass=0x283a44
  if(!m.detail){
    m.slab(x,z,4.61,1.84,y+.27,y+.91,tint,CAR)
    m.slab(x-.13*direction,z,2.65,1.7,y+.88,y+1.41,glass,CAR)
    return
  }
  const point=(u,d,h)=>[x+u*direction,y+h,z+d]
  const side=(a,b,c,d)=>m.face(a,b,c,d,CAR,tint)
  for(const s of signs){
    const v=.918*s
    side(point(-2.31,v*.92,.32),point(-1.99,v,.28),point(-1.99,v,.96),point(-2.31,v*.92,.87))
    side(point(-1.99,v,.28),point(1.99,v,.25),point(1.99,v,.807),point(-1.99,v,.96))
    side(point(1.99,v,.25),point(2.31,v*.88,.36),point(2.31,v*.88,.74),point(1.99,v,.807))
    m.face(point(-1.77,v,.95),point(1.38,v,.826),point(.49,.756*s,1.44),point(-.92,.76*s,1.44),CAR,glass)
    if(!m.close)continue
    m.face(point(-1.77,v,.95),point(1.38,v,.826),point(1.35,v,.887),point(-1.72,v,1.01),CAR,frame)
    m.face(point(-.23,v,.89),point(-.15,v,.89),point(-.15,.759*s,1.45),point(-.23,.759*s,1.45),CAR,ink)
    m.facing(x,z+v*1.008,3.65,y+.69,y+.78,s,frame,CAR)
    m.facing(x+direction*2.325,z+s*.59,.38,y+.55,y+.699,direction*2,0xffecb4,LIGHT)
    m.facing(x-direction*2.325,z+s*.66,.37,y+.58,y+.739,-direction*2,0xf43a22,AMBER)
    for(const u of [-.86,.14])m.facing(x+direction*u,z+v*1.011,.17,y+.804,y+.839,s,0xb3c0bf)
    m.type('cab',x+direction*.54,z+v*1.015,.94,y+.511,.255,s)
  }
  side(point(-2.31,-.846,.32),point(-2.31,.846,.32),point(-2.31,.846,.87),point(-2.31,-.846,.87))
  side(point(2.31,-.807,.36),point(2.31,.807,.36),point(2.31,.807,.74),point(2.31,-.807,.74))
  side(point(-2.31,-.846,.87),point(-2.31,.846,.87),point(-1.77,.918,.95),point(-1.77,-.918,.95))
  side(point(2.31,-.807,.74),point(2.31,.807,.74),point(1.38,.918,.826),point(1.38,-.918,.826))
  for(const [a,b,c] of [[-1.77,.95,-.92],[1.38,.826,.49]]){
    m.face(point(a,-.918,b),point(a,.918,b),point(c,.76,1.44),point(c,-.76,1.44),CAR,glass)
  }
  m.flat(x-.21*direction,z,1.42,1.52,y+1.44,frame,CAR)
  m.slab(x+.06*direction,z,.42,.75,y+1.44,y+1.635,0x70d3b2,LIGHT)
  if(!m.close)return
  m.facing(x+direction*2.33,z,.65,y+.42,y+.68,2*direction,ink,GRILLE)
  m.facing(x+direction*2.34,z,.395,y+.39,y+.501,2*direction,0x253e6b,CAR)
  m.facing(x-direction*2.33,z,.393,y+.54,y+.67,-2*direction,0x253e6b,CAR)
}

export function rank(m,{x,z,n,side,bus:big}){
  const w=big?12:4.72,d=big?2.53:1.87,r=big?.48:.344
  const pitch=w+1.34
  const body=big?bus:taxi
  const color=big?[teal,0x186aaa,0x30826b]:[0x148574,0x39a38d,0x227c69]
  const corner=(u,v)=>[u,ground(m.site,u,v)+.033,v]
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*pitch,y=ground(m.site,u,z)
    const a=u-pitch/2,b=u+pitch/2
    m.face(corner(a,z+3.4),corner(b,z+3.4),corner(b,z-3.4),corner(a,z-3.4),ASPHALT,0x777777)
    body(m,u,z,y,side,color[(i+1)%3])
    if(!m.detail)continue
    m.flat(u,z+side*1.98,w,.104,y+.064,0xdfdfd6)
    for(const sign of signs)for(const dir of signs){
      const c=u+sign*w*.318,s=z+dir*(d*.5+.028)
      m.facing(c,s,r*2,y+.022,y+.022+r*2,dir,0xaaa9a2,TYRE)
      if(m.close)m.slab(c,z+dir*(d*.5-.194),r*1.37,.32,y+.049,y+r,0x191a1a)
    }
  }
}


export function arcade(m,{x,z}){
  m.slab(x,z,12,78,4.6,5.21,0xb8a884,SOFFIT)
  for(const sign of signs){
    for(let j=0;j<=7;j++){
      const v=z-35+j*10
      m.slab(x+sign*4.8,v,.47,.47,-.12,4.74,0x9d9787,STONE)
      m.slab(x+sign*4.8,v,.72,.73,4.21,4.6,0xdcb681,LIGHT)
    }
    m.beam([x+sign*6,5.19,z-39],[x+sign*6,5.19,z+39],.39,bronze)
  }
  m.flat(x,z,8.99,77.9,5.23,0x7395a2,GLASS)
}

export function ellipse(m,{x,z}){
  const point=(angle,dr)=>{
    const a=69*cos(angle),b=26*sin(angle)
    return [x+(a*.951+b*.309)*dr,.151,z+(b*.951-a*.309)*dr]
  }
  for(let i=0;i<64;i++){
    const a=i*PI/32,b=a+PI/32
    m.face(point(a,1),point(b,1),point(b,.94),point(a,.94),STONE,0x7c7567)
    m.face(point(a,.94),point(b,.94),point(b,.934),point(a,.934),AMBER,0xe6b772)
  }
}

export function guidance(m,{x,z,side}){
  const old=m.site.id==='old',d=old?42:114
  for(const sign of signs){
    const u=x+sign*(old?8.48:13.48)
    m.flat(u,z,.52,d,.147,0xc3a168,GUIDE)
    const a=x+sign*(old?18.56:16.25),b=z+side*(old?7:1)
    m.post(a,b,.13,3.8,.097,bronze)
    for(const [i,key] of ['metro','bus','taxi',old?side>0?'central':'park':'entry'].entries()){
      const y=3.73-i*.52
      m.slab(a,b,2.83,.15,y-.45,y,0x1b3947,BOARD)
      for(const dir of signs)m.type(key,a,b+dir*.09,2.18,y-.22,.387,dir)
    }
  }
}
