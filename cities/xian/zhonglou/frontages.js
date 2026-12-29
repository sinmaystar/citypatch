import {P,paint} from './material.js'
import {eachWall,frame,shell,plantRoom,storefront,tablet,drumRoof,lantern} from './architecture.js'

const {PI,round,max,min}=Math
const rust=paint(0xa65f39,.5,0,.44)
const rail=paint(0x614b35,.12,0,.38)
const eave=paint(0xf5c66d,1.66,1)

function band(m,y,h,v,d,finish){
 m.box(0,y,v,m.span+.11,h,d,finish)
}
function floors(m,halfWidth,bays,y,h,rows,tinted=false,recessed=true){
 const pitch=2*halfWidth/bays
 for(let j=0;j<rows;j++){
  const top=y+(j+1)*h
  for(let i=0;i<bays;i++){
   const w=pitch*(tinted?(i%3===1?.78:.43):.61)
   const x=pitch*(i+.5)-halfWidth
   const a=x-w/2,b=x+w/2
   const sill=top-h+.86
   if(recessed&&m.level>=0)m.wall(a-.12,sill-.09,b+.12,top-.44,.035,P.shadow)
   const lane=round(2*m.frame.site.x)+i*3
   m.wall(a,sill,b,top-.54,.055,P.window,[lane,j,lane+(w>2?3:2),j+1],[.93,.93,.46,.46])
   if(!recessed||m.level<1)continue
   m.wall(a-.11,sill-.118,b+.11,sill,.22,P.ash)
   m.floor(a-.11,.06,b+.11,.22,sill,P.cream)
   if(m.level<2)continue
   m.quad(P.dark,[a,top-.54,.06],[b,top-.54,.06],[b,top-.45,.18],[a,top-.45,.18])
   for(const u of [a,b])m.quad(P.granite,[u,sill,.061],[u,sill,.17],[u,top-.46,.17],[u,top-.54,.061])
   m.wall(a,top-1.096,b,top-1.047,.113,P.steel)
  }
 }
}
function veranda(m,w,y,h,n){
 const u=w/n
 m.wall(-w/2,y,w/2,y+h,.048,P.window,[0,0,n*3,1],[.88,.88,.35,.35])
 for(let i=0;i<=n;i++){
  const x=u*i-w/2
  m.box(x,y,.38,.42,h,.78,P.sconce)
  if(m.level>0){
   m.box(x,y-.03,.44,.64,.45,.92,P.dark)
   m.box(x,y+h-.28,.31,.83,.28,.99,P.granite)
   m.box(x,y+h-.31,.86,.52,.06,.22,P.strip)
  }
 }
 if(m.level>1){
  m.box(0,y+1,.53,w,.071,.083,rail)
  for(let i=1;i<n*9;i++)m.wall(u*i/9-w/2-.027,y,u*i/9-w/2+.027,y+1,.53,rail)
 }
 band(m,y-.46,.51,.27,1.1,eave)
 band(m,y+h,.3,.26,1.5,P.sconce)
 band(m,y+h+.27,.25,.28,2.1,P.dark)
 band(m,y-.06,.08,.84,.09,P.strip)
 band(m,y+h+.047,.094,1.02,.14,P.lamp)
}

function lobby(m,g,w,h,site){
 const amber=paint(0x986745,.87,3,.53)
 const head=h-1.28
 m.wall(-w*.5,-1,w*.5,h,.02,P.wood)
 for(let j=-5;j<=5;j++){
  const x=j*2.06
  m.wall(x-1,-.38,x+1,head,.043,amber,[j,0,j+1,1])
  if(g)g.wall(x-.96,0,x+.96,head,.39,P.glass)
  m.box(x-1.03,-.54,.34,.098,head+.54,.16,P.brass)
  if(m.level<1)continue
  if(Math.abs(j)>1){
   m.wall(x-.99,.08,x+.99,.63,.06,P.dark)
   m.wall(x-.99,2.75,x+.99,3.12,.113,P.lattice)
   m.wall(x-.85,3.75,x+.85,3.82,.078,P.lamp)
   if(j%2===0){
    m.wall(x-.49,1,x+.49,2.54,.089,P.vase)
    m.box(x,.29,.15,1.21,.73,.26,P.wood)
   }
   continue
  }
  m.box(x,0,.36,.091,3.16,.15,P.steel)
  for(const dir of [-1,1]){
   m.box(x+dir*.166,.93,.448,.047,.77,.081,P.gold)
   m.box(x+dir*.495,.67,.443,.907,.113,.051,P.brass)
  }
 }
 m.box(0,3.26,.47,6.39,.89,.31,P.dark)
 tablet(m,'bell',0,3.46,.642,5.19,.45,0xffeab7,3.4)
 m.box(0,head,.28,w-.6,h-head,.58,P.wood)
 m.box(0,head-.07,.46,w-.57,.17,.25,P.brass)
 const {landing}=site
 const apron=(left,right,v,h,p)=>m.quad(p,[left,h+landing(v),v],[right,h+landing(v),v],
  [right,h+landing(0),0],[left,h+landing(0),0])
 apron(-6,6,5.6,0,P.granite)
 apron(-3.13,3.13,5.14,.019,P.lacquer)
 m.wall(-6,-.42,6,landing(5.6),5.6,P.dark)
 for(const dir of [-1,1]){
  const u=dir*6
  m.quad(P.dark,[u,-.42,5.6],[u,-.42,0],[u,landing(0),0],[u,landing(5.6),5.6])
  apron(2.9*dir,2.97*dir,5.14,.026,P.gold)
 }
 if(m.level>=1)for(const x of site.posts){
  for(let i=0;i<3;i++){
   const z=1.18+i*1.79,y=landing(z)
   m.rod([x,y,z],[x,y+.07,z],.193,P.dark,8)
   m.rod([x,y+.06,z],[x,y+1.06,z],.046,P.brass,6)
   m.rod([x,y+1.02,z],[x,y+1.12,z],.078,P.gold,6)
   if(i===2)break
   for(let j=0;j<4;j++){
    const knot=k=>[x,landing(z+k*1.79/4)+.98-.19*Math.sin(Math.PI*k/4),z+k*1.79/4]
    m.rod(knot(j),knot(j+1),.031,P.lacquer,4,.031,false)
   }
  }
 }
 for(const dir of [-1,1]){
  const x=dir*w*.47
  m.box(x,-1,.6,1.17,h+1.48,1.34,P.sconce)
  m.box(x,-.58,.79,1.51,1.55,1.54,P.granite)
  m.box(x,h-.35,.81,1.56,.51,1.62,P.sandstone)
 }
 const awning=h-.88
 m.box(0,awning,2.65,w*.89,.36,5.5,P.dark)
 m.box(0,awning+.35,2.69,w*.9,.1,5.6,P.brass)
 m.box(0,awning+.16,5.42,w*.89,.076,.084,P.lamp)
 for(let i=-4;i<=4;i++){
  const u=i*w*.093
  m.box(u,awning-.07,2.72,.12,.1,5.55,P.wood)
  if(m.level>=1)m.box(u,awning-.092,4.98,.28,.034,.24,P.white)
 }
 m.box(0,h-.53,5.36,7.61,1,.27,P.wood)
 tablet(m,'hotel',0,h-.51,5.51,6.2,.93,0xf7ce73,3.8)
}
function hotel(batch,glass,site){
 const h=site.h
 shell(batch,site,P.ivory)
 if(batch.level< -1)return
 eachWall(batch,site,(m,w,i)=>{
  if(w<5)return
  const front=i>=19&&i<=25
  const center=i===22
  const height=front?5.6:4.75
  if(!front){
   floors(m,w/2,max(1,round(w/3.65)),height,3.24,6,false,false)
   return
  }
  const g=glass?.facade(m.frame.site)
  if(center)lobby(m,g,w,height,site)
  else {
   if(i===25||i===19){
    const list=i===25?['tea','lemon','coffee']:['jewelry','milk','gem']
    for(let j=0;j<3;j++)storefront(m,g,w*(j-1)/3,0,w/3,-.36,5.52,list[j],j===0?0x883225:0x3c3027,j)
   }else if(i===20||i===24){
    const names=i===20?['craft','jewelry','milk']:['tea','silk','art']
    names.forEach((id,k)=>storefront(m,g,(k-1)*w/3,0,w/3,-.17,5.5,id,[0x423226,0x593129,0x392c26][k],k))
   }else storefront(m,g,0,0,w,-.36,5.52,null,0x4d433c,i)
  }
  if(i===21||i===23){
   m.wall(-w*.36,height,w*.36,h-.9,.051,P.window,[0,0,3,6])
   return
  }
  const n=round(w/4)
  floors(m,w*.483,n,height,2.914,6,true)
  for(let j=0;j<=6;j++){
   const y=height+j*2.914
   band(m,y-.36,.45,.13,.39,P.ivory)
   band(m,y-.395,.058,.334,.064,j%2?P.strip:P.lamp)
  }
  veranda(m,w,h-3.25,2.94,n)
  if(!center&&m.level>0){
   for(const dir of [-1,1]){
    const x=(w*.5-2.04)*dir
    m.box(x,height,.16,2.97,17.55,.42,P.stone)
    m.wall(x-1.17,height+.36,x+1.17,h-3.61,.384,P.window,[0,0,2,6])
    m.box(x,height+.23,.44,.12,17.5,.14,rust)
   }
  }
 })
 const m=batch.facade(site)
 plantRoom(m,-24,-15,h,12,5.5,1.86)
 plantRoom(m,25,-14,h,8.8,4.4,2.44)
 plantRoom(m,2,-17,h,7,3.9,2)
 for(const dir of [-1,1]){
  m.box(36*dir,h,-11.4,9.8,2.4,7.65,P.ash)
  m.wall(36*dir-4.86,h+.24,36*dir+4.86,h+2.15,-7.54,P.window,[0,0,5,1])
  m.box(36*dir,h+2.42,-11.55,11.65,.29,9.65,P.cream)
  m.box(36*dir,h+2.69,-11.55,12,.12,9.9,P.dark)
 }
 if(batch.level<0)return
 for(let i=-4;i<=4;i++){
  const x=2.6*i
  m.rod([x,h,-1.2],[x,h+5.27,-1.2],.055,rail,5)
  m.rod([x,h,-5.6],[x,h+5.08,-1.2],.057,rail,5)
 }
 m.box(0,h+1.81,-1.2,22,.072,.08,rail)
 tablet(m,'hotel',0,h+3.13,-1.074,20.1,3.51,0xffcf42,4.31)
 tablet(m,'bell',0,h+1.8,-1.032,21.12,1.03,0xffd250,4.65)
}

function arch(m,g,x,v,w,y,height,i){
 const r=w/2
 const foot=y+height-r
 const count=m.level>=2?14:8
 m.wall(x-r,y,x+r,foot,v,P.window,[i*2,0,i*2+2,1])
 if(m.level>=1){
  if(i%2===0)m.wall(x-.74,.27,x+.74,foot-.11,v+.043,P.stamp)
  else{
   for(const side of [-1,1]){
    const u=x+.14*side
    m.box(u,.87,v+.125,.039,.63,.09,P.gold)
    m.box(x+(r*.5)*side,.74,v+.121,r-.11,.087,.06,P.brass)
   }
  }
  g.wall(x-r,y,x+r,foot,v+.138,P.glass)
 }
 for(let i=0;i<count;i++){
  const point=(u,r,offset=0)=>[x+Math.cos(PI*u/count)*r,foot+Math.sin(PI*u/count)*r,v+offset]
  const a=point(i,r),b=point(i+1,r)
  m.quad(P.glass,[x,foot,v],a,b,b)
  m.quad(i%2?P.stone:P.ash,point(i,r,.24),point(i+1,r,.24),point(i+1,r+.32,.24),point(i,r+.32,.24))
  m.quad(P.dark,a,b,point(i+1,r,.24),point(i,r,.24))
 }
 for(const dir of [-1,1])m.box(x+dir*(r+.16),y,v+.11,.32,foot-y,.24,P.sconce)
 if(m.level>=1){
  m.box(x,i%2?y:foot,v+.156,.09,i%2?height:r,.09,P.brass)
  m.box(x,foot-.12,v+.036,w,.09,.105,P.aluminum)
 }
}
function postOffice(batch,glass,site){
 const h=site.h
 shell(batch,site,P.stone)
 if(batch.level< -1)return
 eachWall(batch,site,(m,w,i)=>{
  if(w<6)return
  const facade=i===0||i===2||i===5
  if(!facade){
   floors(m,w*.48,round(w/3.7),1,3.3,6,false,false)
   return
  }
  const bays=i===2?5:7
  const dx=(w-1.2)/bays
  const g=glass?.facade(m.frame.site)
  for(let j=0;j<bays;j++){
   const x=(j-(bays-1)*.5)*dx
   arch(m,g,x,.045,dx-.78,-.53,5.56,j+(bays===5?1:0))
   if(m.level>0)m.box(x,4.95,.51,.61,.128,.3,P.lamp)
  }
  band(m,5.24,.39,.25,.76,P.dark)
  band(m,5.61,.16,.31,.81,P.stone)
  floors(m,w/2-.62,bays,5.86,3.69,3)
  for(let j=0;j<=bays;j++){
   const x=(j-bays*.5)*dx
   m.box(x,5.81,.19,.57,11.26,.51,P.ash)
   m.box(x,5.87,.46,.86,.44,.79,P.granite)
   m.box(x,16.44,.33,.9,.51,.84,eave)
   if(m.level>0){
    m.box(x,6.38,.57,.51,.061,.13,P.lamp)
    m.box(x,16.24,.63,.44,.08,.16,P.strip)
    m.wall(x-.286,6.46,x+.286,16.39,.454,P.sconce,undefined,[1,1,.36,.36])
   }
  }
  veranda(m,w,h-4.03,3.76,bays)
  if(i===2){
   m.box(0,5.15,.66,w-.41,2.98,.61,P.dark)
   tablet(m,'post',0,6.26,.991,8.54,1.81,0xe6ece8,3.95)
   tablet(m,'china',0,5.41,.991,8.33,.73,0xefede9,2.83)
  }else {
   m.box(0,4.825,.64,14.04,1.44,.32,P.enamel)
   tablet(m,i===0?'letters':'bank',0,4.97,.824,i===0?7.16:11.48,1.07,0xece2bc,2.62)
  }
 })
 const m=batch.facade(site)
 if(batch.level>0)for(const x of [-9.72,9.72]){
  for(const [y,r,k,paint] of [[-.33,.345,.47,P.steel],[.14,.3,.98,P.enamel],[1.12,.34,.093,P.gold],[1.219,.38,.11,P.enamel]]){
   m.rod([x,y,1.74],[x,y+k,1.74],r,paint,14)
  }
  m.box(x,.935,2.04,.33,.06,.055,P.shadow)
  tablet(m,'post',x,.65,2.057,.426,.116,0xf8db79,.81)
 }
 plantRoom(m,-21,-16,h,12,5,1.72)
 plantRoom(m,24,-17,h,7,5.1,1.2)
 for(const x of [-34,34]){
  m.box(x,h,-11,7.4,2.12,8.31,P.ash)
  m.wall(x-3.5,h+.47,x+3.5,h+1.82,-6.824,P.window,[0,0,6,1])
  m.box(x,h+2.14,-11,9.72,.38,10.6,P.steel)
 }
}
function carvedBay(m,x,w,y){
 const left=x+.21,right=x+w-.21
 m.wall(left,y+.28,right,y+.94,.651,P.lattice)
 m.wall(left,y+.92,right,y+1.02,.694,P.brass)
 m.wall(left,y+2.93,right,y+3.48,.529,P.lattice)
 if(m.level<2)return
 for(const t of [.25,.5,.75]){
  const a=x+w*t
  m.wall(a-.055,y+1.02,a+.055,y+2.97,.378,P.walnut)
 }
 for(const side of [-1,1]){
  const a=x+w*.5+side*(w*.5-.18),b=a-side*.639
  m.beam(a,y+2.87,b,y+3.51,.768,.121,.21,P.wood)
  m.wall(a,y+3.26,b,y+3.51,.79,P.frieze)
  m.wall(a-.13,y+.39,a+.13,y+.489,.758,P.gold)
 }
}
function shops(batch,glass,site){
 const {id,h}=site
 const east=id==='east',north=id==='north'
 const modern=east||north
 const classic=id==='wenbao'||id==='dumplings'
 const mat=modern?P.ivory:classic?P.brick:P.ash
 shell(batch,site,mat,-2,id==='cafe'?h-.96:h)
 if(batch.level< -1)return
 eachWall(batch,site,(m,w,i)=>{
  if(w<4.3)return
  const g=glass?.facade(m.frame.site)
  if(modern){
   floors(m,w*.5,round(w/3.87),4.3,(h-4.83)/4,4,false,i<2||north&&i===7)
   band(m,h-.51,.45,.34,1.15,P.granite)
   band(m,h-.08,.06,.94,.076,P.strip)
   if(i===0||east&&i===1||north&&i===7){
    storefront(m,g,0,0,w,-.48,4.96,i===0?(east?'inn':'chicken'):null,east?0x493527:0x973328)
    if(i!==0)return
    for(let j=0;j<4;j++){
     const y=4.44+j*(h-4.83)/4
     m.box(w*.3,y,1.29,w*.4,.19,2.7,P.ivory)
     m.box(w*.3,y+.88,2.61,w*.4,.12,.17,P.cream)
     if(m.level>0)for(let k=0;k<=20;k++){
      const u=w*(.1+.02*k)
      m.wall(u-.052,y+.17,u+.052,y+.92,2.61,P.stone)
     }
    }
   }
   return
  }
  if(classic){
   const front=i===0||id==='wenbao'&&i===1||id==='dumplings'&&i===2
   if(!front){floors(m,w*.46,round(w/4),1.45,3.25,4,false,false);return}
   for(let j=0;j<2;j++){
    const count=round(w/4.4),step=w/count,y=5.4+j*4.34
    m.wall(-w/2,y,w/2,y+3.67,.04,P.window,[0,0,3*count,1])
    for(let k=0;k<=count;k++){
     const x=(k-count/2)*step
     m.box(x,y-.12,.49,.4,3.92,.46,P.lacquer)
     if(m.level>0&&k<count)carvedBay(m,x,step,y)
    }
    band(m,y-.08,.35,.63,1.62,P.wood)
    band(m,y+3.58,.23,.44,1.86,P.lacquer)
    m.quad(P.tile,[-w/2,y+3.61,1.56],[w/2,y+3.61,1.56],[w/2,y+4.22,0],[-w/2,y+4.22,0],[0,0,w*3,4])
    band(m,y+3.57,.083,1.54,.1,P.strip)
   }
   if(m.level>=0){
    m.wall(-w/2,14.02,w/2,h-.3,.069,P.walnut)
    m.wall(-w/2,14.31,w/2,h-.52,.092,P.lattice,[0,0,w*.28,1])
   }
   const ids=id==='wenbao'?i===0?['workshop','art','porcelain']:['antique','craft','lemon','mutton']:i===0?['dumplings','innEast','snow']:['coffee']
   ids.forEach((name,k)=>{
    const span=w/ids.length,x=-w*.5+span*(k+.5)
    storefront(m,g,x,.02,span,-.43,5.52,name,k%2?0x453527:0x5b2017,k)
    if(m.level>0){
     for(const dir of [-1,1])lantern(m,x+dir*span*.39,3.72,1.18,.51,5.34)
     if(name==='dumplings'||name==='mutton'||name==='antique'){
      const plaque=name==='dumplings'?8.34:6.51
      m.box(x,3.66,.52,plaque,.12,.24,P.brass)
      m.box(x,3.74,.53,plaque,1.46,.19,P.wood)
      m.wall(x-plaque*.48,3.87,x+plaque*.48,5.09,.651,P.void)
      tablet(m,name,x,3.89,.689,plaque-.56,1.17,0xffcb7c,3.48)
     }
    }
   })
   drumRoof(m,0,h-.35,-6,w-.4,12,3.13,2.12)
   return
  }
  const frontage={cafe:[2,4,1],tea:[0],juice:[1],arcade:[4,7,8],kiosk:[0,1],ginwa:[0,1,2]}[id]
  if(!frontage?.includes(i))return
  const names={cafe:'cafe',tea:'tea',juice:'plum',arcade:'burger',ginwa:'ginwa'}
  storefront(m,g,0,.012,w,-.58,min(5.16,h),i===frontage[0]?names[id]:null,id==='cafe'?0x204d38:id==='arcade'?0x723423:0x322a20,i)
  band(m,h-.57,.47,.32,1.72,P.wood)
  band(m,h-.57,.09,1.21,.09,P.strip)
 })
 const m=frame(batch,site.x,site.y,site.z,0)
 if(east||north)plantRoom(m,0,0,h,7.06,4.8,1.86)
 if(site.id==='arcade'){
  drumRoof(m,8,5.48,2,23,12.31,2.31,1.23)
  const cover=frame(batch,-368.5,site.y,-33.26)
  for(const x of [-2,1.7])for(const z of [-2.54,4.56]){
   cover.rod([x,-.6,z],[x,3.61,z],.132,P.aluminum,8)
  }
  for(let i=-5;i<5;i++){
   const y=x=>3.96-x*x*.034
   const x=i*.58,a=x+.58
   cover.quad(P.glass,[x,y(x),-6.42],[a,y(a),-6.42],[a,y(a),6.56],[x,y(x),6.56])
   cover.beam(x,y(x),a,y(a),-6.42,.11,.13,P.steel)
   cover.box(x,y(x)-.085,.06,.087,.11,13.1,P.aluminum)
  }
 }
 if(site.id==='cafe')drumRoof(m,-2,5.91,.02,20.6,9.5,2.02,1.67)
 if(site.id==='kiosk')drumRoof(m,0,site.h-.46,0,site.f.right-site.f.left,site.f.bottom-site.f.top,1.33,.92)
}

export function frontage(batch,glass,site){
 if(site.id==='hotel')hotel(batch,glass,site)
 else if(site.id==='post')postOffice(batch,glass,site)
 else shops(batch,glass,site)
}
