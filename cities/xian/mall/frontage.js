import {frame,side,cap} from '../zhonglou/architecture.js'
import {M,room} from './material.js'
import {ground,west,court,east} from './layout.js'
import {letters,poster,write} from './art.js'
import words from './inscriptions.json' with {type:'json'}

const {abs,min,max,floor,round,ceil,PI,cos,sin}=Math
const red=0xfa2720
const front=(batch,f,y)=>frame(batch,f.x,y,f.z,f.angle)
const onArc=f=>f.x< -13.625&&f.z>4017&&f.x>=-31.625

function portico(m,g,f,upper){
 const w=f.span,l=w/2,corner=f.link,h=upper?3.54:f.h
 const d=upper?1.1:corner?.8:3.58
 m.box(0,h,.15,w+.28,.34,.84,M.charcoal)
 for(const s of [-1,1])m.box(s*(l-.065),0,.018,.18,h,.56,M.alloy)
 if(m.level<1)return
 if(!upper){
  const v=f.depth,a=l+.48
  m.quad(M.street,[-a,0,-.12],[a,0,-.12],[a,f.low-ground,v],[-a,f.low-ground,v])
  for(const x of [-a,a]){
   m.quad(M.pale,[x,-1.27,-.12],[x,-1.27,v],[x,f.low-ground,v],[x,0,-.12])
  }
 }else m.box(0,-.48,.15,w,.48,.66,M.street)
 if(m.level<2){
  m.wall(-l,0,l,h,0,M.display,[0,0,3,1])
  return
 }
 for(const s of [-1,1]){
  const u=s*(l-.45)
  g.wall(u-.36,.06,u+.36,h-.1,0,M.glass)
  m.box(u-s*.36,0,0,.057,h,.093,M.alloy)
  m.box(u,.12,0,.74,.091,.086,M.alloy)
  const pull=u-.29*s
  m.box(pull,1.05,.08,.036,.59,.038,M.satin)
  for(const y of [1.079,1.554])m.box(pull,y,.04,.047,.043,.088,M.satin)
  m.wall(u-.34,1.18,u+.34,1.294,.011,M.lacquer)
  write(m,'saga',u,1.201,.021,.268,.074,0xffe8d2,1.23)
  m.box(u,.04,-.22,.68,.065,.37,M.charcoal)
 }
 m.box(0,.012,-.89,w-.18,.012,1.6,M.tread)
 for(const v of [-1.641,-.141])m.floor(-l+.097,v-.036,l-.097,v+.036,.028,M.steel)
 const stamp=min(l-.391,1.36)
 m.floor(-stamp,-1.162,stamp,-.617,.032,letters(words.mark,0xe6caa2,.74))
 m.box(0,h-.316,.018,w-.284,.151,.274,M.satin)
 m.box(0,h-.362,.119,.313,.136,.168,M.charcoal)
 m.wall(-.031,h-.329,.031,h-.296,.206,M.red)
 m.box(0,h-.17,d/2,w+.7,.31,d+.13,M.charcoal)
 m.box(0,h-.18,d,w+.75,.064,.083,M.amber)
 m.floor(-l,.09,l,d-.12,h-.176,M.satin)
 if(!corner){
  for(const v of [.587,1.813,3.039])m.floor(-l,v-.014,l,v+.014,h-.18,M.charcoal)
  for(let j=0;j<5;j++){
   const u=w*(j/4-.5)
   m.rod([u,h+.044,d-.35],[u,h+1.36,.04],.038,M.alloy,5)
   m.box(u,h-.215,d/2,.044,.075,d-.06,M.white)
  }
 }
 m.box(0,h+.13,d-.105,w+.25,.9,.2,M.jamb)
 write(m,upper?'bridge':'mark',0,h+.269,d+.004,min(w-.28,4.3),.624,0xffe5cc)
 write(m,'back',0,h+.249,-.314,-2.58,.51)
}

function aisle(f,m,g){
 const l=f.span/2
 m.wall(-l,-1.29,l,.27,0,M.jamb)
 m.wall(-l,.254,l,.343,0,M.alloy)
 if(m.level<2||f.z<3914||f.x>170){
  m.wall(-l,.27,l,4.7,0,M.display,[0,0,max(1,f.span/1.72),1])
  return
 }
 const n=max(1,round(f.span/2.16))
 const w=f.span/n
 g.wall(-l,.34,l,4.67,0,M.skylight)
 for(let i=0;i<n;i++){
  const u=-l+i*w
  m.box(u,.26,.021,.083,4.45,.21,M.alloy)
  m.wall(u+.013,.36,u+.095,4.69,.131,M.charcoal)
  if((i+floor(f.x))%4===0&&w>1.28){
   m.box(u+w/2,.39,.09,w-.11,3.79,.36,M.jamb)
   m.wall(u+.12,.53,u+w-.12,4.03,.281,poster(abs(i+round(f.z))%7))
  }
 }
 m.box(0,3.47,.08,f.span,.084,.12,M.alloy)
 m.box(0,4.38,.15,f.span,.22,.39,M.charcoal)
 m.box(0,4.42,.29,f.span,.1,.17,M.white)
}

function lightbox(m,x,y,w,h,index){
 m.box(x,y,.335,w+.4,h+.4,.49,M.charcoal)
 m.wall(x-w/2,y+.12,x+w/2,y+h+.26,.594,poster(index,1.08))
 if(m.level>=0){
  for(const s of [-1,1])m.box(x+s*(w/2+.12),y+.087,.62,.084,h+.18,.083,M.alloy)
  m.box(x,y+.05,.63,w,.075,.071,M.white)
 }
}

// The long elevation beside Xiaozhai East Road has dark rainscreen
// panels between the entrances and a recessed grille at the top.
function southWall(m,f,top){
 const w=f.span,l=w/2
 const stop=33.31
 const n=max(1,round(w/1.65)),step=w/n
 const height=(stop-5.49)/10
 if(!f.entry){
  for(let i=0;i<n;i++){
   const u=i*step-l
   for(let j=0;j<10;j++){
    const v=5.49+j*height
    const mark=abs(round(61*f.x+31*i+73*j+18*sin(3*i+j)))%53
    const ochre=mark<3
    if(!ochre&&m.level<2)continue
    const tint=ochre?M.ochre:M.panel
    const shade=.63+mark*.006
    m.wall(u+.021,v+.026,u+step-.021,v+height-.026,.094,tint,undefined,
     [shade,shade,shade+.045,shade+.045])
   }
  }
 }
 if(w>18){
  const count=w>32?2:1
  for(let j=0;j<count;j++){
   const u=w*((j+.5)/count-.5)
   lightbox(m,u,8.51,count===2?9.5:8.69,13.74,abs(round(f.x+2*j))%7)
  }
 }
 m.wall(-l,stop,l,36.21,.104,M.vent)
 m.wall(-l,stop,l,stop+.24,.144,M.charcoal)
 m.wall(-l,36.21,l,top+.93,.158,M.panel)
 if(m.level<0)return
 m.box(0,4.64,.417,w,.638,1.09,M.charcoal)
 m.box(0,5.22,.65,w,.105,.746,M.bay)
 m.box(0,stop+.031,.237,w,.145,.39,M.panel)
 m.box(0,36.08,.237,w,.163,.386,M.alloy)
 const bays=ceil(w/5.43)
 for(let j=0;j<bays;j++){
  const u=w*j/bays-l
  m.box(u,stop,.203,.313,2.93,.263,M.panel)
  m.wall(u+.311,33.67,u+w/bays-.291,33.748,.207,M.amber)
  if(m.level<1)continue
  m.box(u,top+1.26,-.123,.083,.975,.083,M.charcoal)
  if(j%2===1){
   m.box(u,top+2.02,-.13,.113,.719,.119,M.charcoal)
   m.box(u,top+2.55,-.156,.565,.28,.237,M.charcoal)
   m.wall(u-.252,top+2.59,u+.252,top+2.79,-.024,M.alloy)
  }
 }
 if(m.level>=1)for(const a of [1.59,2.13]){
  m.box(0,top+a,-.123,w,.068,.068,M.charcoal)
 }
}

// The west curtain wall runs continuously from the street past the
// podium roof. Join the two skins there without overlapping them.
function westTower(x,z){
 return x<=-31.625&&z>3948.75&&z<4017
}

// Keep the outer skin clear of the floor edges. Short returns close
// the corners without widening the panels into their neighbours.
function outerGlass(m,l,start,end,tint,uv,shade){
 const depth=.068
 if(tint===M.curve){
  m.wall(-l-.014,start,l+.014,end,depth,tint,uv,shade)
  return
 }
 m.wall(-l,start,l,end,depth,tint,uv,shade)
 for(const u of [-l,l]){
  m.quad(M.charcoal,[u,start,0],[u,start,depth],[u,end,depth],[u,end,0])
 }
}

function curtain(m,w,start,end,tint,office=false){
 const n=max(1,round(w/1.51)),l=w/2,step=w/n
 const base=office?start:0,rows=office?13:19,height=(end-base)/rows
 const shade=office?undefined:[.435,.435,1,1]
 outerGlass(m,l,start,end,tint,[0,(start-base)/height,n,rows],shade)
 if(m.level<1||tint===M.reveal)return
 const lowest=office?4:10
 for(let j=1;j<n;j+=7){
  const left=-l+step*j+.066,right=left+step-.132
  for(let i=rows-3-j%4;i>=lowest;i-=4){
   const y=base+i*height
   m.quad(tint,[left,y,.43],[right,y,.43],[right,y+height-.039,.103],[left,y+height-.039,.103])
   m.box((left+right)/2,y,.421,right-left,.084,.085,M.charcoal)
  }
 }
}

// Projecting bay immediately north of the curved screen.
function westBay(m,top,high){
 const row=top/19
 m.wall(-.84,7*row,.49,9*row,.104,M.ochre)
 m.wall(-2.57,4.57,2.94,7*row,.156,M.returnGlass,[0,0,5,3])
 if(m.level<0)return
 for(let i=0;i<=5;i++){
  m.box(-2.57+i*1.102,4.57,.193,.113,7*row-4.57,.118,M.bronze)
 }
 for(let i=0;i<=3;i++){
  const y=4.57+i*(7*row-4.57)/3
  m.box(.185,y,.192,5.66,.116,.127,M.bronze)
 }
 const pane=(high-top)/13
 for(const y of [top+pane,top+3*pane]){
  m.wall(-2.97,y-.91,2.97,y,.104,M.bay,[0,0,4,1])
 }
 m.wall(-2.97,top+pane,2.97,top+pane+.93,.104,M.opal)
 for(const x of [-2.97,2.03]){
  m.wall(x,top+3*pane,x+.94,top+4*pane,.104,M.opal)
 }
}

function facade(batch,glazing,f,site){
 const m=front(batch,f,ground),g=front(glazing,f,ground)
 const l=f.span/2,top=site.roof-ground
 const curve=onArc(f)
 const south=f.z>4033&&f.x>=-13.625&&f.x<=158
 const corner=curve||f.x>158
 const blue=corner||f.x< -25&&f.z>3940||f.entry
 const commercial=f.x< -30
 if(f.entry){
  portico(m,g,f,false)
  if(f.link)portico(front(batch,f,site.floors[3].y),front(glazing,f,site.floors[3].y),f,true)
 }else aisle(f,m,g)
 const n=max(1,round(f.span/1.67)),rise=site.floors[3].y-ground
 const start=f.entry?f.h:4.48
 if(westTower(f.x,f.z)){
  curtain(m,f.span,start,top,f.angle===PI/2?M.curtain:M.reveal)
  if(f.x===-34.875&&f.z>4005)westBay(m,top,site.high-ground)
  if(f.x===-31.625&&f.z>4011.75){
   m.wall(-l,start,-l+f.span/4,site.high-ground,.104,M.reveal,[0,0,1,32])
  }
  return
 }
 const tone=curve?M.curve:blue?M.bay:south?(m.level<2?M.panel:M.charcoal):commercial?M.pearl:M.stone
 function skin(a,b){
  const shade=[.716,.716,1,1]
  if(curve){
   const column=round((f.x+f.z-3985)/1.67)
   outerGlass(m,l,a,b,tone,[column,a/2.4,column+n,b/2.4],shade)
  }else m.wall(-l,a,l,b,0,tone,[0,a/3.6,n,b/3.6],shade)
 }
 if(f.link){
  skin(start,rise)
  skin(rise+3.54,top+1.26)
 }else skin(start,top+1.26)
 m.wall(-l,top+.93,l,top+1.26,.13,M.charcoal)
 m.wall(-l,top+.844,l,top+.933,.135,M.amber)
 if(m.level< -1)return
 if(south){
  southWall(m,f,top)
  return
 }
 if(curve){
  if(!f.link)m.wall(-l,rise+2.76,l,rise+3.81,.17,M.bay)
  if(m.level>=0){
   m.box(0,top+1.23,0,f.span+.08,.1,.55,M.panel)
   if(m.level>=1){
    m.box(-l,top+1.24,-.094,.069,.99,.073,M.charcoal)
    m.box(0,top+2.18,-.094,f.span+.04,.068,.067,M.charcoal)
   }
   if(!f.link)m.box(0,4.51,.22,f.span,.253,.748,M.charcoal)
  }
  return
 }
 const band=(y,h,v,c)=>m.wall(-l,y,l,y+h,v,c)
 if(!f.link){
  band(4.72,.55,.106,M.charcoal)
  band(5.27,.088,.112,M.white)
 }
 band(34.63,1.03,.159,M.vent)
 band(35.71,.14,.19,M.amber)
 if(blue){
  for(let j=1;j<8;j++){
   const y=rise+j*4.88
   band(y-.38,.34,.068,M.charcoal)
   band(y-.05,.066,.104,j%2?M.alloy:M.amber)
  }
 }else{
  const count=max(1,round(f.span/4.28))
  for(let j=0;j<count;j++){
   const a=-l+j*f.span/count,b=a+f.span/count
   if(b-a>1.1){
    m.wall(a+.17,35.88,b-.17,38.85,.034,M.vent)
    m.wall(a+.21,36.21,b-.21,36.28,.047,M.amber)
   }
  }
  if(commercial&&f.span>8){
   const ads=round(f.span/14.4)
   for(let j=0;j<ads;j++){
    const x=(j+.5)*f.span/ads-l
    lightbox(m,x,7.36,min(16,f.span/ads-1.16),21.4,abs(round(f.x+2*j))%7)
   }
  }else if(f.span>4.1){
   for(let j=0;j<6;j++){
    const a=6.42+j*4.88
    m.wall(-l+.42,a,l-.42,a+2.69,.039,M.bay,[0,0,n,1])
    band(a-.13,.143,.12,M.charcoal)
   }
  }
 }
 if(m.level<0)return
 m.box(0,top+1.23,0,f.span+.08,.1,.55,M.alloy)
 if(!f.entry){
  m.box(0,4.49,.37,f.span,.237,.96,M.charcoal)
  m.floor(-l,.23,l,.81,4.475,M.white)
 }
 if(blue||commercial){
  const count=blue?n:max(1,round(f.span/5.2))
  for(let j=0;j<count;j++){
   const u=-l+j*f.span/count
   if(f.link&&j>0)continue
   m.box(u,5.51,.134,.108,29.1,.24,blue?M.alloy:M.stone)
   if(f.entry||corner||j%3===0)m.wall(u-.025,9.42,u+.025,34.45,.263,M.white)
  }
 }
}

function heading(batch,x,z,a,w){
 const m=frame(batch,x,ground,z,a)
 m.box(0,30.43,.43,w+1.58,3.84,.42,M.charcoal)
 if(m.level>=0){
  m.box(0,30.44,.666,w+1.67,.11,.08,M.alloy)
  m.box(0,34.17,.666,w+1.67,.11,.08,M.alloy)
 }
 write(m,'mall',0,30.98,.69,w,2.61,0xff5143,1.73)
}

function arcCampaign(batch,walls){
 const arc=walls.filter(onArc)
 const length=arc.reduce((s,f)=>s+f.span,0)
 let u=0
 for(const f of arc){
  const m=front(batch,f,ground)
  const l=f.span/2,v=u+f.span/length
  m.wall(-l,37.81,l,41.13,.356,M.vent)
  m.wall(-l-.11,25.14,l+.11,37.84,.426,poster(14,1.04),[u,0,v,1])
  for(const y of [24.85,37.84])m.wall(-l-.134,y,l+.134,y+.287,.459,M.alloy)
  if(m.level>=0){
   if(u===0)m.box(-l,24.87,.24,.266,13.22,.54,M.alloy)
   if(f===arc.at(-1))m.box(l,24.87,.24,.266,13.22,.54,M.alloy)
   if(f.link)lightbox(m,0,11.94,3.124,6.149,2)
   for(const s of [-1,1]){
    const x=s*l*.58
    m.box(x,37.84,.52,.043,.573,.058,M.charcoal)
    m.box(x,38.21,.607,.358,.15,.268,M.charcoal)
    m.wall(x-.135,38.24,x+.135,38.33,.744,M.cove)
   }
  }
  u=v
 }
}

function offices(batch,site){
 const {crown,roof,high}=site
 const world=frame(batch,0,0,0)
 for(let i=0;i<crown.length;i++){
  const a=crown[i],b=crown[(i+1)%crown.length]
  const m=side(batch,0,...a,...b),l=m.span/2
  const n=max(1,round(m.span/1.39))
  const south=a[1]===4017&&b[1]===4017
  const glazed=south||westTower((a[0]+b[0])/2,(a[1]+b[1])/2)
  if(glazed){
   const tint=south?M.returnGlass:a[1]===b[1]?M.reveal:M.curtain
   curtain(m,m.span,roof,high,tint,true)
  }else m.wall(-l,roof-.03,l,high,0,M.office,[0,0,n,8])
  m.box(0,high-.33,0,m.span,.43,.46,M.charcoal)
  m.wall(-l,high-.69,l,high-.47,.131,M.rose)
  if(!glazed&&batch.level>=0){
   for(let j=0;j<n;j++){
    const u=-l+m.span*j/n
    m.wall(u-.057,roof,u+.057,high-.66,.12,M.alloy)
   }
   for(let j=1;j<=7;j++)m.wall(-l,roof+3.4*j-.12,l,roof+3.4*j+.071,.1,M.charcoal)
   if(m.span>19)for(let j=0;j<2;j++){
    const y=roof+1.7+j*12.3
    m.beam(-l,y,l,y+9.36,.16,.11,.078,M.cool)
    m.beam(-l,y+9.36,l,y,.16,.11,.078,M.cool)
   }
  }
 }
 cap(world,crown,high,M.top)
 if(batch.level>=0){
  world.box(-19.73,high,3966,11.93,3.11,16,M.stone)
  world.box(-19.73,high+3.1,3966,12.48,.13,16.46,M.charcoal)
  world.box(-19.73,high,3992,9.41,1.39,16,M.vent)
 }
 const sign=frame(batch,-20.75,0,4017)
 sign.box(0,high-6.48,.28,21.8,5,.23,M.charcoal)
 write(sign,'saga',0,high-6,.44,17.56,4.1,red,2.34)
}

const whiteSteel=room(0xeaf8fa,.16)
const graphite=room(0x293747,.37)

function outlets(m,span){
 const count=round(span/5.7)
 for(let j=0;j<count;j++){
  const u=((j+.5)/count-.5)*span
  m.wall(u-.511,-1.019,u+.511,-.551,.177,M.vent)
  for(const d of [-1,1]){
   const x=u+d*1.14
   m.rod([x,-.798,.162],[x,-.798,.248],.22,whiteSteel,10,.189)
   m.rod([x,-.798,.249],[x,-.798,.263],.142,graphite,10)
  }
 }
}

function skylight(m,g,hole,y){
 const [l,t,r,b]=hole
 const nx=ceil((r-l)/3.45),nz=ceil((b-t)/3.25)
 if(m.level<2)g=m
 g.floor(l,t,r,b,y,m.level<2?M.bay:M.skylight,[0,0,nx,nz])
 if(m.level<0)return
 for(let i=0;i<=nx;i++)m.box(l+(r-l)*i/nx,y-.42,(b+t)/2,.19,.47,b-t+.28,M.ivory)
 for(let i=0;i<=nz;i++){
  const z=t+(b-t)*i/nz
  m.box((l+r)/2,y-.24,z,r-l+.23,.28,.174,M.ivory)
 }
 if(m.level<2)return
 const mid=(r+l)*.5
 const length=b-t
 for(let i=0;i<nx;i++){
  const x=l+(r-l)*(i+.5)/nx
  m.box(x,y-.146,(b+t)/2,.082,.191,length,M.steel)
 }
 for(let j=0;j<nz;j++){
  const z=t+length*(j+.5)/nz
  m.box(mid,y-.154,z,r-l,.19,.084,M.steel)
 }
 if(hole===west){
  for(const x of [l,r])for(const z of [t,b]){
   m.rod([x,y-.462,z],[mid,y-1.388,(b+t)/2],.202,graphite,6,.224,false)
  }
  m.rod([l,y-.759,t],[r,y-1.668,b],.162,M.brass,5,.194,false)
 }
 if(hole===court){
  for(const [x,a] of [[l,-PI/2],[r,PI/2]]){
   const panel=frame(m.batch,x,y,(t+b)/2,a)
   panel.box(0,-1.225,0,length,1.019,.33,whiteSteel)
   panel.box(0,-1.273,0,length,.078,.409,M.steel)
   outlets(panel,length)
  }
  for(let i=0;i<nx;i++){
   const x=l+(r-l)*(i+.5)/nx
   for(let j=1;j<nz;j+=2){
    const z=t+length*j/nz
    m.rod([x,y-.236,z],[x,y-.511,z],.097,whiteSteel,6,.117,false)
    m.rod([x,y-.51,z],[x,y-.524,z],.086,M.white,6)
   }
  }
 }
 for(const z of [t,b]){
  m.box((l+r)/2,y-1.57,z,r-l,.26,.32,M.ivory)
  for(let i=0;i<nx;i++){
   const x=l+i*(r-l)/nx
   for(const s of [-1,1])m.rod([x+(r-l)/nx*.5,y-1.51,z],[x+(1+s)*.5*(r-l)/nx,y-.2,z],.074,M.ivory,5,.074,false)
  }
 }
}

function plantRoom(m,{x,z,w,d,y,h}){
 m.box(x,y,z,w,h-y,d,M.stone)
 m.box(x,h-.23,z,w+.43,.23,d+.35,M.charcoal)
 if(m.level<0)return
 for(const sign of [-1,1])m.wall(x-w/2+.28,y+.26,x+w/2-.28,h-.46,z+sign*(d/2+.033),M.vent)
 const n=round(w/3.4)
 for(let i=0;i<n;i++){
  const u=x+w*((i+.5)/n-.5)
  m.rod([u,h,z],[u,h+.31,z],1.38,M.alloy,10)
  m.rod([u,h+.31,z],[u,h+.37,z],1.22,M.charcoal,10)
  if(m.level<1)continue
  for(let j=0;j<7;j++){
   const a=j*PI*2/7,c=cos(a),s=sin(a)
   m.quad(M.alloy,[u,h+.4,z],[u+.87*c,h+.435,z+.87*s],
    [u+1.15*c,h+.433,z+1.15*s],[u+c*.91-s*.25,h+.414,z+s*.25+c*.25])
  }
 }
}

export function frontage(batch,glazing,site){
 for(const f of site.walls)facade(batch,glazing,f,site)
 heading(batch,79.5,4036.25,0,26.37)
 heading(batch,-31.625,3978,PI/2,28)
 arcCampaign(batch,site.walls)
 offices(batch,site)
 const m=frame(batch,0,0,0),g=frame(glazing,0,0,0)
 for(const hole of [west,court,east])skylight(m,g,hole,site.roof)
 for(const p of site.plant)if(p.kind==='vent')plantRoom(m,p)
}
