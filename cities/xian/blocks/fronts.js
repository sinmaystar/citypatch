import {BAY} from './atlas.js'
import {PAINT,LAMP,SIGN,VERTICAL,WASH} from './glass.js'
import {seed} from './layout.js'
import {display,localName} from './letters.js'
import {point} from './mesh.js'

const {abs,min,max,round,floor}=Math
const red=[0x9a3126,0x512a1d,0x275345,0x8c4723,0x4c281e,0x812b22,0x263740]
const shop=[0x7f211c,0xd9cab1,0x123c41,0x355244,0x2d2924,0x263a56,0x792c1b,0x514238,0xa34024,0x335153]
const lit=[0xffdb99,0xf6f3db,0xffb96c]

function awning(shell,edge,l,r,y,old,color){
  const x=old?.435:.36
  const a=point(edge,l,y,x),b=point(edge,r,y,x)
  const c=point(edge,r,y+.257,.008),d=point(edge,l,y+.257,.008)
  const kind=old?BAY.tiles:BAY.sunshade
  shell.face(a,b,c,d,kind,color,max(1,round((r-l)/2.4)),.33)
  shell.face(a,d,c,b,PAINT,old?0x3e3027:color)
  shell.panel(edge,l,r,y-.12,y,x,PAINT,old?0x39291f:color)
}

function blade(shell,edge,x,y,slot,color,compact){
  const depth=.64
  const [u,,v]=point(edge,x,y,0)
  const right={x:u,z:v,c:-edge.s,s:edge.c}
  const left={x:u,z:v,c:edge.s,s:-edge.c}
  if(compact)shell.panel(edge,x-.067,x+.067,y,y+2.12,depth,PAINT,0x372c28)
  else shell.box(edge,x-.064,x+.064,y,y+2.12,.046,depth,0x372c28)
  shell.sign(right,.07,depth-.025,y+.04,y+2.08,.067,VERTICAL,color,slot)
  shell.sign(left,-depth+.025,-.07,y+.04,y+2.08,.067,VERTICAL,color,slot)
  if(!compact)for(const h of [y+.15,y+1.92])shell.box(edge,x-.03,x+.03,h,h+.07,0,.09,0x443f39)
}

function joinery(shell,edge,a,b,y,h,kind,door,color,q){
  const w=b-a,height=h-y
  const timber=kind==='curio',food=kind==='counter'||kind==='pastry'
  const frame=timber?0x673b29:food?0x523328:0x34332e
  const center=a+w*(door%2?.612:.368)
  if(timber){
    for(let i=1;i<6;i+=2){
      const x=a+w*i/6
      shell.band(edge,x-.038,x+.038,y,h,.024,.111,frame,true)
    }
    shell.band(edge,a,b,y+height*.25,y+height*.275,.01,.166,frame)
    shell.band(edge,a,b,y+height*.76,y+height*.793,.02,.133,0x7a4a2b)
  }else{
    const mullion=door%2?center-w*.19:center+w*.19
    for(const x of [center,mullion])shell.band(edge,x-.029,x+.029,y,h,.02,.107,frame,true)
    shell.band(edge,a,b,y+height*.78,y+height*.802,.018,.126,frame)
    if(food){
      const counter=y+height*.354
      shell.band(edge,a+.025,b-.025,counter-.056,counter,.025,.245,0x8f7b65,true)
      for(let i=1;i<5;i++){
        const x=a+w*i/5
        shell.panel(edge,x-.015,x+.015,y,counter-.056,.074,PAINT,0x3b2820)
      }
    }else{
      const latch=center+.095
      shell.band(edge,latch-.015,latch+.015,y+.8,y+1.34,.03,.16,0xb3ac8d,true)
    }
  }
  if(q>.51&&!food){
    const x=b-.31
    shell.band(edge,x-.103,x+.103,y+1.39,y+1.77,.041,.095,0x3e372e,true)
    shell.panel(edge,x-.092,x+.092,y+1.446,y+1.735,.102,LAMP,0xffe6a8)
    shell.panel(edge,x-.065,x+.065,y+1.514,y+1.548,.106,PAINT,color)
  }
}

function trade(shell,edge,m,base,first,names,slots,compact,close){
  const {x,z,w}=edge
  const old=m.bazaar||m.scholars||m.promenade||m.style==='court'||m.style==='avenue'
  const busy=m.bazaar||m.scholars
  const n=max(1,round(w/(busy?4.78:m.style==='mall'?7.05:5.66)))
  const pitch=w/n
  const signHeight=min(1.12,(first-base)*.26)
  const h=first-signHeight-.15
  const salt=seed(x,z)
  const used=m.assigned??new Set()
  for(let i=0;i<n;i++){
    const r=seed(x+i*12.9,z-.84),q=seed(x+17.64,z-i*32.1)
    const l=pitch*i+.055,end=pitch*(i+1)-.055,center=(l+end)/2
    const measured=names.find(p=>floor(min(.99999,m.reverse?1-p.t:p.t)*n)===i)
    if(!measured&&!busy&&r<.085){
      shell.panel(edge,l,end,base,first,.031,BAY.shutter,0x928e86)
      continue
    }
    const food=m.style!=='office'&&r<.44
    const palette=old&&q>.15?red:shop
    const color=palette[floor(q*palette.length)]
    let text=measured?.name??localName(m,food,(salt+i*.3127+q*.1)%1)
    for(let j=0;j<(m.promenade?18:4)&&!measured&&used.has(text);j++)text=localName(m,food,(r+j*.149)%1)
    used.add(text)
    const slot=slots.get(text),kind=display(text,m,r)
    const door=floor(q*173)
    shell.panel(edge,l,end,base,h,.032,BAY[kind],0xe8ded1,door+1,1,door)
    const front=close?.124:.066
    if(close&&!compact){
      joinery(shell,edge,l,end,base,h,kind,door,color,q)
      shell.band(edge,l,end,h,first-.068,.023,front,0x352b27,true)
      shell.band(edge,l-.075,l+.078,base,h,.01,.102,old?0x5c3429:0xa29888,false)
      shell.panel(edge,l,end,base,base+.156,.08,PAINT,0x433d33)
    }
    shell.sign(edge,l+.039,end-.039,h+.047,first-.12,front+.018,SIGN,color,slot)
    if(close&&(!compact||q<.58)){
      shell.panel(edge,l+.09,end-.09,h-.033,h+.009,front+.017,LAMP,lit[i%3])
      if(r>.57&&first-base>=3.24)awning(shell,edge,l,end,h-.043,old&&r>.73,q>.54?0xa64836:0x34655c)
    }
    if(close&&m.height>5.45&&pitch>3.45&&(busy&&q>.42||!busy&&q>.889)){
      blade(shell,edge,l+.24,h+.26,slot,color,compact)
    }
  }
}

export function loadingBay(shell,edge,base,first,detail){
  const {w}=edge
  if(w<5.1||first<base+3)return
  const n=min(4,max(1,round(w/22)))
  const height=min(4.62,(first-base)*.61)
  const lintel=base+height
  const pitch=w/n
  shell.panel(edge,0,w,base,base+.46,.023,PAINT,0x7e7974)
  for(let i=0;i<n;i++){
    const a=pitch*(i+.42)-1.94,b=a+3.88
    shell.panel(edge,a-.22,b+.22,base,lintel+.22,.042,PAINT,0xccc9ba)
    shell.panel(edge,a,b,base,lintel,.063,BAY.shutter,0xccc7ba)
    if(detail.close)shell.band(edge,a-.38,b+.38,lintel+.16,lintel+.31,0,.54,0x40566b)
    if(detail.close&&!detail.compact){
      for(const x of [a-.122,b+.122]){
        shell.band(edge,x-.084,x+.084,base,base+.88,0,.157,0xd0a54c,true)
        for(let j=0;j<3;j++)shell.panel(edge,x-.084,x+.084,base+j*.32,base+j*.32+.15,.168,PAINT,0x33322b)
      }
    }
  }
}

export function portal(shell,edge,base,first,detail,style,color){
  const c=edge.w*.5
  if(c<4)return
  const span=min(c*.74,style==='office'?5.86:4.24)
  const trim=style==='campus'?0x837367:0x495052
  shell.panel(edge,c-span,c+span,base,first,.04,BAY.hall,color,2)
  for(const x of [c-span,c,c+span]){
    if(detail.close&&!detail.compact)shell.band(edge,x-.124,x+.124,base,first-.18,0,.226,trim,true)
    else shell.panel(edge,x-.124,x+.124,base,first-.18,.087,PAINT,trim)
  }
  shell.band(edge,c-span-.35,c+span+.35,first-.51,first-.186,0,.615,trim,detail.close)
  shell.panel(edge,c-span-.32,c+span+.32,first-.478,first-.427,.632,LAMP,0xffdbb1)
}

export function entrances(shell,edge,base,first,detail,tower,color){
  const {w}=edge,n=min(5,max(1,round(w/(tower?33:22))))
  const width=tower?1.69:1.19
  for(let i=0;i<n;i++){
    const center=w*(i+.5)/n,left=center-width,right=center+width
    const top=first-(tower?.27:.09)
    shell.panel(edge,left,right,base,top,.057,BAY.entry,color)
    if(tower){
      const jamb=0x847164
      for(const a of [left-.22,right]){
        shell.panel(edge,a,a+.22,base,top,.128,BAY.stone,jamb)
      }
      if(detail.close)shell.band(edge,left-.38,right+.38,top,top+.25,0,.584,jamb,true)
      else shell.panel(edge,left-.38,right+.38,top,top+.25,.154,PAINT,jamb)
      shell.panel(edge,left,right,top+.023,top+.083,detail.close?.596:.173,LAMP,0xffce92)
    }
  }
}

// Probe only street-level frontage candidates. Recesses and party walls
// should not acquire a second row of signs behind the street-facing one.
export function storefront(shell,data,edge,f,m,base,first,detail,letters){
  const {w,x,z,c,s}=edge
  if(w<3.05||first-base<2.82||f.bot||m.use==='courtyard'||['shed','parking','museum','dealer'].includes(m.style))return false
  const names=letters.byBuilding.get(f)?.filter(v=>v.i===edge.end)??[]
  if(m.venue&&!names.length)return false
  const campus=m.style==='campus'||m.zone===4
  const market=m.bazaar||m.scholars||m.south
  if(!names.length&&(campus||m.zone>2&&!market||m.outer>1.08&&m.zone===0))return false
  const mx=x+c*w*.5,mz=z+s*w*.5
  if(data.inside(mx-s*.76,mz+c*.76))return false
  const avenue=m.promenade&&m.zone===2&&abs(mx-1526)<114&&s*(mx-1526)>0&&abs(s)>.44
  if(!names.length&&!avenue){
    const business=['mall','office','avenue','gallery'].includes(m.style)
    if(m.style==='office'&&m.r<.55)return false
    const road=data.road(mx-s*2,mz+c*2,m.old||business?35:21,true)
    if(!road||road.f.type===16)return false
    const dx=road.x-mx,dz=road.z-mz
    const outward=c*dz-s*dx
    if(outward<.8||outward<abs(c*dx+s*dz)*.72)return false
    const minor=road.f.type>=19
    if(minor&&!market&&!business&&(m.r<.73||!m.old||!road.f.name))return false
    if(!business&&!market&&!m.old&&(m.r<.48||outward>road.f.h*.5+9))return false
    if(outward>6&&data.inside(mx-s*4,mz+c*4))return false
  }
  trade(shell,edge,m,base,first,names,letters.slots,detail.compact,detail.close)
  return true
}

export function gallery(shell,edge,levels,detail,skin,m){
  const {w}=edge,{top,first,count}=levels
  const lamp=m.r<.42?0xffbe6f:0xffa943
  const height=top-.43
  const timber=m.style==='court'||m.style==='avenue'
  if(w<2.05||!timber)awning(shell,edge,0,w,top-.32,true,0x686563)
  shell.panel(edge,0,w,height-.072,height+.041,.448,LAMP,lamp)
  if(count<2)return
  const {bays}=skin
  const pitch=w/bays
  const clear=height-first
  shell.panel(edge,0,w,first-.088,first+.142,.229,WASH,0x8f391e)
  shell.panel(edge,0,w,first-.1,first-.031,.255,LAMP,lamp)
  for(let i=0;i<bays;i++){
    const x=w<1.54?Math.ceil(edge.arc/3.24)*3.24-edge.arc:i*pitch+.184
    if(x>=w)continue
    shell.panel(edge,x-.162,x+.162,first+.094,height,.215,WASH,0x9a3221)
    if(!detail.close||detail.compact||w<1.54)continue
    const at=height-.372
    shell.band(edge,x-.22,x+.22,at,at+.118,.072,.299,0x74361d)
    shell.band(edge,x-.43,x+.43,at+.118,at+.262,.072,.391,0x903922)
    shell.panel(edge,x-.384,x+.384,at+.155,at+.207,.401,LAMP,lamp)
  }
  for(let i=1;i<count-1;i++){
    const y=first+clear*i/(count-1)
    if(timber&&m.r>.34)awning(shell,edge,0,w,y-.034,true,0x706962)
    shell.panel(edge,0,w,y-.18,y+.145,.228,WASH,0x773624)
    shell.panel(edge,0,w,y-.146,y-.08,timber&&m.r>.34?.449:.242,LAMP,0xffc465)
  }
}

export function eaves(shell,edge,m,top,first,detail,trim){
  const {w}=edge
  const old=m.style==='court'||m.style==='avenue'
  if(old){
    awning(shell,edge,-.055,w+.055,top-.32,true,0x716c63)
    shell.panel(edge,0,w,top-.52,top-.35,.068,PAINT,0x512f1e)
    if(m.style==='avenue'||m.south){
      shell.panel(edge,0,w,top-.452,top-.407,.108,LAMP,0xffbd68)
      if(first<top-2)awning(shell,edge,-.022,w+.022,first-.051,true,0x64625c)
    }
  }else{
    const high=m.style==='office'||m.style==='mall'
    const lower=top-(high?.47:.22)
    if(detail.close&&!detail.compact)shell.band(edge,-.037,w+.037,lower,top+.072,-.07,.135,trim)
    else shell.panel(edge,0,w,lower,top,.042,PAINT,trim)
    if(high||m.style==='tower'){
      const line=high||m.group>.63
      shell.panel(edge,0,w,top-.65,top-.554,.04,line?LAMP:PAINT,m.r>.48?0xffd296:0xa6d5e9)
    }
  }
}

// Small freestanding enclosures on a verge or median rarely have an
// entire retail frontage. Give mapped businesses priority over this guess.
export function cabin(shell,edge,levels,detail){
  const {w,end}=edge,{bottom,top,base}=levels
  shell.panel(edge,0,w,bottom,top,0,BAY.plaster,0xbbbdb5,w*.4,1,0,-1)
  if(detail.level<1||w<1.07||top-base<2.8)return
  shell.panel(edge,0,w,base-.2,base+.43,.018,BAY.stone,0x686d6a,w*.77,1,0,0)
  shell.panel(edge,0,w,top-.47,top-.27,.018,PAINT,0x344f5b)
  shell.band(edge,-.046,w+.046,top-.19,top+.036,0,.12,0x6e7a7e)
  const door=w>3.55&&!(end%4)
  if(door){
    const h=base+2.23
    shell.panel(edge,.29,1.58,base,h,.037,PAINT,0x373e41)
    shell.panel(edge,.36,1.51,base,h-.07,.05,BAY.steel,0x909a9a)
    if(detail.close)shell.band(edge,1.32,1.46,base+.96,base+1.01,.048,.12,0xcdc7aa,true)
  }
  const start=door?1.89:.31,n=max(1,round((w-start)/1.85)),part=(w-start-.19)/n
  if(part<.78)return
  for(let i=0;i<n;i++){
    const a=start+i*part,b=a+part-.14
    shell.panel(edge,a,b,base+1,base+2.22,.023,PAINT,0x494e4d)
    shell.panel(edge,a+.07,b-.07,base+1.1,base+2.15,.032,BAY.vent,0x929c99)
    if(detail.close)shell.band(edge,a-.06,b+.06,base+.98,base+1.07,0,.135,0xa7a59c)
  }
}
