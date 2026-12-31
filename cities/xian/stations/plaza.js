import {signs,ground,banks,bankBase} from './plan.js'
import {STONE,GLASS,LIGHT,AMBER,BOARD,PANEL,SOFFIT,GRILLE,ASPHALT,WOOD,GUIDE,CAR,TYRE,WINDSCREEN} from './finishes.js'
const {cos,sin,PI}=Math
const bronze=0x67574b,ink=0x242a2e,teal=0x187172

export function bench(m,{x,z,y}){
  for(const dir of signs)m.slab(x+dir*1.38,z,.49,.58,y-.16,y+.37,0x8a8580,STONE)
  m.slab(x,z,3.86,.72,y+.33,y+.46,0xbab4a6,STONE)
}

export function balustrade(m){
  const stone=0xd2cbb9
  for(const [x,z,w,d] of banks){
    const u=x+w/2,v=z+d/2,length=w+d,along=d>0
    const slab=(a,w,d,y,h,color)=>m.slab(u+(along?0:a),v+(along?a:0),along?d:w,along?w:d,y,h,color,STONE)
    slab(0,length,.52,bankBase,.23,0x67635c)
    slab(0,length,.61,.17,.32,0xada798)
    slab(0,length,.28,.32,.67,0xc0b9a8)
    slab(0,length,.23,.92,1.04,stone)
    const n=Math.round(length/2.78)
    for(let j=0;j<=n;j++){
      const a=(j/n-.5)*length
      if(!along||j>0&&j<n){
        slab(a,.345,.345,.31,1.19,stone)
        slab(a,.396,.396,1.16,1.26,0xbeb7a7)
        if(m.detail)slab(a,.49,.49,.27,.46,0xaba497)
      }
      if(!m.detail||j===n)continue
      for(const t of [.3,.5,.7])slab(a+t*length/n,.15,.152,.67,.92,0xc2bbaa)
      if(m.close){
        const mid=a+length/(2*n)
        slab(mid,1.96,.36,.42,.59,0xb3ad9e)
        slab(mid,1.78,.38,.449,.554,0xcac3b3)
        slab(mid,.45,.39,.41,.6,0xaba394)
      }
    }
  }
}

export function bollard(m,{x,z}){
  m.post(x,z,.11,.94,.116,0xabb1af)
  if(!m.detail)return
  m.post(x,z,.128,.19,.161,0x686964)
  m.post(x,z,.74,.811,.12,0xb82b1a)
  m.post(x,z,.93,.99,.119,0xd6d7cf,PANEL,.026)
}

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
    m.type(bus?'coach':'info',x,z+dir*1.33,2.89,y+2.88,.48,dir)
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
  m.slab(x,z,11.95,2.55,y+1.17,y+2.79,0x1e3038,WINDSCREEN)
  m.slab(x,z,11.98,2.55,y+.27,y+.86,tint,CAR)
  if(!m.detail)return
  const front=x+direction*6,back=x-direction*6
  m.slab(x,z,11.99,2.58,y+2.8,y+3.03,tint,CAR)
  if(!m.close)return
  m.slab(x-.62*direction,z,6.7,1.79,y+3.03,y+3.29,0xa9a9a2,GRILLE)
  m.facing(front,z,2.47,y+.71,y+2.79,direction*2,0x24363e,WINDSCREEN)
  m.facing(back,z,1.57,y+.46,y+1.09,-direction*2,0x414948,GRILLE)
  for(const side of signs){
    const sideZ=z+side*1.284
    for(let j=0;j<=7;j++)m.facing(x-5.39+j*1.54,sideZ,.091,y+1.18,y+2.8,side,ink)
    m.facing(front+direction*.01,z+side*.87,.47,y+.58,y+.74,direction*2,0xffdab3,LIGHT)
    m.facing(back,z+side*.87,.42,y+.73,y+1.16,-direction*2,0xde3924,AMBER)
    m.type('stationBus',x+direction*1.32,sideZ,1.1,y+1.026,.277,side,tint)
    m.facing(x,z+side*1.285,11.8,y+2.4,y+2.48,side,ink)
    m.facing(x,z+side*1.285,11.8,y+1.145,y+1.195,side,ink)
    m.facing(x,z+side*1.285,11.8,y+.31,y+.37,side,ink)
    m.facing(x-direction*5.34,z+side*1.285,.98,y+.45,y+1.12,side,ink,GRILLE)
    m.facing(x-direction*4.14,z+side*1.285,1.04,y+2.42,y+2.46,side,0xabaea9)
    m.facing(front+direction*.016,z+side*.89,.073,y+.83,y+2.7,direction*2,ink)
    m.beam([front+direction*.027,y+.82,z+side*.19],[front+direction*.027,y+1.19,z+side*.96],.035,ink)
    m.facing(back-direction*.002,z+side*1.03,.163,y+.48,y+1.16,-direction*2,0xf23627,AMBER)
    m.slab(front,z+side*1.44,.26,.2,y+1.95,y+2.49,ink)
    m.facing(front,z+side*1.34,.37,y+2.43,y+2.54,direction*2,ink)
  }
  for(const u of [4.74,-1.33]){
    const q=x+u*direction
    m.facing(q,z+direction*1.29,1.26,y+.26,y+2.88,direction,ink)
    for(const sign of signs)m.facing(q+.3*sign,z+direction*1.302,.53,y+.47,y+2.72,direction,0x344853,WINDSCREEN)
    m.facing(q,z+direction*1.319,1.24,y+1.21,y+1.47,direction,0x923429)
    m.type(u>0?'boarding':'alight',q,z+direction*1.329,.494,y+1.347,.217,direction)
  }
  m.facing(front+direction*.007,z,1.04,y+.46,y+.67,direction*2,ink,GRILLE)
  m.facing(front+direction*.016,z,.45,y+.36,y+.49,direction*2,0xe4b638)
  m.facing(back-direction*.016,z,.45,y+.36,y+.49,-direction*2,0xe4b638)
  m.facing(back-direction*.016,z,2.2,y+2.29,y+2.8,-direction*2,ink)
  m.type('stationBus',back-direction*.035,z,1.27,y+2.53,.36,-direction*2,0xffb548)
  m.facing(front+direction*.022,z,2.2,y+2.29,y+2.8,direction*2,ink)
  m.type('bus',front+direction*.032,z,1.72,y+2.53,.357,direction*2,0xfdb532)
}

function taxi(m,x,z,y,direction,tint){
  const frame=0xe1dfcf,glass=0x283a44
  if(!m.detail){
    m.slab(x,z,4.61,1.84,y+.27,y+.91,tint,CAR)
    m.slab(x-.13*direction,z,2.65,1.7,y+.88,y+1.41,glass,WINDSCREEN)
    return
  }
  const point=(u,d,h)=>[x+u*direction,y+h,z+d]
  const side=(a,b,c,d)=>m.face(a,b,c,d,CAR,tint)
  for(const s of signs){
    const v=.918*s
    side(point(-2.31,v*.92,.32),point(-1.99,v,.28),point(-1.99,v,.96),point(-2.31,v*.92,.87))
    side(point(-1.99,v,.28),point(1.99,v,.25),point(1.99,v,.807),point(-1.99,v,.96))
    side(point(1.99,v,.25),point(2.31,v*.88,.36),point(2.31,v*.88,.74),point(1.99,v,.807))
    m.face(point(-1.77,v,.95),point(1.38,v,.826),point(.49,.756*s,1.44),point(-.92,.76*s,1.44),WINDSCREEN,glass)
    if(!m.close)continue
    m.face(point(-1.77,v,.95),point(1.38,v,.826),point(1.35,v,.887),point(-1.72,v,1.01),CAR,frame)
    m.face(point(-.23,v,.89),point(-.15,v,.89),point(-.15,.759*s,1.45),point(-.23,.759*s,1.45),CAR,ink)
    m.beam(point(-1.77,v,.95),point(-.92,.76*s,1.44),.082,tint,CAR)
    m.beam(point(1.38,v,.826),point(.49,.756*s,1.44),.077,frame,CAR)
    m.beam(point(.49,.756*s,1.44),point(-.92,.76*s,1.44),.068,tint,CAR)
    m.slab(x+direction*.86,z+1.01*s,.16,.26,y+.91,y+1.019,tint,CAR)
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
    m.face(point(a,-.918,b),point(a,.918,b),point(c,.76,1.44),point(c,-.76,1.44),WINDSCREEN,glass)
  }
  m.flat(x-.21*direction,z,1.42,1.52,y+1.44,frame,CAR)
  m.slab(x+.06*direction,z,.42,.75,y+1.44,y+1.635,0x70d3b2,LIGHT)
  if(!m.close)return
  m.type('taxiEnglish',x+direction*.06,z+.39,.32,y+1.54,.126,1,ink)
  m.type('taxiEnglish',x+direction*.06,z-.39,.32,y+1.54,.126,-1,ink)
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
      if(!m.close)continue
      const tread=(a,t)=>[c+sin(a)*r,y+.027+r*(1-cos(a)),s-dir*t]
      for(let j=-3;j<3;j++){
        const p=j*PI/5,q=(j+1)*PI/5
        m.face(tread(p,.007),tread(q,.007),tread(q,.29),tread(p,.29),CAR,0x151616)
      }
      m.facing(c,s-dir*.29,2*r,y+.022,y+.022+2*r,-dir,0x262628,TYRE)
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

export function guidance(m,{x,side,post:b,offset,guides,door}){
  const old=m.site.id==='old'
  for(const points of guides){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i]
      const dx=u-a,dz=v-b
      const n=side<0?1:old?24:Math.ceil(Math.abs(dz)/4)||1
      const at=(t,r)=>{
        const x=a+dx*t-r*Math.sign(dz),z=b+dz*t+r*Math.sign(dx)
        return [x,ground(m.site,x,z)+.019,z]
      }
      for(let j=0;j<n;j++){
        const start=j/n,end=(j+1)/n
        m.face(at(start,-.24),at(start,.24),at(end,.24),at(end,-.24),GUIDE,0xb99a5c)
      }
      m.flat(u,v,.93,.61,ground(m.site,u,v)+.032,0xc9ac69,GUIDE)
    }
    const [u]=points.at(-1)
    m.flat(u,door+side*1.34,.93,.61,.162,0xc9ac69,GUIDE)
  }
  for(const sign of signs){
    const a=x+sign*offset,base=ground(m.site,a,b)
    m.post(a,b,base-.04,base+4.34,.097,bronze)
    const local=side>0?['bus','central']:['bridge','park']
    const names=['entry','metro',...(old?local:['bus','taxi'])]
    for(const [i,key] of names.entries()){
      const y=base+4.27-i*.52
      m.slab(a,b,3.12,.15,y-.45,y,0x1b3947,BOARD)
      for(const dir of signs){
        const along=key==='entry'||!old&&side>0&&key==='metro'
        const toward=key==='central'||key==='park'
        const east=key==='bus'&&old?sign:1
        const arrow=along||toward?(along===(dir===side)?'ahead':'behind'):east===dir?'right':'left'
        m.type(key,a+.22*dir,b+dir*.09,2.07,y-.22,.387,dir)
        m.type(arrow,a-1.21*dir,b+dir*.09,.35,y-.22,.395,dir,0xffcf75)
      }
    }
  }
}
