import {WALL as W} from './texture.js'
import {Front,station,fits} from './housing.js'
import {contains} from '../../map/data.js'

const {min,max,abs,sin,cos,hypot,round,floor}=Math
const pale=0xe2e2d9,paint=0xd1d7d4,aluminium=0xafbcc1,mullion=0x819399,steel=0x5f7379,service=0xaeb6b3
const officeGlass=[0x9eb9c4,0xaec6d3,0x93b5c4,0xa9c2c8,0xc8cdcd,0xb6c7cb]
const darkGlass=[0x748ea6,0x8ea1b0,0x738d96,0x92adb6,0x939998]
const stone=[0xd5c8b6,0xebe7d7,0xc7b3a1,0xdacfc2,0xc4cbcb]
const at=(c,k)=>((c>>16)*k<<16)+((c>>8&255)*k<<8)+((c&255)*k|0)
const blade=(x,z,a,l,b,d,y,k,c)=>{
 const u=sin(a)*l,v=cos(a)*l
 const p=sin(a+.27)*b,q=cos(a+.27)*b
 const e=sin(a-.27)*b,f=cos(a-.27)*b
 d.quad()
 d.vertex(x+e,y,z+f,0,0,0,1,0,k,c)
 d.vertex(x+u,y,z+v,0,1,0,1,0,k,c)
 d.vertex(x+p,y,z+q,1,1,0,1,0,k,c)
 d.vertex(x,y,z,1,0,0,1,0,k,c)
}

// The long sides of a louvre bank are almost always parallel to the
// structural grid. Fit an inset rectangle to the mapped roof, never to the
// axis-aligned bounds of its city block.
function mounting(f,F,target,size){
 const dx=f.x-F.x,dz=f.z-F.z
 const u=dx*F.ux+dz*F.uz,d=dz*F.ux-dx*F.uz
 const stops=[[u,d],[F.w*.5,-size*.63],[F.w*.5,-size*1.23],[F.w*.36,-size*.53],[F.w*.67,-size*.48]]
 for(const gain of [1,.68,.44]){
   const w=target*gain,l=size*gain
   if(w<4.3||l<2.31)continue
   for(const [x,z] of stops){
     if(fits(f,F,x,z,w+1.35,l+1.35)&&contains(f,F.X(x,z),F.Z(x,z)))return {x,z,w,l}
   }
 }
 return null
}
function fan(B,x,z,y,r){
 const n=12,step=Math.PI*2/n
 for(let i=0;i<n;i++){
   const t=step*i
   blade(x,z,t,r,r*.912,B,y,W.render,0x425057)
   if(!(i%2))blade(x,z,t+.41,r*.86,r*.571,B,y+.025,W.render,0x87918b)
 }
}
function condenser(F,u,d,y,high){
 F.box(u-1.45,u+1.45,y,y+1.43,d-.837,d+.837,service)
 F.component(u-1.34,u+1.34,y+.21,y+1.286,d+.871,3)
 F.top(u-1.49,u+1.49,y+1.48,d-.86,d+.86,0xc1c7c8)
 if(!high)return
 for(const side of [-1,1]){
   const a=u+.709*side
   fan(F.b,F.X(a,d),F.Z(a,d),y+1.517,.591)
 }
}
export function plantRoom(f,b,sg,level,{longest,reverse,top,seed,area}){
 const tall=f.h>123
 if(area<184||f.h<20||!level&&!tall||f.h-f.bot<5.6)return
 const F=station(b,f.pts,longest,reverse)
 if(!F)return
 const gain=min(27,max(5.2,Math.sqrt(area)*(.342+.057*(seed%5))))
 const pad=mounting(f,F,gain,gain*.583)
 if(!pad)return
 const {x,z,w,l}=pad,u=x-w/2,v=x+w/2,d=z-l/2,D=z+l/2
 const high=level===2
 // OSM component towers sometimes sit within a larger parent footprint.
 // Leave clear any pad already occupied by an explicitly mapped crown.
 const X=F.X(x,z),Z=F.Z(x,z)
 const sameLot=sg.walls.get(floor(X/64)+4096*floor(Z/64))
 if(sameLot?.some(r=>r!==f&&r.h>f.h+.4&&r.bot<f.h+4.1&&contains(r,X,Z)))return
 const type=(seed>>>2)%4,tier=(seed>>>6)%4
 // Each bank casts a shallow contact shadow onto the repair membrane.
 // Split older plant floors and modern glass enclosures into several
 // volumes, keeping all equipment inside the tested inset rectangle.
 const colour=[0xb5b7b2,0x99a3a3,0x798b93,0xe2e2dc][tier]
 if(level)F.top(u-.39,v+.36,top+.046,d-.438,D+.446,0x647078,W.concrete)
 const height=tall?min(7,w*(.226+.047*type)):min(3.8,w*.308)
 const p=colour
 F.box(u,v,top,top+height,d,D,p)
 F.box(u-.18,v+.18,top+height,top+height+.256,d-.18,D+.18,paint)
 if(tall&&type===3&&w>10){
   const a=u+w*.055,b=v-w*.056
   F.box(a,b,top+height+.25,top+height+1.25,d+.48,D-.48,0x7c9699)
   F.top(a,b,top+height+1.276,d+.48,D-.48,0x697b87,W.tin)
   if(level){
     for(let j=0;j<4;j++){
       const q=d+.18+(l-.36)*j/3
       F.box(a-.05,b+.05,top+height+.261,top+height+1.41,q-.077,q+.077,paint)
     }
   }
 }else if(tall&&type===2){
   F.box(u+.45,u+.39*w,top+height+.22,top+height+2.91,d+.24,D-.24,aluminium)
   F.component(u+.68,u+.39*w-.314,top+height+.59,top+height+2.54,D-.19,3)
 }
 F.component(u+.4,v-.4,top+.198,top+height*.87,D+.034,3)
 if(!level)return
 const fanCount=min(tier===0?2:tier===1?3:5,max(1,floor(w/3.59)))
 if(l>3.76&&(!tall||type!==3||w<=10)){
   for(let j=0;j<fanCount;j++){
     const a=u+(j+.5)*w/fanCount
     if(!tall||type!==2||j/fanCount>=.34){
       if(tier===2&&l>6.2){
         condenser(F,a,d+1.5,top+height+.255,high)
         condenser(F,a,D-1.5,top+height+.255,high)
       }else condenser(F,a,z+.32,top+height+.255,high)
     }
   }
 }
 if(high){
   for(let i=0;i<4;i++){
     const a=u+.24+(v-u-.48)*i/3
     F.column(a-.07,a+.07,top,top+height,d-.254,D+.198,aluminium)
   }
   const terraced=fits(f,F,x,z-l*.5-2.11,w+.26,3.51)
   if(terraced){
     const dz=d-2.11
     for(let j=0;j<fanCount;j++)condenser(F,u+(j+.5)*w/fanCount,dz,top,true)
     F.box(u+.24,v-.24,top+.526,top+.77,dz-.19,dz+.19,aluminium)
     for(const a of [u+.5,v-.5]){
       F.box(a-.108,a+.108,top,top+.938,dz,d+.066,aluminium)
       F.box(a-.095,a+.095,top,top+height+.334,d-.21,d+.066,aluminium)
     }
   }
 }
 if(tall){
   // The service yard occupies a second set-back bay. Some towers have
   // open cooling arrays, others a screened plant floor or a roof garden.
   for(const s of [-1,1]){
     const dz=z+s*(l/2+3.87)
     if(!fits(f,F,x,dz,w+.18,6.41)||s<0&&high)continue
     const h=type===0?1.94:type===1?2.76:.57
     F.box(x-w*.44,x+w*.44,top,top+h,dz-2.62,dz+2.62,steel)
     F.component(x-w*.42,x+w*.42,top+.15,top+h-.07,dz+2.67,3)
     if(type===1||type===2){
       for(let j=0;j<fanCount;j++)
         condenser(F,x-w*.425+(j+.5)*w*.85/fanCount,dz,top+h,high)
     }else if(type===0){
       for(const sign of [-1,1]){
         F.box(x-w*.403,x+w*.403,top+h,top+h+.74,dz+sign*1.51-.414,dz+sign*1.51+.414,service)
       }
     }else{
       F.top(x-w*.42,x+w*.42,top+h+.051,dz-2.5,dz+2.51,0x62794a)
       if(high)for(let j=0;j<5;j++){
         const a=x+w*(j*.151-.312)
         F.box(a-.37,a+.37,top+h+.046,top+h+.87,dz-1.23,dz+1.33,0x7b8b5e)
       }
     }
   }
   if(level&&type!==0){
     // Glazed wind baffles and slender uprights around the upper parapet.
     for(const s of [-1,1]){
       const Z=z+s*l*.5
       F.face(u-.28,v+.28,top+.23,top+height+.736,Z+s*.342,0x7597ab,W.curtain,round(w/4)+1,1)
       for(let j=0;j<=6;j++){
         const x=u+j*w/6
         F.column(x-.078,x+.078,top,top+height+.801,Z-.421,Z+.456,aluminium)
       }
     }
   }
 }
 if(tall&&tier!==0||f.h>63&&seed%3===0){
   const mast=top+height+1.61,h=3.73+(seed%5)*.51
   F.box(u+.36,u+.63,mast-1.38,mast+h,d+.37,d+.68,0x758284)
   F.box(u+.418,u+.558,mast+h,mast+h+1.97,d+.416,d+.544,aluminium)
   if(high){
     F.box(u+.35,u+.62,mast+h+1.97,mast+h+2.21,d+.326,d+.693,0xcf5b35)
     F.box(u-.231,u+1.221,mast+1.08,mast+1.201,d+.44,d+.61,steel)
   }
 }
}
export function designOffice(f,area,seed,baseColour,painted,wall){
 const {x,z,name}=f
 const dated=name.includes('Singapore Land Tower')||abs(x+3459)<25&&abs(z+884)<24||abs(x+3538)<30&&abs(z+1159)<25
 const glass=name.includes('Marina Bay Financial Centre')||name.startsWith('One Raffles Quay')||name.startsWith('Marina One')
 const sail=name==='Marina Bay Tower'||name==='Central Park Tower'||/Residences|Residence|Suites/.test(name)
 const green=name==='Oasia Hotel (Downtown)'||name==='CapitaGreen'||name==='CapitaSpring'
 const solar=green&&name.startsWith('Oasia')
 const variant=dated?2:glass?0:sail?3:solar?4:[0,0,1,2,1,0,3][seed%7]
 const bright=variant===2||variant===3,metal=solar?0xb24732:bright?stone[(seed>>>5)%stone.length]:variant===1?0x75848b:0xa5b8bd
 const glassColour=glass?0x9bbac6:sail?0x9cbac2:variant===1?darkGlass[seed%darkGlass.length]:officeGlass[seed%officeGlass.length]
 const shade=solar?0xc69379:painted&&!glass&&!sail?baseColour:glassColour
 const panel=solar?W.garden:sail?W.unit:glass?W.curtain:dated?W.stone:
    wall===W.shed||wall===W.render||wall===W.residence?W.curtain:wall
 const large=f.h>58&&area>250&&f.h-f.bot>23
 const sign=name==='Marina Bay Financial Centre Tower 1'?0:name==='Marina Bay Financial Centre Tower 2'?1:
    name==='Marina Bay Financial Centre Tower 3'?2:name==='One Raffles Quay North Tower'?3:
    name==='Singapore Land Tower'?4:name==='Ocean Financial Centre'?5:name==='Marina Bay Residences'?6:name==='CapitaGreen'?7:-1
 return {variant,shade,metal,panel,large,bright,green,solar,sail,glass,sign}
}
function podium(F,foot,ground,upper,P,n,near,main){
 const {w}=F
 const {shade,metal,large,bright,variant}=P
 const entrance=min(ground+(large?6.1:3.88),upper-.12)
 const canopy=entrance-.38
 const rebate=(variant===2?.76:variant===1?.46:.29)*(main?1:.78)
 const base=ground+.26
 const count=min(12,max(1,round(w/(bright?5.05:6.82))))
 if(w<3.8||canopy-base<1.84){
   F.face(0,w,foot,entrance,0,shade,W.lobby,n,1,0,max(-.52,(foot-ground)/(entrance-ground)))
 }else{
   // The glass, soffit and piers meet at a real set-back. The whole piece
   // belongs to the same tile batch. A deep shadow remains at the wall
   // even when the sun's local shadow map is out of range.
   const sill=bright?0x777a74:0x62696a
   const pillar=bright?metal:0xb0b6b2
   const jamb=bright?.31:.19
   const plinth=variant===1?.61:.33
   F.face(0,w,foot,base,0,sill,W.concrete,w/3,1)
   F.beam(0,w,canopy,entrance,-rebate,main&&large?1.93:variant===2?.91:.53,metal,true)
   for(let i=0;i<=count;i++){
     const u=w*i/count
     F.column(max(0,u-jamb),min(w,u+jamb),foot,canopy,-rebate,0,pillar)
   }
   for(let i=0;i<count;i++){
     const a=w*i/count,c=w*(i+1)/count
     const l=a+jamb,r=c-jamb
     const door=main&&i===floor(count*.5)
     const sillTop=door?base:base+plinth
     const glazing=door?0xa6b8b8:shade
     if(!door)F.face(l,r,base,sillTop,-rebate,sill,W.concrete)
     F.face(l,r,sillTop,canopy,-rebate,glazing,W.lobby,1,1)
     F.top(l,r,base,-rebate,.018,bright?0x98978a:0x858b89,W.concrete)
     if(!near||!door)continue
     const mid=(l+r)*.5,half=min(1.21,(r-l)*.36)
     const top=min(canopy-.13,base+2.85)
     const frame=bright?0x66605a:steel
     F.beam(mid-half-.1,mid+half+.1,top-.097,top,-rebate,-rebate+.18,frame,true)
     for(const x of [mid-half,mid,mid+half])F.column(x-.027,x+.027,base,top,-rebate,-rebate+.098,frame)
     for(const x of [mid-.13,mid+.13])F.column(x-.018,x+.018,base+.88,base+1.18,-rebate,-rebate+.123,aluminium)
   }
 }
 if(upper>entrance+.11){
   F.face(0,w,entrance,upper,0,shade,W.office,n,max(1,round((upper-entrance)/3.74)))
   if(variant===2&&upper-entrance>2.15)F.beam(0,w,upper-.43,upper+.037,0,.52,metal,true)
 }
}

function planting(F,y,depth,seed){
 const w=F.w
 F.beam(0,w,y-.632,y,0,depth,0x9f9d8e,true)
 F.face(0,w,y,y+.611,depth-.142,0x485a31)
 const grow=[0x607745,0x708e51,0x3f633f,0x39542c]
 const count=min(25,round(w/1.57))
 for(let j=0;j<count;j++){
   const p=(j+.5)*w/count,h=.417+.863*(.5+.5*sin(seed*.62+6.94*j))
   const c=grow[(j+seed)%4],q=depth-.214+.132*sin(j*2.313)
   F.face(p-.78,p+.78,y+.41,y+h,q,c)
   F.rib(p,y-.23,y+h+.161,q-.89,q+.287,c,j%2?1:-1)
 }
}
function signboard(F,y,k,level){
 if(k<0||F.w<14)return
 const width=min(17.47,F.w*.594),L=F.w*.5-width*.5,R=L+width
 const u=(k>>2)%2,v=(3-(k%4))/4
 F.face(L,R,y-width*.244,y,.622,0xfffdf5,W.officeMark,u+.994,v+.247,u+.006,v+.003)
 if(level===2){
   F.rib(L,y-width*.244,y,0,.62,steel,-1);F.rib(R,y-width*.244,y,0,.62,steel,1)
   F.top(L,R,y,0,.622,aluminium)
 }
}
export function officeSide(f,b,level,args){
 const {a,z1,c,z2,nx,nz,w,foot,floor0,top,profile:P,index,seed,main}=args
 const high=level===2,near=level>0,mid=level>0||P.large&&f.h>134
 const F=new Front(b,a,z1,nz,-nx,w)
 const primary=P.large&&w>8,showBase=near&&f.bot===0&&top-floor0>19&&w>3
 const bays=max(1,round(w/(P.variant===2?4.87:4.55)))
 const plinth=P.large?min(16.1,(top-floor0)*.209):4.67
 const base=showBase?floor0+plinth:foot
 const crown=P.large?min((top-floor0)*.082,8.6):1.04
 const y=mid?top-crown:top
 const rows=max(1,round((y-base)/(P.sail?3.18:3.966)))
 const dh=(y-base)/rows
 const offset=(f.flags&2)?.112:0
 const opaque=w<1.32||P.variant===2&&w<3.111&&seed%3
 F.face(0,w,base,y,offset,opaque?P.metal:P.shade,opaque?W.render:P.panel,bays,rows)
 if(showBase)podium(F,foot,floor0,base,P,bays,high,main)
 if(!mid)return
 const metal=P.metal
 // A louvred service floor behind a metal crown reads at skyline distance.
 F.face(0,w,y,top,offset,P.bright?0xaab6b9:0x7f9dab,P.solar?W.garden:W.bronze,bays,max(1,round(crown/3.69)))
 F.face(0,w,top-.495,top+.313,.252,metal)
 if(near){
   F.top(0,w,top+.325,-.156,.259,paint)
   F.face(0,w,top,top+.317,-.151,metal)
 }
 if(!primary||opaque){
   if(high&&w>=4.83)F.column(0,.161,base,top,offset,.263,metal)
   return
 }
 F.face(0,w,y-.272,y+.222,.252,metal)
 if(P.sign>=0&&(main||w>=26&&nz<-.08))signboard(F,top-1.11,P.sign,level)
 const balcony=P.sail||P.variant===3&&w>7.22&&index%4===0
 // Slightly projecting full-height fins articulate the glass. A deeper
 // leading edge and a break every few bays read from across Marina Bay.
 const piers=max(2,min(39,round(w/(P.glass?3.36:P.bright?5.28:4.52))))
 for(let i=0;i<=piers;i++){
   const outside=i===0||i===piers
   if(!near&&!outside)continue
   const u=w*i/piers,g=outside?.352:P.variant===2?.215:P.glass?.111:.152
   const L=max(0,u-g),R=min(w,u+g)
   const d=outside?.536:i%4===0?.402:.325
   const colour=outside&&P.glass?pale:metal
   if(high&&(outside||i%2===0))F.column(L,R,base,top,offset,d,colour)
   else F.face(L,R,base,top,d,colour)
   if(near)F.face(L,R,y-.07,top+.56,d+.117,P.glass?pale:paint)
 }
 if(!near)return
 const interval=7+seed%5
 for(let k=1;k<rows;k++){
   const u=base+k*dh
   if(balcony){
     F.face(0,w,u-.073,u+.814,.78,0x91b0b1,W.curtain,bays,.288)
     F.face(0,w,u-.237,u+.019,.954,metal)
     if(high){
       F.top(0,w,u+.019,offset,.954,pale)
       F.top(0,w,u-.237,offset,.954,at(metal,.73),W.render,-1)
       F.face(0,w,u+.805,u+.898,.811,aluminium)
     }
   }else if(P.green&&k%interval===0){
     planting(F,u,1.89,seed+k)
   }else if(k%interval===0&&P.variant!==0){
     F.face(0,w,u-.998,u-.074,.183,steel,W.bronze,bays,.55)
     F.face(0,w,u-.087,u+.148,.289,metal)
     if(high)F.top(0,w,u+.15,offset,.292,metal)
   }else if(high&&(P.variant===1||P.variant===2||k%4===0)){
     F.face(0,w,u-.061,u+.099,.207,P.bright?metal:mullion)
   }
 }
}
