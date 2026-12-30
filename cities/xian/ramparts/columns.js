import {paint} from './materials.js'

const {PI,sin,cos,hypot,min}=Math
const light=paint(0xe2d7c1,2,.216),foot=paint(0xb3a990,5,.164)
const bronze=paint(0x6c5940,10,.088),dark=paint(0x403b33,10,.146)
const gilt=paint(0xb8975d,10,1.63),ridge=paint(0x8b7445,10,.904)
const lamp=paint(0x80755f,0,-1.47)
const bird=paint(0x92723d,10,2.08),plume=paint(0xb79158,10,2.32)

// Two groups of three Zhuque lantern columns. The ground contacts
// and heights are perspective estimates from the daylight aerial.
export function standards(data,place,grade){
 for(const [x,z] of [[-107,1021.38],[-97.86,1021.54],[-89.06,1021.7],
  [-37.77,1022.61],[-28.7,1022.77],[-20.34,1022.92]]){
  const y=grade(x,z)+.066
  const base=(r,h)=>data.obstacle([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],y,h)
  base(1.29,.218)
  base(.951,.427)
  base(.613,12.24)
  data.obstacle([x-1.511,z-.674,x+1.511,z-.674,x+1.511,z+.624,x-1.511,z+.624],y,11.97,10.47)
  place([x,y,z],{kind:'column',x,y,z})
 }
}

// Sweep raised bronze ribbons around a separate warm diffuser. Each
// closed loop exposes the lamp behind it at oblique angles too.
function tracery(k,p){
 const width=PI*.283,height=1.59
 const at=(x,y,r)=>p(r*sin(x/.566),.687+y,r*cos(x/.566))
 function strip(x,y,steps,curve,lift=0,tone=bronze){
  let prev
  for(let i=0;i<=steps;i++){
   const t=i/steps,[a,b,w]=curve(t),[u,v]=curve(t+.001)
   const f=w/hypot(u-a,v-b),du=f*(v-b),dv=f*(a-u)
   const point=(s,r)=>at(x+a+s*du,y+b+s*dv,r+lift)
   const row=[point(-1,.592),point(1,.592),point(1,.548),point(-1,.548)]
   if(prev){
    k.face(tone,prev[0],prev[1],row[1],row[0])
    if(k.fine&&lift<.02)for(const j of [0,1])k.face(j?ridge:dark,prev[j],prev[3-j],row[3-j],row[j])
   }
   prev=row
  }
 }
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
  const x=i*width,y=j*height
  strip(x,y,k.fine?14:7,t=>[width*(.5+.26*sin(t*2*PI)),t*height,.053+.029*sin(PI*t)**2])
  for(const s of [-1,1]){
   const u=x+width*(.5-s*.204),v=y+height*(.5-s*.24)
   strip(u,v,k.fine?18:10,t=>{
    const theta=2*PI*t,r=.344-.271*t
    return [s*r*cos(theta),s*r*sin(theta)*1.14,.059-.024*t]
   },.008)
   if(k.fine)for(const edge of [-1,1]){
    strip(u,v,6,t=>[s*(.281*t-.109),s*edge*(.173*t+.043),.054*sin(t*PI)+.002],.023,ridge)
    // Narrow vanes following the scrolls link the four vertical panels.
    const d=x+width*(s<0?.935:.065)
    strip(d,y,9,t=>[edge*.086*sin(PI*t),height*(j%2?.5:0)+.794*t,.029],.028,dark)
    strip(d,y,9,t=>[edge*.103*sin(PI*t),height*(j%2?0:.5)+.794*t,.031],.022,ridge)
   }
  }
 }
}

function vermilion(k,p){
 const rod=(tone,a,b,r,u)=>k.rod(tone,p(...a),p(...b),r,u,k.fine?9:5)
 // Body, lifted throat, head, beak and a backward curling crest.
 rod(bird,[0,10.592,-.249],[0,11.151,.12],.168,.351)
 rod(bird,[0,11.151,.12],[0,11.504,.218],.351,.129)
 rod(plume,[0,11.46,.205],[0,11.857,.354],.137,.106)
 rod(bird,[0,11.766,.339],[0,11.999,.391],.147,.136)
 rod(plume,[0,11.999,.391],[0,12.082,.387],.14,.04)
 rod(gilt,[0,11.901,.403],[0,11.876,.727],.126,.021)
 rod(plume,[0,11.963,.318],[0,12.062,.063],.096,.053)
 rod(gilt,[0,12.052,.068],[0,12.24,-.03],.056,.011)
 for(const s of [-1,1]){
  const q=(x,y,z)=>p(s*x,y,z)
  const wing=(t,v)=>{
   const h=10.839+.624*t+.54*v+.101*sin(PI*t)
   return q(.129+1.294*t,h,-.416*t+.178*sin(t*PI)+v*.054)
  }
  const n=k.near?9:3
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n
   k.face(bird,wing(a,.25),wing(b,.32),wing(b,.98),wing(a,1))
   k.rod(plume,wing(a,1),wing(b,1),.085-.051*a,.085-.051*b,5)
   k.rod(ridge,wing(a,.37),wing(b,.37),.083,.063,5)
   if(!k.near)continue
   k.rod(i%2?gilt:plume,wing(a,.91),wing(min(1,b+.13),.097),.104,.013,5)
  }
  if(!k.near)continue
  k.rod(dark,q(.118,11.925,.44),q(.155,11.925,.44),.036,.013,6)
  k.rod(plume,q(.142,10.434,.137),q(.171,10.889,-.01),.061,.053,6)
  for(const j of [0,1,2]){
   const tail=t=>q(.061+.151*j*t,11.054-.59*sin(t*PI*.794)+.139*j*t,-.102-1.366*t+.054*j)
   for(let i=0;i<7;i++)k.rod(j===1?gilt:bird,tail(i/7),tail((i+1)/7),.119-i*.012,.107-i*.012,5)
  }
 }
}

export function column(k,{x,y,z}){
 const p=(u,h,v)=>[x+u,y+h,z+v]
 const ring=(m,h,v,r,s=r)=>k.rod(m,p(0,h,0),p(0,v,0),r,s,k.fine?22:k.near?14:8)
 k.box(foot,...p(0,.113,0),2.58,.225,2.58)
 k.box(light,...p(0,.329,0),1.935,.211,1.935)
 ring(bronze,.43,.53,.803,.776)
 ring(ridge,.53,.624,.766,.593)
 ring(dark,.624,.689,.593)
 ring(k.level<0?ridge:lamp,.681,10.247,.545)
 ring(bronze,10.214,10.383,.615,.763)
 ring(ridge,10.383,10.446,.764,.768)
 ring(bronze,10.446,10.574,.753,.359)
 ring(gilt,10.574,10.62,.359,.003)
 if(k.level<0){
  ring(bird,10.61,12.213,.426,.137)
  for(const s of [-1,1])k.rod(bird,p(0,11.092,0),p(s*1.42,11.821,-.29),.263,.087,4)
  return
 }
 tracery(k,p)
 vermilion(k,p)
 for(let i=0;i<=6;i++){
  const h=.687+i*1.59
  ring(bronze,h-.037,h+.037,.612)
  if(k.near)ring(ridge,h-.011,h+.011,.623)
 }
 for(const s of [-1,1]){
  k.shadow(p(-1.31,.017,s*1.267),p(1.31,.017,s*1.267),p(1.856,.017,s*1.967),p(-1.856,.017,s*1.967),.58)
  k.shadow(p(s*1.267,.017,-1.31),p(s*1.267,.017,1.31),p(s*1.967,.017,1.856),p(s*1.967,.017,-1.856),.58)
  for(const t of [-1,1]){
   const at=h=>p(1.104*s,h,1.104*t)
   k.rod(dark,at(.219),at(.294),.094,.083,7)
   k.rod(lamp,at(.295),at(.303),.079,.009,7)
  }
  for(let i=0;i<8;i++)k.glow(p(.541*s,1.176+1.235*i,.37),1.95,.056,.021,.005)
 }
 k.glow(p(0,11.364,.54),1.513,.218,.119,.046)
 k.glow(p(0,.042,0),-5.49,.465,.202,.047)
}
