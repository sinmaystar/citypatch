import {onWalk,standardHeight,binHeight} from './crest.js'
import {westStandards} from './west-standards.js'
import {paint} from './materials.js'
import {parapets} from './parapets.js'
import {standard} from './standards.js'
import {timberStart,timberHalfWidth} from './bridge.js'

const {PI,hypot,min,max,sin,cos,round,ceil,atan2}=Math
const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
const brick=paint(0xaca192,6,.176),base=paint(0xb4ad9e,5,.235),stone=paint(0x918f8b,1,.13)
const older=paint(0x8a8379,42,.178),restored=paint(0xb7aea0,42,.186)
const courses=paint(0xa19a89,43,.189),jamb=paint(0x6d6963,44)
const surround=paint(0xabaaa7,45),barrel=paint(0x625d59,46),inside=paint(0x696461,47)
const aged=paint(0x977f72,34,.191),courtBrick=paint(0xa6a094,34,.169)
const westWalk=paint(0x8e9090,49,.187)
const eastWest=paint(0x9e9b97,21,.20),northSouth=paint(0x9e9b97,22,.20)
const top=paint(0xa49f97,2,.20),coping=paint(0x9e9b96,2,.26)
const mortar=paint(0x706e69,1,.062),lamp=paint(0xc0b591,0,-1.45),iron=paint(0x3b3e45,9,.16)
const honey=paint(0x977846,10,.61),wood=paint(0x503328,11,.26)

function balustrade(k,p,len,yaw,stonePier){
 if(k.level<0){
  k.face(iron,p(0,.69,-.139),p(len,.69,-.139),p(len,.94,-.139),p(0,.94,-.139))
  return
 }
 const n=ceil(len/2.55)
 for(const h of [.11,.91])k.rod(iron,p(0,h,-.14),p(len,h,-.14),.072,.072,6)
 k.shadow(p(0,.032,-.099),p(len,.032,-.099),p(len,.032,-.82),p(0,.032,-.82),.53)
 for(let i=0;i<=n;i++){
  const u=len*i/n,q=p(u,.52,-.14)
  if(i===n&&Math.abs(q[0]+63)>5&&Math.abs(q[2]-timberStart)<.03)continue
  k.box(iron,...q,.226,1.19,.226,yaw)
  if(stonePier){
   k.box(brick,...q,.492,1.143,.333,yaw)
   k.box(base,...p(u,1.129,-.14),.543,.159,.403,yaw)
   if(k.near){
    k.box(iron,...p(u,1.034,-.14),.493,.047,.369,yaw)
    k.box(honey,...p(u,.725,-.321),.278,.461,.038,yaw)
   }
  }
  if(!k.fine)continue
  if(!stonePier)k.box(iron,...p(u,1.12,-.14),.317,.126,.317,yaw)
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

// The bridge deck falls away from the gate. Measure the stone footing
// above grade, before the moat cuts into the bank.
function footing(data,[x,y,z],rise=1.934){
 return (data.grade?.(x,z)??data.land(x,z))+rise-y
}

// The uplights and the shade from the coping follow the walk.
// A metre on the spandrel is the same as a metre on the adjacent pier.
const fall=(a,b,c=0,d=0)=>[-a/10,-b/10,-c/10,-d/10]

// Leave the edges of each archery slot level on the sloping wings.
// The masonry above and below follows the rampart. Inside the narrow
// opening the reveal tapers towards a dark timber shutter.
function loopholes(k,p,len,dy,l,r,count){
 const shade=paint(0x494549,1,.093),wood=paint(0x2d2725,11,.142)
 const pitch=len/count
 const foot=x=>l+(r-l)*x/len+.027
 const panel=(a,b,low,high)=>{
  const l=low(a),r=low(b),x=high(b),y=high(a)
  k.face(brick,p(a,l),p(b,r),p(b,x),p(a,y),1,fall(l,r,x,y))
 }
 const top=()=>.025
 let start=0
 for(let i=0;i<count;i++){
  const c=(i+.5)*pitch,a=c-.314,b=c+.314
  const height=h=>x=>h+dy*(c-x)
  const jamb=(x,y,v=0)=>p(x,y+dy*(c-x),v)
  let bottom=foot
  panel(start,a,foot,top)
  for(const h of [-6.124,-3.387]){
   panel(a,b,bottom,height(h-.364))
   const d=k.near?-.401:-.016
   const shutter=(w,t,v)=>[
    jamb(c-w,h-t,v),jamb(c+w,h-t,v),jamb(c+w,h+t,v),jamb(c-w,h+t,v)
   ]
   const mouth=shutter(.314,.364,0),back=shutter(.213,.301,d)
   k.face(wood,...back)
   for(let j=0;j<4;j++){
    const u=(j+1)%4
    k.face(j===0?stone:shade,mouth[j],mouth[u],back[u],back[j])
   }
   if(k.fine)for(const x of [c-.109,c+.109]){
    k.rod(iron,jamb(x,h-.312,d+.016),jamb(x,h+.312,d+.016),.015,.015,4)
   }
   bottom=height(h+.364)
  }
  panel(a,b,bottom,top)
  start=b
 }
 panel(start,len,foot,top)
}

// Two pale lips frame the channels down the wall above the
// narrow pavement. The channels follow the rake of the old brickwork.
function channel(k,p,u){
 const edge=paint(0xcfc5ac,1,.051),bed=paint(0x767060,1,.051)
 const strip=(tone,l,r,a,b)=>{
  const v=(x,y,z)=>p(u+x,y,z)
  k.face(tone,v(l,-12.4,a),v(r,-12.4,b),v(r,-.171,b),v(l,-.171,a))
 }
 strip(bed,-.088,.088,.026,.026)
 for(const s of [-1,1]){
  strip(edge,s*.088,s*.16,.051,.051)
  strip(bed,s*.16,s*.175,.051,0)
  strip(bed,s*.088,s*.088,.026,.051)
 }
}

// Across a changing batter a pair of large triangles would cut
// across the sloping contact surface. Split the twisted face into
// narrow strips to keep the setback error under 3 cm.
function battered(k,p,data,piece,face){
 const {a,b,batter,len,plinth}=piece
 const n=Math.max(1,ceil(Math.abs(batter[2]-batter[3])/.006))
 const l=footing(data,a,plinth),r=footing(data,b,plinth)
 for(let i=0;i<n;i++){
  const u=len*i/n,v=len*(i+1)/n
  const x=l+(r-l)*i/n,y=l+(r-l)*(i+1)/n
  if(k.level<0){
   k.face(face,p(u,-17),p(v,-17),p(v,.025),p(u,.025),1,fall(-17,-17))
   continue
  }
  k.face(courses,p(u,-17),p(v,-17),p(v,y),p(u,x),1,[-17-x,-17-y,0,0])
  k.face(mortar,p(u,x),p(v,y),p(v,y+.027),p(u,x+.027))
  k.face(face,p(u,x+.027),p(v,y+.027),p(v,.025),p(u,.025),1,fall(x,y))
 }
 if(piece.drain&&k.level>=0)channel(k,p,len*(piece.drain-a[0])/(b[0]-a[0]))
}

export function margin(k,data,piece){
 const {a,b,len,style,nx,nz,opening,batter}=piece
 const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,dz=(b[2]-a[2])/len
 const p=(u,h,v=0)=>{
  const shift=i=>batter&&h<0&&i<batter.length?-h*(batter[i]+u/len*(batter[i+1]-batter[i])):0
  return [a[0]+dx*u+nx*v+shift(0),a[1]+dy*u+h,a[2]+dz*u+nz*v+shift(2)]
 }
 const yaw=atan2(dz,dx)
 if(style==='rail'){
  balustrade(k,p,len,yaw,a[2]<=timberStart&&b[2]<=timberStart&&Math.abs(a[0]+63)>5)
  return
 }
 const strip=(tone,y0,y1,v0,v1=v0)=>k.face(tone,p(0,y0,v0),p(len,y0,v0),p(len,y1,v1),p(0,y1,v1))
 if(!opening){
  // Both slopes diverge on the weathered round corner alone.
  const radial=batter&&batter[0]!==batter[1]&&batter[2]!==batter[3]
  const gallery=style==='gallery'
  const pier=a[0]>=-805.2&&b[0]<=-761.5
  const curtain=radial?aged:gallery||style==='wing'||style==='screen'?courtBrick:brick
  const face=piece.plinth?(pier?restored:older):curtain
  if(piece.plinth&&pier&&k.near)strip(0x262729,-6.57,-6.53,.014)
  if(piece.plinth)battered(k,p,data,piece,face)
  else if(k.level<0||gallery)k.face(face,p(0,-17),p(len,-17),p(len,.025),p(0,.025),1,fall(-17,-17))
  else{
   const l=style==='cheek'?-10.02:footing(data,a)
   const r=style==='cheek'?-10.02:footing(data,b)
   k.face(base,p(0,-17),p(len,-17),p(len,r),p(0,l))
   k.face(mortar,p(0,l),p(len,r),p(len,r+.027),p(0,l+.027))
   if(piece.arrows)loopholes(k,p,len,dy,l,r,piece.arrows)
   else k.face(face,p(0,l+.027),p(len,r+.027),p(len,.025),p(0,.025),1,fall(l,r))
  }
 }
 const station=u=>{
  if(Math.abs(dx)>.98)return a[0]+u*dx
  if(Math.abs(dz)>.98)return a[2]+u*dz
  return a[0]*dx+a[2]*dz+u
 }
 parapets(k,p,piece,station)
 if(k.level>=0){
  strip(mortar,-.34,-.235,0,.11)
  strip(coping,-.235,-.075,.11)
  strip(coping,-.075,-.025,.11,0)
 }
 if(style==='parade'&&k.level>=0){
  const n=ceil(len/6.25)
  for(let i=0;i<n;i++)standard(k,p,(i+.5)*len/n)
 }
 if(style==='wing'&&k.level>=0){
  const post=(u,h,v)=>p(u,h*.735,v*.414)
  for(let i=0;i<2;i++)standard(k,post,(i+.42)*len/2)
 }
 if(style==='gallery'&&k.level>=0){
  const axis=a[0]+63
  const post=(u,h,v)=>p(u,h*.872,v*.414)
  for(let i=0;i<8;i++)standard(k,post,axis+.45+(i-3.5)*11.39)
  if(k.near)for(const t of [-24.32,0,24.32]){
   const x=axis+t
   // Stone discharge spouts interrupt the long horizontal coping.
   const pipe=(u,h,v)=>p(x+u,h,v)
   k.face(mortar,pipe(-.237,.096,0),pipe(.237,.096,0),pipe(.237,-.26,.843),pipe(-.237,-.26,.843))
   k.face(stone,pipe(-.237,-.14,0),pipe(.237,-.14,0),pipe(.237,-.48,.843),pipe(-.237,-.48,.843))
   k.face(iron,pipe(-.237,-.26,.843),pipe(.237,-.26,.843),pipe(.237,-.48,.843),pipe(-.237,-.48,.843))
   for(const sign of [-1,1]){
    const side=(h,v)=>pipe(sign*.237,h,v)
    k.face(stone,side(.096,0),side(-.14,0),side(-.48,.843),side(-.26,.843))
    k.rod(coping,side(.083,0),side(-.265,.831),.061,.079,5)
   }
  }
 }
 if((style==='flags'||style==='threshold')&&k.near&&len>8){
  const n=round(len/11.5)
  // Keep the posts on the parapet beside the gatehouse walk.
  const post=style==='threshold'?(u,h,v)=>p(u,h,v*.414):p
  for(let i=0;i<n;i++)standard(k,post,(i+.46)*len/n)
 }
 if(style==='outer'&&k.near&&len>8){
  // At the first western bastion the standard stands at the corner,
  // clear of the low gable and its overhanging tiles.
  if(piece.crest||westStandards(a,b)||a[0]===-199.875&&a[2]===859.375)return
  const poles=max(1,round(len/15))
  for(let i=0;i<poles;i++)standard(k,p,(i+.43)*len/poles)
 }
}

function transom(k,q,r,sill,rise,z,{bar:low,depth}){
 const teak=paint(0x462c28,11,.39),trim=paint(0x4a4141,9,.41)
 const point=(x,y,d=0)=>q(x,y,z+d)
 const bound=x=>sill+rise*Math.sqrt(max(0,1-(x/r)**2))
 const half=r*Math.sqrt(1-((low-sill)/rise)**2)
 const n=k.fine?30:12
 for(let i=0;i<n;i++){
  const a=2*half*i/n-half,b=2*half*(i+1)/n-half
  const h=bound(a),j=bound(b)
  k.face(teak,point(a,low),point(b,low),point(b,j),point(a,h))
  k.face(teak,point(a,low),point(b,low),point(b,low,-depth),point(a,low,-depth))
  k.face(teak,point(a,low,-depth),point(b,low,-depth),point(b,j,-depth),point(a,h,-depth))
 }
 if(!k.near)return
 const strip=(color,l,r,y,h,d)=>k.face(color,point(l,y,d),point(r,y,d),point(r,h,d),point(l,h,d))
 strip(trim,-r,r,low,low+.099,.022)
 strip(iron,-.033,.033,low,bound(0),.037)
 for(let j=0;j<3;j++)for(let i=-6;i<6;i++){
  const x=(i+.5)*.352,y=low+.284+j*.551
  if(y+.08>bound(x)||j===2&&Math.abs(x)<.487)continue
  k.rod(honey,point(x,y),point(x,y,.063),.056,.028,7)
 }
 for(const s of [-1,1]){
  const x=s*.282
  const pivot=low+1.469
  k.rod(honey,point(x,pivot),point(x,pivot,.108),.109,.061,8)
  const rim=i=>point(x+.119*cos(i*PI*.2),pivot-.127+.154*sin(i*PI*.2),.102)
  for(let i=0;i<10;i++)k.rod(honey,rim(i),rim(i+1),.023,.022,4)
  strip(iron,1.3*s,1.65*s,low-.193,low,.031)
  if(!k.fine)continue
  for(let i=1;i<=8;i++){
   const u=.252*i
   strip(iron,s*(u-.007),s*(u+.007),low+.102,bound(u)-.044,.012)
  }
 }
}

// Close the step between the larger interior vault and the outer
// throat. The two barrels meet square at the iron gate.
function rebate(k,q,inside,r,sill,rise,count){
 const joint=paint(0x625e59,1,.067)
 const pt=(radius,y,h,t)=>q(radius*cos(t),y+h*sin(t),0)
 const a=t=>pt(r,sill,rise,t)
 const b=t=>pt(inside.r,inside.sill,inside.rise,t)
 for(let i=0;i<count;i++){
  const l=i*PI/count,u=(i+1)*PI/count
  k.face(joint,a(l),a(u),b(u),b(l))
 }
 for(const dir of [-1,1]){
  const x=dir*r,w=dir*inside.r
  k.face(joint,q(x,-15,0),q(w,-15,0),q(w,inside.sill,0),q(x,sill,0))
  if(!k.near)continue
  k.rod(iron,q(x,-13,-.079),q(x,sill,-.079),.073,.084,5)
  for(let i=0;i<6;i++){
   const y=sill-.17-.539*i
   k.rod(honey,q(x,y,-.076),q(x,y,-.194),.064,.047,6)
  }
 }
}

function vaultLamps(k,data,q,d,sill,depth){
 const dir=Math.sign(d),x=d-.045*dir,h=sill-.55
 const cable=0x262729
 k.face(cable,q(x,h,0),q(x,h,depth),q(x,h+.04,depth),q(x,h+.04,0))
 for(const z of [2.35,depth/2,depth-2.35]){
  // Tilt the bezel and lens together, casting light down the pier.
  const p=(u,v,offset=0)=>q(d-dir*(.202+v*.44+offset),h-.12+v,z+u)
  if(k.fine){
   const corners=[[-.233,-.114],[.233,-.114],[.233,.114],[-.233,.114]]
   const front=corners.map(([u,v])=>p(u,v))
   const back=corners.map(([u,v])=>q(d-dir*.012,h-.12+v,z+u))
   k.face(iron,...front)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    k.face(iron,front[i],front[j],back[j],back[i])
   }
  }
  k.face(lamp,p(-.202,-.086,.006),p(.202,-.086,.006),p(.202,.086,.006),p(-.202,.086,.006))
  k.glow(p(0,0,.038),.81,.213,.125,.061)
  const [a,,b]=q(d*.56,h,z)
  k.glow([a,data.land(a,b)+.137,b],-4.11,.106,.057,.019)
 }
}

function vault(k,data,{points,arch}){
 const [a,b,c,d]=points
 const len=hypot(b[0]-a[0],b[2]-a[2]),r=len/2,depth=hypot(d[0]-a[0],d[2]-a[2])
 const q=(x,y,z)=>{
  const t=.5+x/len,v=z/depth
  const p=mix(mix(a,b,t),mix(d,c,t),v)
  p[1]+=y
  if(arch.profile?.rake)p[2]+=arch.profile.rake*y*(1-2*v)
  return p
 }
 const sill=arch.profile?.sill??(arch.court?-8.16:-6.88),rise=arch.profile?.rise??min(3.24,r*.78)
 const count=k.fine?24:k.near?12:6
 if(arch.rebate)rebate(k,q,arch.rebate,r,sill,rise,count)
 const frontFace=depth-(arch.transom?.recess??0)
 const inset=arch.transom?.top??0
 if(arch.transom){
  for(const u of [-r,r]){
   const shoulder=footing(data,q(u,0,depth))
   k.face(brick,q(u,shoulder,frontFace),q(u,shoulder,depth),q(u,inset,depth),q(u,inset,frontFace),1,fall(shoulder,shoulder,inset,inset))
   k.face(base,q(u,-15,frontFace),q(u,-15,depth),q(u,shoulder,depth),q(u,shoulder,frontFace))
  }
  k.face(mortar,q(-r,inset,frontFace),q(r,inset,frontFace),q(r,inset,depth),q(-r,inset,depth))
  k.face(brick,q(-r,inset,depth),q(r,inset,depth),q(r,0,depth),q(-r,0,depth),1,fall(inset,inset))
  transom(k,q,r,sill,rise,depth-arch.transom.offset,arch.transom)
 }
 const dark=paint(0x716e6b,17),plinth=paint(0x837f79,18,.18)
 const falloff=[0,1,1,0]
 const raked=arch.profile?.rake
 for(const dir of [-1,1]){
  const d=dir*r
  if(raked){
   // Carry the stone courses around the reveal, flush with the pier.
   const start=footing(data,q(d,0,0),arch.profile.plinth)
   const end=footing(data,q(d,0,depth),arch.profile.plinth)
   k.face(jamb,q(d,start,0),q(d,end,depth),q(d,sill,depth),q(d,sill,0),1,falloff,[start-sill,end-sill,0,0])
   k.face(inside,q(d,-15,0),q(d,-15,depth),q(d,end,depth),q(d,start,0),1,falloff,[-15-start,-15-end,0,0])
   if(k.near)vaultLamps(k,data,q,d,sill,depth)
   continue
  }
  k.face(dark,q(d,-16,0),q(d,-16,frontFace),q(d,sill,frontFace),q(d,sill,0),1,falloff,[-16-sill,-16-sill,0,0])
  if(!k.near)continue
  const x=dir*(r-.052)
  const start=footing(data,q(d,0,0),arch.profile?.plinth),end=footing(data,q(d,0,depth),arch.profile?.plinth)
  k.face(plinth,q(x,-15,0),q(x,-15,frontFace),q(x,end,frontFace),q(x,start,0),.78,falloff)
  k.face(iron,q(x,sill-.174,0),q(x,sill-.174,frontFace),q(x,sill-.08,frontFace),q(x,sill-.08,0))
  for(let z=2.35;z<frontFace;z+=4.55){
   k.glow(q(x*.921,sill-.18,z),.728,.157,.085,.043)
   k.face(lamp,q(x,sill-.24,z-.35),q(x,sill-.24,z+.35),q(x,sill-.121,z+.35),q(x,sill-.121,z-.35))
  }
 }
 // Carry the running distance over the curve so the lining keeps its
 // bond at the crown. The same distance indexes the radial rings.
 const lining=raked?barrel:paint(0x686663,25),ring=raked?surround:paint(0xa29a8b,24)
 const band=min(raked?1.05:.929,(arch.halfPier??1)-.038)
 const rings=round(band/(raked?.35:.31))
 const step=k.near||raked&&k.level===0?.032:0
 const start=arch.joinsStart?0:-step,end=arch.joinsEnd?frontFace:frontFace+step
 let arc=0
 for(let i=0;i<count;i++){
  const A=PI*i/count,B=PI*(i+1)/count
  const pt=(angle,z,thickness=0)=>q((r+thickness)*cos(angle),sill+(rise+thickness)*sin(angle),z)
  const next=arc+hypot(r*(cos(B)-cos(A)),rise*(sin(B)-sin(A)))
  const distance=[arc,next,next,arc]
  k.face(lining,pt(A,start),pt(B,start),pt(B,end),pt(A,end),.83,[0,0,1,1],distance)
  for(const front of [0,frontFace]){
   if(front===0?arch.joinsStart:arch.joinsEnd)continue
   const ext=front===0?-1:1
   const cap=front>0?inset:0
   k.face(raked?restored:brick,pt(A,front),pt(B,front),q(r*cos(B),cap,front),q(r*cos(A),cap,front),1,
    fall(sill+rise*sin(A),sill+rise*sin(B),cap,cap))
   if(!step)continue
   const outer=front+ext*step
   if(!i||i===count-1){
    const end=i?B:A
    k.face(mortar,pt(end,front),pt(end,outer),pt(end,outer,band),pt(end,front,band+.026),.81)
   }
   // At the west end the older horizontal courses continue over
   // the shoulder. The radial bond becomes visible near the crown.
   const patch=front===0&&arch.profile?.westReturn
   const angle=(A+B)*.5
   if(patch&&angle>=.75*PI){
    const h=(t,w=0)=>sill+(rise+w)*sin(t)
    k.face(older,pt(A,outer),pt(B,outer),pt(B,outer,band),pt(A,outer,band),1,fall(h(A),h(B),h(B,band),h(A,band)))
   }else{
    const tint=patch&&angle>=2*PI/3?.684:1
    k.face(ring,pt(A,outer),pt(B,outer),pt(B,outer,band),pt(A,outer,band),tint,[0,0,rings,rings],distance)
   }
   k.face(mortar,pt(A,outer,band),pt(B,outer,band),pt(B,front,band+.026),pt(A,front,band+.026),.84)
  }
  arc=next
 }
 if(arch.name){
  const facing=Math.sign((b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0]))
  for(const f of [-1,1]){
   if(f<0?arch.joinsStart:arch.joinsEnd)continue
   const z=f<0?-.11:depth+.11
   if(arch.profile?.rake){
    if(k.level<0)continue
    const p=(u,h,v=0)=>q(u+.48,h-1.25,z-f*v)
    const corners=[[-1.88,-.66],[1.88,-.66],[1.88,.66],[-1.88,.66]]
    const lip=corners.map(([u,h])=>p(u,h,.014))
    const back=corners.map(([u,h])=>p(u,h,.116))
    k.face(0xb8b2a4,...lip)
    for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face(mortar,lip[i],lip[j],back[j],back[i])
    }
    const x=f*facing*1.8
    k.title(arch.name,p(-x,-.585),p(x,-.585),p(x,.585),p(-x,.585))
   }else{
    const x=f*facing*1.97,h=sill+rise*.52+3.42
    k.title(arch.name,q(-x,h-.58,z),q(x,h-.58,z),q(x,h+.58,z),q(-x,h+.58,z))
   }
  }
 }
 if(arch.court){
  pavement(k,data,points,paint(0x6f6659,2,.23),.105)
  if(k.near&&!arch.joinsStart&&!arch.missingLeaves)for(const dir of [-1,1]){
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
    k.tread(finish,p(l,j),p(r,j),p(r,j+1),p(l,j+1))
   }
  }else if(k.near&&w>12){
   const dx=.59*n/w,dz=.47*m/len
   k.tread(mortar,p(i,j),p(i+dx,j),p(i+dx,j+1),p(i,j+1))
   k.tread(mortar,p(i+dx,j),p(i+1,j),p(i+1,j+dz),p(i+dx,j+dz))
   k.tread(tone,p(i+dx,j+dz),p(i+1,j+dz),p(i+1,j+1),p(i+dx,j+1))
  }else k.tread(tone,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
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

const planks=[0xa19987,0xa39c8e,0x979186,0xa89d8c,0x9e9788].map(color=>paint(color,8,.198))

function boardwalk(k,[a,b,c,d]){
 const under=([x,y,z])=>[x,y-1.11,z]
 k.face(iron,a,b,under(b),under(a))
 k.face(iron,c,d,under(d),under(c))
 k.face(mortar,under(a),under(d),under(c),under(b))
 if(a[2]<timberStart){
  k.tread(top,a,b,c,d)
  if(k.near&&a[2]>975){
   // The iron sill and timbers sit on opposite sides of the hinge.
   const joint=([x,h,z],v)=>[x,h+.016,z-v]
   k.tread(iron,joint(b,.087),joint(c,.087),joint(c,0),joint(b,0))
  }
  return
 }
 const len=b[2]-a[2],n=round(len/.32)
 const p=(u,v,h=0)=>[(a[0]+d[0])/2+u,a[1]+h+v*(b[1]-a[1])/len,a[2]+v]
 k.tread(top,a,b,p(-timberHalfWidth,len),p(-timberHalfWidth,0))
 k.tread(top,p(timberHalfWidth,0),p(timberHalfWidth,len),c,d)
 k.tread(k.near?0x574b3e:planks[0],p(-timberHalfWidth,0),p(-timberHalfWidth,len),p(timberHalfWidth,len),p(timberHalfWidth,0))
 if(!k.near)return
 for(let i=0;i<n;i++){
  const l=i*len/n+.007,r=(i+1)*len/n-.007
  const split=[-1.28,.88,-.34,1.365,-.733,.157,-1.038,.451][i%8]
  for(const [x,w,offset] of [[-timberHalfWidth+.01,split-.006,0],[split+.006,timberHalfWidth-.01,2]]){
   const mat=planks[(i*3+offset)%planks.length]
   k.tread(mat,p(x,l,.027),p(x,r,.027),p(w,r,.027),p(w,l,.027))
   k.face(mat,p(x,l,.027),p(w,l,.027),p(w,l-.005,.002),p(x,l-.005,.002),.585)
   k.face(mat,p(x,r,.027),p(w,r,.027),p(w,r+.005,.002),p(x,r+.005,.002),.51)
   const seam=paint(0x554942,8,.09)
   k.tread(seam,p(x,r-.018,.028),p(x,r,.028),p(w,r,.028),p(w,r-.018,.028))
   if(k.fine)for(const u of [x+.102,w-.102]){
    const m=(l+r)/2
    k.tread(iron,p(u-.015,m,.032),p(u,m+.015,.032),p(u+.015,m,.032),p(u,m-.015,.032))
   }
  }
 }
}

// Flush iron tree pits set into the stone paving in the moon court.
function grate(k,{x,y,z}){
 if(!k.near)return
 const flat=(tone,left,right,front,back,h)=>{
  const p=(u,v)=>[x+u,y+h,z+v]
  k.tread(tone,p(left,front),p(right,front),p(right,back),p(left,back))
 }
 flat(0x382f28,-.638,.638,-.638,.638,.026)
 for(const s of [-.621,.621]){
  flat(iron,s-.041,s+.041,-.66,.66,.035)
  flat(iron,-.606,.606,s-.041,s+.041,.035)
 }
 if(!k.fine)return
 for(let i=-7;i<=7;i++){
  const v=.076*i,d=Math.abs(i)<3?.245:.016
  flat(mortar,-.584,-d,v-.016,v+.016,.033)
  flat(mortar,d,.584,v-.016,v+.016,.033)
 }
}

export function paving(k,data,piece){
 const {points,kind,arch}=piece
 if(kind==='gateWalk')return k.tread(paint(0x666565,48,.129),...points)
 if(kind==='gateApron')return k.tread(paint(0x47484c,48,.09),...points)
 if(kind==='gateVerge')return k.tread(paint(0x9b978e,2,.124),...points)
 if(kind==='grate')return grate(k,piece)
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
   k.tread(coping,x,y,R,L)
  }
 }else{
  const deck=onWalk(a,c)?westWalk:Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2])?eastWest:northSouth
  k.tread(kind==='wall'||kind==='ramp'?deck:top,a,b,c,d)
 }
 if(arch)vault(k,data,piece)
}

function elbow(k,data,points,{dir,back}){
 const [a,b,c,d]=points
 const down=(p,y)=>[p[0],p[1]+y,p[2]]
 const [u,v]=back?[a,b]:[c,d],[l,r]=dir<0?[a,d]:[b,c],[L,R]=dir<0?[b,c]:[a,d]
 for(const [a,b] of [[u,v],[l,r]]){
  k.face(mortar,down(a,-15),down(b,-15),down(b,-6.5),down(a,-6.5))
  k.face(lamp,down(a,-7.7),down(b,-7.7),down(b,-7.57),down(a,-7.57))
 }
 k.face(brick,down(L,-6.5),down(R,-6.5),R,L,1,fall(-6.5,-6.5))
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

export function crestFixture(k,{x,y,z,lamp}){
 if(!k.near)return
 if(lamp){
  // The lanterns hang 58 cm north of the pole. The bend in the
  // shaft on the opposite side retains the full sweep of the iron.
  standard(k,(u,h,v)=>[x+v+.78,y+h*standardHeight/6.391,z-(u>0?u*.58/.69:u)],0,true)
  return
 }
 k.box(0x28313a,x,y+.375,z,.44,.704,.46)
 k.box(iron,x,y+.057,z,.48,.114,.48)
 k.box(iron,x,y+binHeight-.041,z,.48,.082,.48)
 if(k.fine)for(const s of [-1,1]){
  k.box(0x161b20,x+s*.222,y+.61,z,.01,.143,.29)
  k.box(0x695e4c,x+s*.225,y+.322,z,.016,.108,.12)
 }
 k.shadow([x-.27,y+.02,z-.3],[x+.27,y+.02,z-.3],[x+.44,y+.02,z+.44],[x-.44,y+.02,z+.44],.62)
}
