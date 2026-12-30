import {box,point,railing,treads} from '../passage/stairs.js'

const pale=0xd1cbc1,stone=0xb5aea6,base=0x777575,shadow=0x5b5952
const steel=0xbec3c2,trim=0x364346,red=0xc82932,bright=0xffecd3

function divider(f,k){
  const {len,rise,depth,count,divider:c}=f
  const run=depth*count/2
  const profile=[
    [0,f.base+.09],[run,f.base+(count/2+.5)*rise],
    [len-run,f.base+(count/2+.5)*rise],[len,f.street+.081]
  ]
  for(let i=1;i<profile.length;i++){
    const [a,y]=profile[i-1],[b,h]=profile[i]
    for(const s of [-1,1]){
      const edge=(t,d)=>point(f,t,c+.084*s,d)
      k.rail.face(0x586669,edge(a,y-.126),edge(b,h-.126),edge(b,h+.33),edge(a,y+.33))
      k.panes.face(steel,edge(a,y+.33),edge(b,h+.33),edge(b,h+.879),edge(a,y+.879))
      k.rail.rod(steel,edge(a,y+.32),edge(b,h+.32),.026,.026,5)
    }
    k.rail.rod(0x1a2526,point(f,a,c,y+.867),point(f,b,c,h+.867),.087,.087,8)
  }
  for(const [t,y] of [[0,f.base],[len,f.street]]){
    k.rail.rod(trim,point(f,t,c,y),point(f,t,c,y+.935),.108,.087,7)
  }
  for(let i=0;i<count;i++){
    const a=f.edge(i),b=f.edge(i+1),y=f.base+(i+1)*rise+.006
    const p=(t,d)=>point(f,t,d,y)
    k.rail.face(0x626b6e,p(a,c+.078),p(b,c+.078),p(b,f.half-.121),p(a,f.half-.121))
    k.rail.face(0xe4ae44,p(a,c+.078),p(a+.026,c+.078),p(a+.026,f.half-.121),p(a,f.half-.121))
  }
}

function finial(f,k,t,c,y){
  const p=(h,u=0,d=0)=>point(f,t+d,c+u,y+h)
  const rod=(a,b,r,s,v=0)=>k.stone.rod(stone,p(a,0,v),p(b,0,v),r,s,7)
  box(k.stone,base,f,t,c,y+.046,.304,.092,.303)
  rod(.09,.145,.147,.119)
  rod(.145,.365,.123,.084,-.019)
  for(const side of [-1,1]){
    k.stone.rod(pale,p(.154,.068*side,.078),p(.285,.068*side,.061),.036,.044)
    k.stone.rod(base,p(.391,.064*side,.021),p(.448,.091*side,.024),.055,.025)
  }
  rod(.303,.389,.114,.134,.014)
  rod(.389,.461,.134,.049,.014)
  box(k.stone,pale,f,t+.109,c,y+.338,.158,.065,.092)
  box(k.stone,shadow,f,t+.147,c,y+.368,.072,.036,.033)
}

function enclosure(f,k,detail,signs){
  const {half,len,street,marker}=f
  const t=len-.28
  box(k.steel,red,f,t,marker,street+1.415,1.6,.298,.14)
  if(detail){
    for(const c of [marker-.62,marker+.62])box(k.steel,trim,f,t,c,street+.608,.063,1.341,.08)
    signs?.sign(f,t+.073,street+1.415,1.59,f.id,undefined,-1,marker)
    signs?.sign(f,t-.073,street+1.415,1.59,f.id,undefined,1,marker)
  }
  for(const side of [-1,1]){
    const c=(half+.154)*side
    const span=(h,w,d,colour)=>box(k.stone,colour,f,len/2,c,street+h,w,d,len+.154)
    span(.125,.316,.68,base)
    span(.646,.187,.39,stone)
    span(.903,.288,.125,pale)
    if(!detail)continue
    span(.416,.254,.072,pale)
    span(.817,.24,.059,base)
    const n=Math.ceil(len/1.76)
    for(let i=0;i<=n;i++){
      const t=i*len/n
      box(k.stone,stone,f,t,c,street+.747,.286,.689,.263)
      if(!i||i===n)finial(f,k,t,c,street+1.042)
      else{
        box(k.stone,pale,f,t,c,street+1.04,.288,.096,.297)
        k.stone.rod(stone,point(f,t,c,street+1.082),point(f,t,c,street+1.201),.134,.039,7)
      }
    }
  }
}

function canopy(f,k,signs,detail){
  const {half,len,street}=f
  const w=half+.33,a=-.31,b=len+.78
  const arc=(t,c)=>point(f,t,c,street+3.39+.365*(1-(c/w)**2))
  const pane=(t,c,y)=>point(f,t,c,street+y)
  const n=detail?Math.ceil(len/2.25):2
  for(const side of [-1,1]){
    const c=side*(half+.101)
    k.panes.face(steel,pane(a,c,.25),pane(b,c,.25),pane(b,c,3.431),pane(a,c,3.431))
    box(k.steel,base,f,len*.5,c,street+.055,.317,.589,len+.66)
    box(k.steel,red,f,len*.5,c,street+.827,.221,1.016,len+.63)
    box(k.steel,trim,f,(a+b)*.5,c,street+3.198,.256,.42,b-a)
    box(k.lamps,bright,f,(a+b)*.5,c-side*.15,street+3.05,.086,.091,b-a-.17)
    for(let i=0;i<=n;i++){
      const t=a+(len+.44-a)*i/n
      box(k.steel,i===n?red:trim,f,t,c,street+1.698,.218,3.427,i===n?.368:.116)
    }
  }
  k.panes.face(steel,pane(a,-w,.34),pane(a,w,.34),pane(a,w,3.39),pane(a,-w,3.39))
  for(let j=0;j<10;j++){
    const c=-w+2*w*j/10,d=c+w/5
    k.panes.face(steel,arc(a,c),arc(a,d),arc(b,d),arc(b,c))
    if(!detail)continue
    k.steel.rod(trim,arc(a,c),arc(b,c),.038,.038,4)
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n
      k.steel.rod(steel,arc(t,c),arc(t,d),.063,.063,4)
    }
  }
  box(k.steel,red,f,b-.111,0,street+3.056,w*2,.991,.305)
  box(k.lamps,bright,f,b-.109,0,street+2.556,5.86,.033,.16)
  signs?.sign(f,b+.046,street+3.04,5.26,f.id,undefined,-1)
}

export function portals(hall,k,signs,level){
  const detail=level===2
  for(const f of hall.stairs){
    const {half,len,street,sign,base}=f
    const w=2*half
    treads(f,{lining:k.stairs,rail:k.rail},detail)
    for(const side of [-1,1]){
      const p=(t,h)=>point(f,t,half*side,h)
      k.stairs.face(0xbcb4a7,p(0,base-.013),p(len,base-.013),p(len,street+.21),p(0,street+.21))
      if(detail)railing(f,side,k.rail,k.light)
    }
    box(k.stairs,0xb7afa3,f,-.128,0,(hall.roof+street+.24)/2,w+.51,street+.24-hall.roof,.256)
    if(level<0)continue
    if(f.covered)canopy(f,k,signs,detail)
    else enclosure(f,k,detail,signs)
    box(k.steel,f.covered?red:stone,f,-.126,0,street+.609,w+.55,.883,.248)
    if(level>0)box(k.steel,trim,f,sign,0,street+.147,w,.63,.211)
    if(!detail)continue
    divider(f,k)
    signs?.sign(f,sign+.109,street+.147,3.326,f.covered?'gate':'metro',2,-1)
    signs?.sign(f,sign-.109,street+.147,3.326,f.id,0)
    box(k.rail,trim,f,-.42,0,hall.roof-.489,3.984,.773,.135)
    for(const c of [-1.261,1.261])box(k.rail,steel,f,-.42,c,hall.roof-.088,.044,.174,.053)
    signs?.sign(f,-.493,hall.roof-.489,3.829,f.id,0)
    const turn=f.id==='A2'?-1:f.id==='D2'?1:0
    signs?.sign(f,-.348,hall.roof-.489,3.829,'way',turn,-1)
  }
}
