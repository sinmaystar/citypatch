import {paint} from './materials.js'
import {tablet} from './tablet.js'

const {PI,hypot,min,max,sin,cos,round,ceil,atan2}=Math
const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
const brick=paint(0x868586,6,.11),base=paint(0x9b9994,5,.18),stone=paint(0x918f8b,1,.13)
const parapet=paint(0x76726d,20,.153)
const eastWest=paint(0x9e9b97,21,.20),northSouth=paint(0x9e9b97,22,.20)
const top=paint(0xa49f97,2,.20),coping=paint(0x9e9b96,2,.26)
const mortar=paint(0x706e69,1,.062),lamp=paint(0xc0b591,0,-1.45),iron=paint(0x3b3e45,9,.16)
const honey=paint(0x977846,10,.61),red=paint(0xb03a28,12,2.45),wood=paint(0x503328,11,.26)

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
 if(k.level<0){
  k.face(iron,p(0,.69,-.139),p(len,.69,-.139),p(len,.94,-.139),p(0,.94,-.139))
  return
 }
 const n=ceil(len/2.55)
 for(const h of [.11,.91])k.rod(iron,p(0,h,-.14),p(len,h,-.14),.072,.072,6)
 k.shadow(p(0,.032,-.099),p(len,.032,-.099),p(len,.032,-.82),p(0,.032,-.82),.53)
 for(let i=0;i<=n;i++){
  const u=len*i/n,q=p(u,.52,-.14)
  if(i===n&&q[2]>976&&q[2]<1029)continue
  k.box(iron,...q,.226,1.19,.226,yaw)
  if(!k.fine)continue
  k.box(iron,...p(u,1.12,-.14),.317,.126,.317,yaw)
  k.box(honey,...p(u,1.051,-.14),.258,.038,.258,yaw)
  k.box(iron,...p(u,.126,-.14),.318,.193,.318,yaw)
  if(i<n){
   for(let j=1;j<12;j++){
    const v=u+j*len/(n*12)
    k.rod(iron,p(v,.11,-.14),p(v,.91,-.14),.025,.025,4)
   }
   const m=u+len/(2*n)
   const circle=(i,r,z=-.202)=>p(m+r*cos(i*PI/8),.51+r*sin(i*PI/8),z)
   for(let j=0;j<16;j++){
    const radius=j%2===0?.144:.243
    const next=j%2===0?.243:.144
    k.face(iron,circle(j,.33),circle(j+1,.33),circle(j+1,.249),circle(j,.249))
    k.face(honey,circle(j,.253),circle(j+1,.253),circle(j+1,.222),circle(j,.222))
    k.face(iron,circle(j,radius,-.215),circle(j+1,next,-.215),circle(j+1,.079,-.247),circle(j,.079,-.247))
   }
   k.rod(honey,p(m,.51,-.146),p(m,.51,-.261),.131,.101,9)
   k.rod(honey,p(m,.51,-.261),p(m,.51,-.315),.101,.001,9)
   k.face(lamp,p(m-.341,.144,-.22),p(m+.341,.144,-.22),p(m+.341,.195,-.22),p(m-.341,.195,-.22))
   k.glow(p(m,.23,-.3),1.16,.274,.141,.054)
   k.glow(p(m,.069,-1.72),-2.51,.168,.094,.032)
  }
 }
}

const header=paint(0x85817c,23,.219)
const ash=paint(0x4a4541,1,.027)
const chase=paint(0x6e6a61,0,-1.26)
const drain=paint(0xc7c3bd,13,.12)

function merlon(k,p,l,r,h,wide,origin){
 const front=.012,back=-wide
 const corners=[[l,front],[r,front],[r,back],[l,back]]
 const top=h+.864,cap=top-.109
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
  const shade=i%2?.83:.96
  k.face(parapet,p(x,h,z),p(u,h,v),p(u,cap,v),p(x,cap,z),shade,[h,h,cap,cap])
  k.face(header,p(x,cap,z),p(u,cap,v),p(u,top,v),p(x,top,z),shade,[origin+x,origin+u,origin+u,origin+x])
 }
 k.face(header,p(l,top,front),p(r,top,front),p(r,top,back),p(l,top,back),1,[origin+l,origin+r,origin+r,origin+l])
 k.face(chase,p(l,h+.726,.016),p(r,h+.726,.016),p(r,h+.779,.016),p(l,h+.779,.016))
}

function parapets(k,p,len,count,h,wide,origin){
 const crown=k.near?h-(count?.085:.125):h
 const slots=k.fine?count:0
 const pitch=len/(count||1)
 const sill=.025
 const front={z:.012,cap:.026,half:.087,head:.25}
 const back={z:-wide,cap:-wide-.014,half:.115,head:.37}
 const across=[origin,origin+len,origin+len,origin]
 for(const {z,cap,half,head} of [front,back]){
  const face=(x,u,a,b)=>k.face(parapet,p(x,a,z),p(u,a,z),p(u,b,z),p(x,b,z),1,[a,a,b,b])
  face(0,len,slots?head:-.045,crown)
  if(slots){
   face(0,len,-.045,sill)
   for(let i=0;i<=slots;i++){
    const l=i===0?0:(i-.5)*pitch+half,r=i===slots?len:(i+.5)*pitch-half
    face(l,r,sill,head)
   }
  }
  if(k.near)k.face(header,p(0,crown,z),p(len,crown,z),p(len,h,cap),p(0,h,cap),1,across)
 }
 if(!k.near){
  k.face(coping,p(0,h,front.z),p(len,h,front.z),p(len,h,back.z),p(0,h,back.z))
  return
 }
 k.face(header,p(0,h,front.cap),p(len,h,front.cap),p(len,h,back.cap),p(0,h,back.cap),1,across)
 k.shadow(p(0,.019,-wide),p(len,.019,-wide),p(len,.019,-wide-1.26),p(0,.019,-wide-1.26))
 // Close the exposed ends beside stairs and on the returns to the towers.
 for(const u of [0,len]){
  k.face(parapet,p(u,0,front.z),p(u,0,back.z),p(u,h,back.cap),p(u,h,front.cap),.93,[0,0,h,h])
 }
 // The openings flare towards the walk. Keep the lower course continuous
 // until the tile at the camera is ready.
 for(let i=0;i<slots;i++){
  const u=(i+.5)*pitch
  const q=({z,half,head},side,top)=>p(u+side*half,top?head:sill,z)
  for(const s of [-1,1])k.face(ash,q(back,s,0),q(front,s,0),q(front,s,1),q(back,s,1),.57)
  for(const t of [0,1])k.face(ash,q(back,-1,t),q(front,-1,t),q(front,1,t),q(back,1,t),t?.31:.87)
 }
}

function drains(k,p,len,wide){
 const n=round(len/16)
 for(let i=0;i<n;i++){
  const u=(i+.5)*len/n
  const q=(x,z,h=.009)=>p(u+x,h,-wide-.279-z)
  k.face(drain,q(-.33,-.159),q(.33,-.159),q(.33,.159),q(-.33,.159))
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.139
   k.face(0x302e2c,q(x-.019,-.093,.013),q(x+.019,-.093,.013),q(x+.019,.093,.013),q(x-.019,.093,.013))
  }
 }
}

// The bridge deck falls away from the gate. Measure the stone footing
// above grade, before the moat cuts into the bank.
function footing(data,[x,y,z]){
 return (data.grade?.(x,z)??data.land(x,z))+1.934-y
}

export function margin(k,data,{a,b,len,style,nx,nz,wide,opening,batter}){
 const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,dz=(b[2]-a[2])/len
 const p=(u,h,v=0)=>{
  const shift=batter&&h<0?-h*(batter[0]+u/len*(batter[1]-batter[0])):0
  return [a[0]+dx*u+nx*v+shift,a[1]+dy*u+h,a[2]+dz*u+nz*v]
 }
 const yaw=atan2(dz,dx)
 if(style==='rail'){balustrade(k,p,len,yaw);return}
 const outer=style==='outer'||style==='parade',h=outer?1.21:1
 const strip=(tone,y0,y1,v0,v1=v0)=>k.face(tone,p(0,y0,v0),p(len,y0,v0),p(len,y1,v1),p(0,y1,v1))
 if(!opening){
  if(k.level<0)strip(brick,-17,.025,0)
  else{
   const l=style==='cheek'?-10.02:footing(data,a)
   const r=style==='cheek'?-10.02:footing(data,b)
   // Set the base flush with the battered wall. Even a small offset
   // would move the visible slope away from its collision surface.
   k.face(base,p(0,-17),p(len,-17),p(len,r),p(0,l))
   k.face(mortar,p(0,l),p(len,r),p(len,r+.027),p(0,l+.027))
   k.face(brick,p(0,l+.027),p(len,r+.027),p(len,.025),p(0,.025))
  }
 }
 const count=outer?round(len/2.58):0
 const origin=a[0]*dx+a[2]*dz
 parapets(k,p,len,count,h,wide,origin)
 if(style==='inner'&&k.fine&&!opening)drains(k,p,len,wide)
 if(k.level>=0){
  strip(mortar,-.34,-.235,0,.11)
  strip(coping,-.235,-.075,.11)
  strip(coping,-.075,-.025,.11,0)
  strip(chase,-.232,-.166,.114)
 }
 if(style==='parade'&&k.level>=0){
  const n=ceil(len/6.25)
  for(let i=0;i<n;i++)standard(k,p,(i+.5)*len/n)
 }
 if(style==='flags'&&k.near&&len>8){
  const n=round(len/11.5)
  for(let i=0;i<n;i++)standard(k,p,(i+.46)*len/n)
 }
 if(!outer||k.level<0)return
 for(let i=0;i<count;i++){
  const u=len*(i+.5)/count,w=len/count*.747
  if(k.near)merlon(k,p,u-w/2,u+w/2,h,wide,origin)
  else k.face(stone,p(u-w/2,h),p(u+w/2,h),p(u+w/2,h+.86),p(u-w/2,h+.86))
 }
 if(style!=='parade'&&k.near&&len>8){
  const poles=max(1,round(len/15))
  for(let i=0;i<poles;i++)standard(k,p,(i+.43)*len/poles)
 }
}

function transom(k,q,r,sill,rise,z,low){
 const teak=paint(0x462c28,11,.39),trim=paint(0x4a4141,9,.41)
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
 for(let j=0;j<2;j++)for(let i=-5;i<5;i++){
  const x=(i+.5)*.37,y=low+.22+j*.41
  if(Math.abs(x)>r-.1)continue
  if(y+.078>bound(x))continue
  k.rod(honey,point(x,y),point(x,y,.076),.069,.031,6)
 }
 for(const s of [-1,1]){
  const x=s*.282
  const rim=i=>point(x+.118*cos(i*PI*.2),low+.439+.164*sin(i*PI*.2),.095)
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
 const sill=arch.profile?.sill??(arch.court?-8.16:-6.88),rise=arch.profile?.rise??min(3.24,r*.78)
 const count=k.fine?24:k.near?12:6
 const frontFace=arch.transom?depth-1.28:depth
 const inset=arch.transom?arch.profile.bar+4.41:0
 if(arch.transom){
  for(const u of [-r,r]){
   const shoulder=footing(data,q(u,0,depth))
   k.face(brick,q(u,shoulder,frontFace),q(u,shoulder,depth),q(u,inset,depth),q(u,inset,frontFace))
   k.face(base,q(u,-15,frontFace),q(u,-15,depth),q(u,shoulder,depth),q(u,shoulder,frontFace))
  }
  k.face(mortar,q(-r,inset,frontFace),q(r,inset,frontFace),q(r,inset,depth),q(-r,inset,depth))
  k.face(brick,q(-r,inset,depth),q(r,inset,depth),q(r,0,depth),q(-r,0,depth))
  transom(k,q,r,sill,rise,frontFace-.546,arch.profile.bar)
 }
 const dark=paint(0x716e6b,17),plinth=paint(0x837f79,18,.18)
 const falloff=[0,1,1,0]
 for(const dir of [-1,1]){
  const d=dir*r
  k.face(dark,q(d,-16,0),q(d,-16,frontFace),q(d,sill,frontFace),q(d,sill,0),1,falloff,[-16-sill,-16-sill,0,0])
  if(!k.near)continue
  const x=dir*(r-.052)
  const start=footing(data,q(d,0,0)),end=footing(data,q(d,0,depth))
  k.face(plinth,q(x,-15,0),q(x,-15,frontFace),q(x,end,frontFace),q(x,start,0),.78,falloff)
  k.face(iron,q(x,sill-.174,0),q(x,sill-.174,frontFace),q(x,sill-.08,frontFace),q(x,sill-.08,0))
  for(let z=2.35;z<frontFace;z+=4.55){
   k.glow(q(x*.921,sill-.18,z),.78)
   k.face(lamp,q(x,sill-.24,z-.35),q(x,sill-.24,z+.35),q(x,sill-.121,z+.35),q(x,sill-.121,z-.35))
  }
 }
 // Carry the running distance over the curve so the lining keeps its
 // bond at the crown. The same distance indexes the radial rings.
 const lining=paint(0x686663,25),ring=paint(0x8b8986,24)
 const band=min(.929,(arch.halfPier??1)-.038)
 const rings=round(band/.31)
 const step=k.near?.032:0
 let arc=0
 for(let i=0;i<count;i++){
  const A=PI*i/count,B=PI*(i+1)/count
  const pt=(angle,z,thickness=0)=>q((r+thickness)*cos(angle),sill+(rise+thickness)*sin(angle),z)
  const next=arc+hypot(r*(cos(B)-cos(A)),rise*(sin(B)-sin(A)))
  const distance=[arc,next,next,arc]
  k.face(lining,pt(A,-step),pt(B,-step),pt(B,frontFace+step),pt(A,frontFace+step),.83,[0,0,1,1],distance)
  for(const front of [0,frontFace]){
   const ext=front===0?-1:1
   const cap=front>0?inset:0
   k.face(brick,pt(A,front),pt(B,front),q(r*cos(B),cap,front),q(r*cos(A),cap,front))
   if(!k.near)continue
   const outer=front+ext*step
   if(!i||i===count-1){
    const end=i?B:A
    k.face(mortar,pt(end,front),pt(end,outer),pt(end,outer,band),pt(end,front,band+.026),.81)
   }
   k.face(ring,pt(A,outer),pt(B,outer),pt(B,outer,band),pt(A,outer,band),1,[0,0,rings,rings],distance)
   k.face(mortar,pt(A,outer,band),pt(B,outer,band),pt(B,front,band+.026),pt(A,front,band+.026),.84)
  }
  arc=next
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
   k.face(wood,q(x,-12,.9),q(x,-12,3.4),q(x,sill,3.4),q(x,sill,.9),.47)
   if(k.fine)for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const y=-11.64+i*.58,z=1.21+j*.47
    k.rod(honey,q(x,y,z),q(x-dir*.062,y,z),.067,.034,5)
   }
  }
 }
}

function pavement(k,data,[a,b,c,d],tone,offset=.095,axis=null){
 const w=hypot(b[0]-a[0],b[2]-a[2]),len=hypot(d[0]-a[0],d[2]-a[2])
 const n=ceil(w/8),m=ceil(len/8)
 function p(x,z){
  const [u,,v]=mix(mix(a,b,x/n),mix(d,c,x/n),z/m)
  return [u,data.land(u,v)+offset,v]
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(axis!==null){
   const step=u=>min(i+1,max(i,n*(u+axis-a[0])/(b[0]-a[0])))
   const strips=[i,step(-3.09),step(-3),step(3),step(3.09),i+1]
   for(let h=0;h<5;h++){
    const l=strips[h],r=strips[h+1]
    if(l===r)continue
    const finish=h===2?paint(0xbab7b1,16,.147):h%2===1?mortar:tone
    k.face(finish,p(l,j),p(r,j),p(r,j+1),p(l,j+1))
   }
  }else if(k.near&&w>12){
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
  if(w<=6.1&&len>7){
   k.shadow(q(0,m/2),q(n,m/2),q(n,0),q(0,0),.77)
   k.shadow(q(0,m/2),q(n,m/2),q(n,m),q(0,m),.77)
  }
  if(w>12)for(let i=0;i<n;i++){
   k.shadow(q(i,0),q(i+1,0),q(i+1,dz),q(i,dz),.48)
   k.shadow(q(i,m),q(i+1,m),q(i+1,m-dz),q(i,m-dz),.48)
  }
 }
}

const planks=[0x9f9588,0xa1988c,0x999186,0xa5998d,0x9c9488].map(color=>paint(color,8,.247))

function boardwalk(k,[a,b,c,d]){
 const under=([x,y,z])=>[x,y-1.11,z]
 k.face(iron,a,b,under(b),under(a))
 k.face(iron,c,d,under(d),under(c))
 k.face(mortar,under(a),under(d),under(c),under(b))
 if(a[2]<984||a[2]>=1028){
  k.face(top,a,b,c,d)
  return
 }
 const len=b[2]-a[2],n=round(len/.32)
 const p=(u,v,h=0)=>[(a[0]+d[0])/2+u,a[1]+h+v*(b[1]-a[1])/len,a[2]+v]
 k.face(top,a,b,p(-3.76,len),p(-3.76,0))
 k.face(top,p(3.76,0),p(3.76,len),c,d)
 k.face(k.near?0x574b3e:planks[0],p(-3.76,0),p(-3.76,len),p(3.76,len),p(3.76,0))
 if(!k.near)return
 for(let i=0;i<n;i++){
  const l=i*len/n+.007,r=(i+1)*len/n-.007
  const split=[-1.28,.88,-.34,1.365,-.733,.157,-1.038,.451][i%8]
  for(const [x,w,offset] of [[-3.75,split-.006,0],[split+.006,3.75,2]]){
   const mat=planks[(i*3+offset)%planks.length]
   k.face(mat,p(x,l,.027),p(x,r,.027),p(w,r,.027),p(w,l,.027))
   k.face(mat,p(x,l,.027),p(w,l,.027),p(w,l-.005,.002),p(x,l-.005,.002),.585)
   k.face(mat,p(x,r,.027),p(w,r,.027),p(w,r+.005,.002),p(x,r+.005,.002),1.32)
   if(k.fine)for(const u of [x+.102,w-.102]){
    const m=(l+r)/2
    k.face(iron,p(u-.015,m,.032),p(u,m+.015,.032),p(u+.015,m,.032),p(u,m-.015,.032))
   }
  }
 }
}

export function paving(k,data,piece){
 const {points,kind,arch}=piece
 if(kind==='elbow')return elbow(k,data,points,arch)
 if(kind==='bridge')return boardwalk(k,points)
 const [a,b,c,d]=points
 if(kind==='yard'){
  const tone=piece.axis===null?paint(0xa29c90,2,.17):paint(0x8d8f90,2,.147)
  pavement(k,data,points,tone,.095,piece.axis)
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
  const deck=Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2])?eastWest:northSouth
  k.face(kind==='wall'||kind==='ramp'?deck:top,a,b,c,d)
 }
 if(arch)vault(k,data,piece)
}

function capstan(k,foot,u){
 const lid=paint(0x565861,9,.26),edge=paint(0x2a2a30,9,.14)
 const x=u-Math.sign(u)*.61
 const q=(a,h,z)=>foot(x+a,h,2.175+z)
 k.box(base,...q(0,.536,0),1.572,1.211,3.07)
 k.box(mortar,...q(0,1.118,0),1.617,.125,3.059)
 k.box(iron,...q(0,1.292,0),1.49,.284,2.92)
 for(const sign of [-1,1]){
  const z=sign*1.535
  k.face(lid,q(-.803,1.411,z),q(.803,1.411,z),q(.803,2.12,0),q(-.803,2.12,0))
  const v=.782*sign
  k.face(edge,q(v,1.39,1.51),q(v,1.39,-1.51),q(v,2.103,0))
  k.rod(edge,q(v,1.41,z),q(v,2.12,0),.045,.045)
  k.rod(edge,q(-.806,1.41,z),q(.806,1.41,z),.05,.05)
  if(k.fine)for(const a of [-.507,.507]){
   k.rod(iron,q(a,1.451,z),q(a,1.638,.678*z),.047,.034)
   k.box(edge,...q(a,1.457,.975*z),.158,.054,.146)
  }
 }
 k.rod(iron,q(-.821,2.127,0),q(.821,2.127,0),.048,.048)
 if(k.fine)for(let i=0;i<5;i++)k.box(edge,...q(0,.31+.145*i,1.539),1.281,.079,.045)
}

function chain(k,p,u,base){
 const n=k.fine?94:9
 const side=Math.sign(u)
 const top=p(u,10.73)[1],foot=base(u,.539)[1],fall=top-foot
 const at=t=>p(u+side*(.303-.273*t),10.73-fall*t-.44*sin(t*PI),.385+14*t)
 for(let i=0;i<n;i++){
  if(!k.fine){k.rod(iron,at(i/n),at((i+1)/n),.069,.071,5);continue}
  const t=(i+.5)/n,s=i%2===0?-1:1
  const [x,y,z]=at(t)
  const slope=fall+.44*PI*cos(PI*t)
  const pitch=atan2(-slope,14)
  const link=j=>{
   const a=j*PI/3
   return [[.142,.071,.019],[.142,.071,-.019],[.092,.027,0]].map(([r,w,v])=>{
    const b=.707*(w*sin(a)+s*v),d=.707*(s*w*sin(a)-v),c=r*cos(a)
    return [x+b,y+c*sin(pitch)+d*cos(pitch),z+c*cos(pitch)-d*sin(pitch)]
   })
  }
  let l=link(0)
  for(let j=1;j<=6;j++){
   const r=link(j)
   for(let m=0;m<3;m++)k.face(iron,l[m],r[m],r[(m+1)%3],l[(m+1)%3])
   l=r
  }
 }
 const end=at(1)
 k.box(iron,-63+u,end[1]-.209,994.35,.289,.484,.323)
 k.box(iron,-63+u,end[1]-.448,994.35,.415,.095,.47)
 if(!k.near)return
 const sleeve=paint(0x555458,9,.24),rim=paint(0x25272b,9,.15)
 const axle=(r,h,z)=>p(u+side*r,h,z)
 k.rod(iron,axle(.075,10.59,.342),axle(.558,10.59,.342),.165,.165,9)
 for(const a of [.146,.428]){
  k.rod(rim,axle(a,10.59,.342),axle(a+.098,10.59,.342),.324,.324,12)
  k.rod(sleeve,axle(a+.037,10.59,.342),axle(a+.065,10.59,.342),.341,.341,12)
 }
 const stay=s=>p(u-side*(1.613-s*1.57),10.77-3.829*s,.428+s*.121)
 k.rod(iron,stay(0),stay(1),.041,.041,6)
 k.rod(sleeve,stay(.647),stay(.779),.079,.083,8)
 k.rod(rim,stay(.627),stay(.649),.111,.095,7)
 k.rod(rim,stay(.779),stay(.8),.095,.111,7)
 k.rod(iron,p(u,6.86),stay(1),.16,.091,9)
 for(const t of [-1,1]){
  k.box(rim,...base(u+t*.166,.381,14.31),.061,.58,.436)
  k.rod(sleeve,base(u+t*.151,.52,14.31),base(u+t*.269,.52,14.31),.087,.084,7)
 }
}

function cloudEnd(k,p,dir,beam,height,scale){
 const navy=paint(0x303545,8,.219)
 const point=(u,v,d)=>p(dir*(beam+u*scale),height+v*scale,d)
 const volume=(u,v,w,h,d)=>k.box(navy,...point(u,v,d),w*scale,h*scale,.584)
 volume(-.08,0,.32,.59,0)
 const lip=(t,d)=>point(.33+.61*cos(t),.34*sin(t)+.11*cos(t),d)
 for(let i=0;i<16;i++){
  const a=i*PI/8,b=(i+1)*PI/8
  k.face(navy,lip(a,-.27),lip(a,.27),lip(b,.27),lip(b,-.27))
  for(const face of [-.27,.27]){
   k.face(navy,point(.33,0,face),lip(a,face),lip(b,face))
  }
 }
 const curl=t=>point(.32+.53*(1.-t)*cos(-2.87+10.47*t),.29*(1.-t)*sin(-2.87+10.47*t),.312)
 for(let i=0;i<22;i++)k.rod(iron,curl(i/22),curl((i+1)/22),.068*scale,.061*scale,5)
}

export function drawbridge(k,y){
 const foot=(u,h,z=0)=>[-63+u,y+h,980+z]
 const p=(u,h,z=0)=>foot(u,h+1.19,z)
 const grey=paint(0x404457,9,.357)
 const timber=paint(0x363b50,8,.246)
 k.glow(foot(0,.13,1),-4.4,.271,.133,.037)
 for(const [h,w] of [[7.71,14],[10.72,15.8]]){
  k.box(timber,...p(0,h),w,.717,.63)
  k.box(iron,...p(0,h+.339),w+.26,.086,.739)
  k.box(iron,...p(0,h-.342),w+.15,.055,.695)
  if(k.near)for(const dir of [-1,1]){
   cloudEnd(k,p,dir,w/2,h,1)
   if(k.fine){
    for(const u of [1.48,3.636,5.617]){
     k.box(iron,...p(dir*u,h,.336),.07,.673,.072)
     for(const t of [-.194,.194])k.rod(grey,p(dir*u,h+t,.365),p(dir*u,h+t,.411),.047,.032,6)
    }
    for(const t of [-.174,.071])k.box(iron,...p(dir*w*.25,h+t,.317),w*.5,.019,.014)
    for(const u of [5.44,5.91,6.38]){
     k.box(grey,...p(dir*u,h-.458),.562,.211,.428)
     cloudEnd(k,p,dir,u-.168,h-.553,.42)
    }
   }
  }
 }
 k.box(grey,...p(0,9.24),10.2,2.78,.36)
 tablet(k,p)
 for(const dir of [-1,1]){
  const u=dir*5
  if(k.level<0){k.rod(grey,foot(u,-.3),p(u,13.6),.54,.41,4);continue}
  k.glow(foot(u,1.41,.711),1.93)
  k.rod(grey,foot(u,-.3),p(u,12.45),.454,.368,12)
  for(const h of [.61,7.68,10.75,12.21])k.rod(iron,p(u,h-.19),p(u,h+.13),.515,.53,12)
  k.rod(base,foot(u,-.25),foot(u,1.84),.653,.558,8)
  k.rod(grey,p(u,12.45),p(u,13.77),.331,.026,8)
  k.rod(iron,p(u,12.45),p(u,12.67),.564,.519,9)
  for(let j=0;j<6;j++)k.rod(grey,p(u,12.37+j*.18),p(u,12.46+j*.18),.413-j*.046,.432-j*.044,6)
  k.rod(iron,p(u,13.029),p(u,13.32),.278,.345,10)
  k.rod(grey,p(u,13.32),p(u,13.73),.349,.16,10)
  k.rod(iron,p(u,13.73),p(u,14.123),.136,.012,8)
  chain(k,p,u,foot)
  capstan(k,foot,u)
  if(k.fine){
   for(const h of [7.71,10.72]){
    k.box(grey,...p(u,h,.395),.638,.889,.323)
    k.rod(honey,p(u,h,.554),p(u,h,.63),.124,.033,8)
    for(const s of [-1,1]){
     k.rod(iron,p(u,h-1.309),p(u+s*1.127,h-.262),.152,.095)
     if(s===dir||h<8.){
      k.rod(grey,p(u+s*.762,h-.71),p(u+s*1.113,h-.71),.12,.094)
      cloudEnd(k,p,s,u*s+.49,h-.932,.561)
     }
    }
   }
   k.rod(mortar,foot(u,1.682),foot(u,1.745),.629,.618,8)
   k.rod(iron,foot(u,.13),foot(u,.261),.73,.714,8)
  }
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

export function courtStandard(k,{x,y,z,dir}){
 if(k.level<0)return
 const pos=(u,h,d=0)=>[x+dir*u,y+h,z+d]
 standard(k,(u,h,d)=>pos(-u,h,d+.78),0)
 const china=paint(0x243038,9,.061)
 for(const u of [.764,1.445]){
  const body=(tone,h,d,w,r,l)=>k.box(tone,...pos(u,h,d),w,r,l)
  body(iron,.051,0,.41,.141,.42)
  body(china,.492,0,.528,.812,.462)
  body(iron,.916,0,.56,.078,.502)
  if(!k.fine)continue
  body(0x13181a,.752,.233,.359,.127,.021)
  body(u<1?0x4c8197:0x656869,.623,.239,.223,.058,.014)
  body(0xb1b7b6,.473,.232,.157,.146,.012)
  body(china,.473,.241,.101,.094,.011)
  for(const s of [-1,1])k.shadow(pos(u-.263,.022,s*.22),pos(u+.263,.022,s*.22),
   pos(u+.38,.022,s*.51),pos(u-.38,.022,s*.51),.38)
 }
}

export function streetLantern(k,{x,y,z,dir}){
 if(k.level<0)return
 const q=(u,h)=>[x,y+h,z-dir*u]
 const silk=paint(0xc19956,12,1.774)
 k.rod(iron,q(0,0),q(0,5.36),.114,.069,7)
 k.rod(iron,q(0,.012),q(0,.563),.271,.189,8)
 k.rod(iron,q(-.21,4.818),q(1.5,4.818),.086,.071,6)
 k.rod(iron,q(0,4.17),q(.68,4.816),.062,.056,5)
 k.rod(iron,q(1.024,4.86),q(1.024,4.397),.027,.026)
 for(const s of [-1,1]){
  k.rod(silk,q(1.024,3.968),q(1.024,3.968+.329*s),.468,.334,12)
  k.rod(silk,q(1.024,3.968+.329*s),q(1.024,3.968+.426*s),.334,.159,12)
  k.rod(honey,q(1.024,3.968+.426*s),q(1.024,3.968+.494*s),.169,.146,9)
 }
 k.rod(wood,q(1.024,3.474),q(1.024,3.206),.087,.112)
 k.glow(q(1.024,3.964),2.91,.327,.204,.074)
 k.glow(q(1.024,.164),-4.48,.399,.247,.089)
 if(k.fine)for(const j of [-1,1]){
  for(let i=0;i<7;i++){
   const bend=u=>q(j*(.32+.297*cos(u)),4.968+.318*sin(u))
   k.rod(iron,bend(i*.435),bend((i+1)*.435),.046,.039)
  }
 }
}

export function directionSign(k,{x,y,z,face,arrow},label){
 if(k.level<0)return
 const p=(u,h,t=0)=>[x+face*u,y+h,z+face*t]
 const box=(tone,u,h,t,w,d,b)=>k.box(tone,...p(u,h,t),w,d,b)
 for(const s of [-1,1]){
  box(base,s*.924,.168,0,.407,.268,.54)
  box(iron,s*.924,.982,0,.128,1.49,.161)
  box(honey,s*.924,.335,0,.166,.074,.187)
 }
 box(iron,0,1.657,0,2.581,.894,.226)
 box(honey,0,2.047,0,2.65,.051,.276)
 box(honey,0,1.27,0,2.65,.048,.276)
 const v=arrow*.862
 const next=(u,h)=>p(v+arrow*u,1.66+h,.13)
 k.face(lamp,next(-.224,-.055),next(0,-.055),next(0,.055),next(-.224,.055))
 k.face(lamp,next(0,-.174),next(.233,0),next(0,.174))
 const u=-arrow*.312
 k.title(label,p(u-.827,1.347,.133),p(u+.827,1.347,.133),p(u+.827,1.965,.133),p(u-.827,1.965,.133))
 k.glow(p(0,2.028,.155),.929,.146,.086,.051)
}

// South-facing stone drum and paired bronze-studded stands in the outer court.
export function monument(k,{x,y,z,stands}){
 const marble=paint(0xd3cdc0,13,.71)
 const limestone=paint(0xbcb7ac,13,.5)
 const block=(tone,u,h,w,height,d)=>k.box(tone,x+u,y+h,z,w,height,d)
 function relief(u,h,v,r,tone,trim){
  const pt=(a,radius,offset)=>[x+u+r*radius*cos(a),y+h+r*radius*sin(a),z+v+r*offset]
  if(!k.near)return
  const segments=k.fine?32:12
  for(let i=0;i<segments;i++){
   const a=2*PI*i/segments,b=2*PI*(i+1)/segments
   const strip=(color,r0,v0,r1,v1)=>k.face(color,pt(a,r0,v0),pt(b,r0,v0),pt(b,r1,v1),pt(a,r1,v1))
   strip(trim,1,0,.96,.053)
   strip(tone,.96,.053,.881,.058)
   strip(trim,.881,.058,.841,.017)
   strip(trim,.841,.017,.029,.017)
   if(!k.fine)continue
   const m=(a+b)/2
   const tip=pt(m,i%2===0?.846:.704,.072)
   const peak=pt(m,.443,.17)
   const left=pt(a,.39,.021),right=pt(b,.39,.021)
   k.face(tone,peak,left,tip)
   k.face(tone,peak,tip,right)
   k.face(tone,left,peak,right,pt(m,.135,.038))
  }
  k.rod(trim,pt(0,0,.009),pt(0,0,.172),r*.27,r*.218,12)
  k.rod(tone,pt(0,0,.172),pt(0,0,.237),r*.218,.001,12)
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
 relief(0,4.795,.465,1.367,marble,limestone)
 relief(0,1.757,1.011,.79,marble,limestone)
 for(const [u,h] of stands){
  block(iron,u,.298,3.38,.595,1.671)
  block(wood,u,h/2,2.91,h,1.056)
  block(iron,u,h/2,2.58,h-.307,1.143)
  block(wood,u,h-.037,3.155,.194,1.255)
  relief(u,h*.577,.577,.638,honey,iron)
  if(k.fine){
   block(wood,u,.392,3.11,.251,1.78)
   for(const v of [.218,.525,h-.359])block(iron,u,v,3.12,.154,v<.6?1.82:1.18)
   for(const v of [.288,h-.287])for(let i=-4;i<=4;i++){
    const p=z0=>[x+u+i*.299,y+v,z+z0+(v<.6?.324:0)]
    k.rod(honey,p(.614),p(.672),.055,.006,5)
   }
  }
  if(k.fine)for(const dir of [-1,1])for(let j=0;j<6;j++){
   const pt=v=>[x+u+dir*1.31,y+.601+j*(h-.847)/5,z+v]
   k.rod(honey,pt(.54),pt(.616),.058,.049)
  }
 }
}
