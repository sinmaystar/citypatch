import {paint} from './materials.js'

const {PI,hypot,min,max,sin,cos,round,ceil,atan2}=Math
const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
const brick=paint(0x888889,6,.11),base=paint(0x92908c,5,.18),stone=paint(0x918f8b,1,.13)
const top=paint(0xa49f97,2,.20),coping=paint(0x9e9b96,2,.26)
const mortar=paint(0x706e69,1,.062),lamp=paint(0xc0b591,0,-1.45),iron=0x303033
const honey=paint(0xb39963,0,.52),red=paint(0xb02616,0,2.45),wood=paint(0x4c3025,0,.26)

function standard(k,p,t){
 const q=(x,y,d=-.78)=>p(t+x,y,d)
 k.glow(q(.69,.081,-1.96),-3.8,.177,.064,.018)
 k.rod(iron,q(0,0),q(0,3.59),.066,.044)
 if(k.fine){
  k.rod(iron,q(0,0),q(0,.25),.16,.15,7)
  k.rod(iron,q(0,.25),q(0,.54),.14,.078,7)
  const bend=u=>q(-.21*sin(PI*u)**2,3.59+.72*u)
  for(let j=0;j<6;j++)k.rod(iron,bend(j/6),bend((j+1)/6),.044,.045)
  const swirl=u=>q(.61+.198*cos(u),4.656+.123*sin(u))
  for(let j=0;j<8;j++)k.rod(iron,swirl(j*.713),swirl((j+1)*.713),.037,.031,4)
  k.rod(iron,q(-.14,4.491),q(.14,4.47),.055,.119)
  k.rod(iron,q(.11,4.51),q(.187,4.745),.067,.014)
  k.rod(iron,q(.116,4.412),q(-.035,4.339),.042,.014)
  k.rod(iron,q(.57,4.492),q(.979,4.826),.057,.021)
 }else k.rod(iron,q(0,3.59),q(0,4.31),.044)
 k.rod(iron,q(0,4.36),q(.777,4.555),.071,.049)
 k.rod(iron,q(0,4.28),q(0,5.79),.032,.016,4)
 k.rod(iron,q(.69,4.409),q(.69,4.535),.023,.023,4)
 for(let i=0;i<3;i++){
  const y=4.11-.674*i
  k.glow(q(.69,y),.946,.277,.071,.012)
  if(k.fine){
   k.rod(red,q(.69,y-.248),q(.69,y+.041),.091,.218,8)
   k.rod(red,q(.69,y+.041),q(.69,y+.167),.218,.197,8)
   k.rod(red,q(.69,y+.167),q(.69,y+.242),.197,.132,8)
   k.rod(iron,q(.69,y+.242),q(.69,y+.32),.132,.137,7)
   k.rod(iron,q(.69,y-.354),q(.69,y-.248),.121,.108,7)
   k.rod(honey,q(.69,y-.317),q(.69,y-.291),.126,.127,7)
  }else k.rod(red,q(.69,y-.354),q(.69,y+.32),.149,.188,5)
 }
 k.rod(red,q(.69,2.42),q(.69,2.225),.091,.138,6)
 const silk=paint(0xc53422,7,.46)
 const patch=(l,r,y,h)=>{
  const f=(u,v)=>q(u,4.81+.741*v-u*(.027+.081*v))
  k.face(silk,f(l,y),f(r,y),f(r,h),f(l,h),1,[l,r,r,l])
 }
 const n=k.fine?6:2
 for(let j=0;j<n;j++){
  const l=j/n,r=(j+1)/n
  patch(l,r,0,1)
 }
 if(k.fine)for(const y of [0,.195,.772])patch(1,1.366,y,y+.103)
}

function balustrade(k,p,len,yaw){
 const n=ceil(len/2.55)
 for(const h of [.11,.91])k.rod(iron,p(0,h,-.14),p(len,h,-.14),.072,.072,4)
 for(let i=0;i<=n;i++){
  const u=len*i/n,q=p(u,.52,-.14)
  k.box(iron,...q,.226,1.19,.226,yaw)
  if(!k.fine)continue
  k.box(iron,...p(u,1.12,-.14),.317,.126,.317,yaw)
  k.box(honey,...p(u,1.051,-.14),.258,.038,.258,yaw)
  if(i<n){
   for(let j=1;j<12;j++){
    const v=u+j*len/(n*12)
    k.rod(iron,p(v,.11,-.14),p(v,.91,-.14),.024,.024,4)
   }
   const m=u+len/(2*n)
   const circle=(i,r)=>p(m+r*cos(i*PI/6),.51+r*sin(i*PI/6),-.202)
   for(let j=0;j<12;j++){
    k.face(iron,circle(j,.33),circle(j+1,.33),circle(j+1,.235),circle(j,.235))
    k.face(honey,circle(j,.227),circle(j+1,.227),circle(j+1,.179),circle(j,.179))
   }
   k.rod(honey,p(m,.37,-.246),p(m,.65,-.246),.05,.05,4)
   k.face(lamp,p(m-.341,.144,-.22),p(m+.341,.144,-.22),p(m+.341,.195,-.22),p(m-.341,.195,-.22))
   k.glow(p(m,.23,-.3),1.16,.274,.141,.054)
   k.glow(p(m,.069,-1.72),-2.51,.168,.094,.032)
  }
 }
}

export function margin(k,{a,b,len,style,nx,nz,wide,opening}){
 const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,dz=(b[2]-a[2])/len
 const p=(u,h,v=0)=>[a[0]+dx*u+nx*v,a[1]+dy*u+h,a[2]+dz*u+nz*v]
 const yaw=atan2(dz,dx)
 if(style==='rail'){balustrade(k,p,len,yaw);return}
 const outer=style==='outer',h=outer?1.21:1
 const strip=(tone,y0,y1,v0,v1=v0)=>k.face(tone,p(0,y0,v0),p(len,y0,v0),p(len,y1,v1),p(0,y1,v1))
 if(!opening){
  strip(brick,-17,.025,0)
  if(k.level>=0){
   strip(base,-14,-10.02,.053,.046)
   strip(mortar,-10.1,-10.04,.069)
  }
 }
 strip(stone,-.065,h,.012)
 strip(mortar,-.03,h,-wide)
 if(!k.near)strip(coping,h,h,.012,-wide)
 if(k.level>=0){
  strip(mortar,-.34,-.22,.056)
  strip(coping,-.235,-.075,.11)
  strip(coping,-.076,-.025,.11,0)
  strip(lamp,-.232,-.166,.114)
  if(k.near){
   strip(coping,h-.086,h,.048)
   strip(coping,h-.086,h,-wide-.036)
   strip(top,h,h,.049,-wide-.037)
   k.shadow(p(0,.019,-wide),p(len,.019,-wide),p(len,.019,-wide-1.26),p(0,.019,-wide-1.26))
  }
 }
 if(!outer||k.level<0)return
 const count=round(len/2.58)
 for(let i=0;i<count;i++){
  const u=len*(i+.5)/count,w=len/count*.698
  if(k.near){
   k.box(stone,...p(u,h+.417,-wide/2),w,.835,wide,yaw)
   k.box(coping,...p(u,h+.829,-wide/2),w+.056,.084,wide+.067,yaw)
   k.face(lamp,p(u-w/2,h+.755,.037),p(u+w/2,h+.755,.037),p(u+w/2,h+.816,.037),p(u-w/2,h+.816,.037))
   if(k.fine){
    const l=u-.125,r=u+.125
    for(const v of [.011,-wide-.012]){
     k.face(0x34322e,p(l,h+.091,v),p(r,h+.091,v),p(r,h+.379,v),p(l,h+.379,v))
     k.face(mortar,p(l-.03,h+.086,v),p(r+.03,h+.086,v),p(r,h+.135,v),p(l,h+.135,v))
    }
   }
  }else{
   k.face(stone,p(u-w/2,h),p(u+w/2,h),p(u+w/2,h+.79),p(u-w/2,h+.79))
  }
 }
 if(k.near&&len>8){
  const poles=max(1,round(len/15))
  for(let i=0;i<poles;i++)standard(k,p,(i+.43)*len/poles)
 }
}

function transom(k,q,r,sill,rise,z){
 const teak=paint(0x432422,0,.39),trim=paint(0x4a4141,0,.41)
 const low=-7.68
 const point=(x,y,d=0)=>q(x,y,z+d)
 const bound=x=>sill+rise*Math.sqrt(max(0,1-(x/r)**2))
 const n=k.fine?26:10
 for(let i=0;i<n;i++){
  const a=2*r*i/n-r,b=2*r*(i+1)/n-r
  const h=bound(a),j=bound(b)
  k.face(teak,point(a,low),point(b,low),point(b,j),point(a,h))
  k.face(teak,point(a,low),point(b,low),point(b,low,-.24),point(a,low,-.24))
  k.face(teak,point(a,low,-.24),point(b,low,-.24),point(b,j,-.24),point(a,h,-.24))
 }
 if(!k.near)return
 const strip=(color,l,r,y,h,d)=>k.face(color,point(l,y,d),point(r,y,d),point(r,h,d),point(l,h,d))
 strip(trim,-r,r,low,low+.099,.022)
 strip(iron,-.033,.033,low,bound(0),.037)
 for(let j=0;j<3;j++)for(let i=-7;i<7;i++){
  const x=(i+.5)*.414,y=low+.32+j*.577
  if(y+.078>bound(x))continue
  k.rod(honey,point(x,y),point(x,y,.076),.069,.031,6)
 }
 for(const s of [-1,1]){
  const x=s*.282
  const rim=i=>point(x+.118*cos(i*PI*.2),low+1.198+.164*sin(i*PI*.2),.095)
  for(let i=0;i<10;i++)k.rod(honey,rim(i),rim(i+1),.023,.022,4)
  strip(iron,1.3*s,1.65*s,low-.193,low,.031)
 }
}

function vault(k,data,{points,arch}){
 const [a,b,c,d]=points
 const len=hypot(b[0]-a[0],b[2]-a[2]),r=len/2,depth=hypot(d[0]-a[0],d[2]-a[2])
 const q=(x,y,z)=>{
  const t=.5+x/len,v=z/depth
  const p=mix(mix(a,b,t),mix(d,c,t),v)
  p[1]+=y
  return p
 }
 const sill=arch.court?-8.16:-6.88,rise=min(3.24,r*.78)
 const count=k.fine?24:k.near?12:6
 const frontFace=arch.transom?depth-1.28:depth
 if(arch.transom){
  for(const u of [-r,r]){
   k.face(brick,q(u,-15,frontFace),q(u,-15,depth),q(u,-2.49,depth),q(u,-2.49,frontFace))
  }
  k.face(mortar,q(-r,-2.49,frontFace),q(r,-2.49,frontFace),q(r,-2.49,depth),q(-r,-2.49,depth))
  k.face(brick,q(-r,-2.49,depth),q(r,-2.49,depth),q(r,0,depth),q(-r,0,depth))
  transom(k,q,r,sill,rise,frontFace-.546)
 }
 const dark=paint(0x534f49,1,.054)
 for(const dir of [-1,1]){
  const d=dir*r
  k.face(dark,q(d,-16,0),q(d,-16,frontFace),q(d,sill,frontFace),q(d,sill,0))
  if(!k.near)continue
  const x=dir*(r-.052)
  k.face(base,q(x,-15,0),q(x,-15,frontFace),q(x,-10,frontFace),q(x,-10,0),.52)
  k.face(iron,q(x,sill-.174,0),q(x,sill-.174,frontFace),q(x,sill-.08,frontFace),q(x,sill-.08,0))
  for(let z=2.35;z<frontFace;z+=4.55){
   k.glow(q(x*.921,sill-.18,z),.78)
   k.face(lamp,q(x,sill-.24,z-.35),q(x,sill-.24,z+.35),q(x,sill-.121,z+.35),q(x,sill-.121,z-.35))
  }
 }
 for(let i=0;i<count;i++){
  const A=PI*i/count,B=PI*(i+1)/count
  const pt=(angle,z,thickness=0)=>q((r+thickness)*cos(angle),sill+(rise+thickness)*sin(angle),z)
  k.face(dark,pt(A,0),pt(B,0),pt(B,frontFace),pt(A,frontFace),.75)
  for(const front of [0,frontFace]){
   const ext=front===0?-1:1
   const cap=arch.transom&&front>0?-2.49:0
   k.face(brick,pt(A,front),pt(B,front),q(r*cos(B),cap,front),q(r*cos(A),cap,front))
   if(!k.near)continue
   const outer=front+ext*.037
   k.face(mortar,pt(A,outer),pt(B,outer),pt(B,outer,.51),pt(A,outer,.51))
   k.face(i%3===0?stone:base,pt(A,outer+ext*.01),pt(B-.013,outer+ext*.01),
    pt(B-.013,outer+ext*.01,.465),pt(A,outer+ext*.01,.465))
   k.face(iron,pt(A,outer,.472),pt(B,outer,.472),pt(B,outer,.51),pt(A,outer,.51))
  }
 }
 if(arch.name){
  const facing=Math.sign((b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0]))
  for(const f of [-1,1]){
   const z=f<0?-.11:depth+.11,x=f*facing*1.97,h=sill+rise*.52+3.42
   k.title(arch.name,q(-x,h-.58,z),q(x,h-.58,z),q(x,h+.58,z),q(-x,h+.58,z))
  }
 }
 if(arch.court){
  pavement(k,data,points,paint(0x6f6659,2,.23),.105)
  if(k.near)for(const dir of [-1,1]){
   const x=dir*(r-.112)
   k.face(wood,q(x,-12,.9),q(x,-12,3.4),q(x,sill,3.4),q(x,sill,.9))
   if(k.fine)for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const y=-11.64+i*.58,z=1.21+j*.47
    k.rod(honey,q(x,y,z),q(x-dir*.062,y,z),.067,.034,5)
   }
  }
 }
}

function pavement(k,data,[a,b,c,d],tone,offset=.095){
 const w=hypot(b[0]-a[0],b[2]-a[2]),len=hypot(d[0]-a[0],d[2]-a[2])
 const n=ceil(w/8),m=ceil(len/8)
 function p(x,z){
  const [u,,v]=mix(mix(a,b,x/n),mix(d,c,x/n),z/m)
  return [u,data.land(u,v)+offset,v]
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(k.near&&w>12){
   const dx=.59*n/w,dz=.47*m/len
   k.face(mortar,p(i,j),p(i+dx,j),p(i+dx,j+1),p(i,j+1))
   k.face(mortar,p(i+dx,j),p(i+1,j),p(i+1,j+dz),p(i+dx,j+dz))
   k.face(tone,p(i+dx,j+dz),p(i+1,j+dz),p(i+1,j+1),p(i+dx,j+1))
  }else k.face(tone,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
 }
 if(k.near){
  const q=(i,j)=>{
   const v=p(i,j)
   v[1]+=.019
   return v
  }
  const dx=min(n*.37,1.8*n/w),dz=min(m*.37,1.8*m/len)
  for(let j=0;j<m;j++){
   k.shadow(q(0,j),q(0,j+1),q(dx,j+1),q(dx,j),.58)
   k.shadow(q(n,j),q(n,j+1),q(n-dx,j+1),q(n-dx,j),.58)
  }
  if(w>12)for(let i=0;i<n;i++){
   k.shadow(q(i,0),q(i+1,0),q(i+1,dz),q(i,dz),.48)
   k.shadow(q(i,m),q(i+1,m),q(i+1,m-dz),q(i,m-dz),.48)
  }
 }
}

export function paving(k,data,piece){
 const {points,kind,arch}=piece
 if(kind==='elbow')return elbow(k,data,points,arch)
 const [a,b,c,d]=points
 if(kind==='yard'){
  pavement(k,data,points,paint(0xa29c90,2,.17))
  return
 }
 if(kind==='stairs'&&k.near){
  const n=ceil((b[1]-a[1])/.16)
  for(let j=0;j<n;j++){
   const l=mix(a,b,j/n),r=mix(d,c,j/n),L=mix(a,b,(j+1)/n),R=mix(d,c,(j+1)/n)
   const x=[l[0],L[1],l[2]],y=[r[0],R[1],r[2]]
   k.face(mortar,l,r,y,x)
   k.face(coping,x,y,R,L)
  }
 }else{
  k.face(top,a,b,c,d)
 }
 if(kind==='bridge'){
  const low=([x,y,z])=>[x,y-1.11,z]
  k.face(iron,a,b,low(b),low(a));k.face(iron,c,d,low(d),low(c))
  k.face(mortar,low(a),low(d),low(c),low(b))
  if(k.near&&a[2]>=975){
   const n=round((b[2]-a[2])/.44)
   for(let i=0;i<n;i++){
    const [x,y,z]=mix(a,b,i/n)
    k.box(paint(i%4===0?0x836c55:0x876e59,8,.277),-63,y-.01,z+.22,7.5,.073,.417)
   }
  }
 }
 if(arch)vault(k,data,piece)
}

export function drawbridge(k,y,name){
 const p=(u,h,z=0)=>[-63+u,y+h,980+z]
 const grey=paint(0x39393f,0,.46)
 k.glow(p(0,.13,1),-4.4,.271,.133,.037)
 for(const [h,w] of [[7.71,14],[10.72,15.8]]){
  k.box(grey,...p(0,h),w,.61,.63)
  k.box(iron,...p(0,h+.26),w+.26,.086,.739)
  k.box(honey,...p(0,h-.3),w+.15,.036,.695)
  if(k.near)for(const dir of [-1,1]){
   const q=i=>p(dir*(w/2+.27+.44*cos(i*PI/7)),h+.277*sin(i*PI/7),.04)
   for(let i=0;i<14;i++)k.rod(grey,q(i),q(i+1),.083,.083)
  }
 }
 k.box(grey,...p(0,9.24),10.2,2.78,.36)
 k.title(name,p(-3.34,8.22,.203),p(3.34,8.22,.203),p(3.34,10.21,.203),p(-3.34,10.21,.203))
 for(const dir of [-1,1]){
  const u=dir*5
  k.glow(p(u,1.41,.711),1.93)
  k.rod(grey,p(u,-.3),p(u,12.45),.454,.368,12)
  for(const h of [1.8,7.68,10.75,12.21])k.rod(iron,p(u,h-.19),p(u,h+.13),.515,.53,12)
  k.rod(base,p(u,-.25),p(u,1.84),.653,.558,8)
  k.rod(grey,p(u,12.45),p(u,13.77),.331,.026,8)
  k.rod(iron,p(u,12.45),p(u,12.67),.564,.519,9)
  for(let j=0;j<6;j++)k.rod(grey,p(u,12.37+j*.18),p(u,12.46+j*.18),.413-j*.046,.432-j*.044,6)
  k.rod(iron,p(u,8.13),p(u-dir*1.61,10.58),.103)
  const n=k.fine?52:9
  const link=i=>{
   const a=i/n
   return p(u,10.73-9.8*a-.44*sin(a*PI),.53+14*a)
  }
  for(let i=0;i<n;i++)k.rod(iron,link(i),link(i+1),k.fine&&i%2===0?.054:.034,.045,5)
 }
}

function elbow(k,data,points,{dir,back}){
 const [a,b,c,d]=points
 const down=(p,y)=>[p[0],p[1]+y,p[2]]
 const [u,v]=back?[a,b]:[c,d],[l,r]=dir<0?[a,d]:[b,c],[L,R]=dir<0?[b,c]:[a,d]
 for(const [a,b] of [[u,v],[l,r]]){
  k.face(mortar,down(a,-15),down(b,-15),down(b,-6.5),down(a,-6.5))
  k.face(lamp,down(a,-7.7),down(b,-7.7),down(b,-7.57),down(a,-7.57))
 }
 k.face(brick,down(L,-6.5),down(R,-6.5),R,L)
 k.face(wood,down(a,-6.5),down(b,-6.5),down(c,-6.5),down(d,-6.5))
 k.rod(wood,down(L,-6.6),down(R,-6.6),.2,.21,4)
 k.rod(lamp,down(L,-6.76),down(R,-6.76),.045,.045,4)
 pavement(k,data,points,paint(0x878376,2,.26),.105)
}

// South-facing stone drum and paired bronze-studded stands in the outer court.
export function monument(k,{x,y,z,stands}){
 const marble=paint(0xd3cdc0,5,.71)
 const limestone=paint(0xbcb7ac,1,.5)
 const block=(tone,u,h,w,height,d)=>k.box(tone,x+u,y+h,z,w,height,d)
 const ring=(tone,u,h,v,r,t,n)=>{
  const q=i=>[x+u+r*cos(i*PI*2/n),y+h+r*sin(i*PI*2/n),z+v]
  for(let i=0;i<n;i++)k.rod(tone,q(i),q(i+1),t,t,4)
 }
 block(base,0,.244,4.63,.488,2.4)
 block(marble,0,.546,4.15,.28,2.27)
 block(stone,0,1.786,3.64,2.28,1.94)
 block(marble,0,1.78,3.42,2.06,2)
 block(marble,0,2.86,4,.286,2.21)
 block(marble,0,3.048,4.17,.152,2.4)
 block(limestone,0,3.31,2.74,.417,1.6)
 k.rod(marble,[x,y+4.795,z-.46],[x,y+4.795,z+.46],1.473,1.47,24)
 k.rod(marble,[x,y+4.795,z+.461],[x,y+4.795,z+.462],1.47,.001,24)
 ring(stone,0,4.795,.472,1.257,.061,22)
 if(k.near)for(let i=0;i<8;i++){
  const q=i*PI*.25
  ring(marble,.69*cos(q),4.795+.69*sin(q),.476,.368,.075,8)
 }
 for(const [u,h] of stands){
  block(iron,u,.298,3.38,.595,1.671)
  block(wood,u,h/2,2.91,h,1.056)
  block(iron,u,h/2,2.58,h-.307,1.143)
  block(wood,u,h-.037,3.155,.194,1.255)
  ring(honey,u,h*.577,.596,.608,.081,14)
  k.rod(honey,[x+u,y+h*.577,z+.59],[x+u,y+h*.577,z+.76],.49,.092,9)
  if(k.fine)for(const dir of [-1,1])for(let j=0;j<6;j++){
   const pt=v=>[x+u+dir*1.31,y+.601+j*(h-.847)/5,z+v]
   k.rod(honey,pt(.54),pt(.616),.058,.049)
  }
 }
}
