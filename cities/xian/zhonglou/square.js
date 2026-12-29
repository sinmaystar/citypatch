import {P,paint} from './material.js'
import {cap,frame,turn,shell} from './architecture.js'
import {below,paved,rim} from './court.js'

const {PI,sin,cos,round,atan2}=Math
const pine=paint(0x475121,.124)
const hedge=paint(0x657838,.18,0,.04)
const lampstone=paint(0xc6b292,.45,1)

function stairs(m,flight,y){
 const {width,depth,count,point,top}=flight
 const pt=(u,i,j=i)=>{
  const [x,z]=point(u,i*depth)
  return [x,top(u,j)-y,z]
 }
 for(let j=0;j<count;j++){
  const p=pt(0,j),q=pt(width,j),a=pt(0,j,j+1),b=pt(width,j,j+1)
  const c=pt(width,j+1),d=pt(0,j+1)
  m.quad(P.granite,p,q,b,a,undefined,[.95,.95,.42,.42])
  m.quad(P.paving,a,b,c,d)
  m.quad(P.dark,p,q,pt(width,j+.045,j),pt(0,j+.045,j))
  if(j%4===3)m.quad(P.brass,pt(0,j+.12,j+1).map((v,i)=>i===1?v+.007:v),
   pt(width,j+.12,j+1).map((v,i)=>i===1?v+.007:v),b,a)
 }
 for(const i of [0,width]){
  const a=pt(i,0),b=pt(i,count)
  m.quad(P.ash,a,b,[b[0],0,b[2]],[a[0],0,a[2]])
 }
}

function upper(m,court){
 const {grade,y}=court
 const point=(x,z)=>[x,grade(x,z)-y,z]
 const step=m.level>=1?4:8
 for(let x=-336;x< -104;x+=step)for(let z=-88;z< -16;z+=step){
  const a=x+step,b=z+step
  const p=point(x,z),q=point(a,z),r=point(a,b),s=point(x,b)
  function tile(u,v,c1,c2,c3){
   if(!paved(u,v)||below(u,v))return
   const shade=x===-336||z===-88?P.granite:P.paving
   m.quad(shade,c1,c2,c3,c3)
  }
  tile(x+step/3,z+step/3,p,q,s)
  tile(a-step/3,b-step/3,s,q,r)
 }
 cap(m,rim,0,P.paving)
 for(let i=0;i<rim.length;i++){
  const [x,z]=rim[i],[a,b]=rim[(i+1)%rim.length]
  if(i===2)continue
  m.quad(P.stone,[x,0,z],[a,0,b],point(a,b),point(x,z))
 }
 for(const flight of court.flights)stairs(m,flight,y)
 if(m.level<0)return
 const under=turn(m,-145,-55,-PI/4)
 for(const r of [3.2,3.41,5.22,5.56]){
  for(let j=0;j<48;j++){
   const pt=(i,d)=>[d*sin(i*PI/24),.011,d*cos(i*PI/24)]
   under.quad(r<4?P.brass:P.dark,pt(j,r),pt(j+1,r),pt(j+1,r+.104),pt(j,r+.104))
  }
 }
 for(let j=0;j<12;j++){
  const f=turn(under,0,0,PI*j/6)
  f.quad(P.stone,[0,.012,2.93],[-.54,.012,1.46],[0,.012,.15],[.54,.012,1.46])
 }
}
function railing(batch,court,{x,z,dx,dz,len}){
 const m=frame(batch,x,court.y,z,atan2(dz,dx))
 const y=u=>court.grade(x+u*dx,z+u*dz)-court.y
 const n=Math.ceil(len/2.78),w=len/n
 for(let i=0;i<n;i++){
  const a=i*w,b=(i+1)*w,p=y(a),q=y(b)
  m.beam(a,p-.046,b,q-.046,0,.26,.51,P.granite)
  m.beam(a,p+.21,b,q+.21,0,.38,.29,P.stone)
  m.box(a,p,0,.26,.94,.37,P.ash)
  if(m.level>=1)m.rod([a,p+.886,0],[b,q+.886,0],.104,P.ivory,8,.104,false)
  else m.beam(a,p+.78,b,q+.78,0,.18,.22,P.ivory)
 }
 m.box(len,y(len),0,.27,.95,.37,P.ash)
}
function seat(batch,[x,z,y,angle]){
 const m=frame(batch,x,y,z,angle)
 for(const dir of [-1,1]){
  const u=dir*1.32
  m.box(u,-.05,0,.38,.52,.76,P.stone)
  m.rod([u,.58,-.15],[u,.58,.15],.33,P.ash,14)
  m.rod([u,.58,.15],[u,.58,.19],.254,P.cream,14)
  if(m.level>1)for(let i=0;i<12;i++){
   const a=PI*i/6
   m.box(u+.192*cos(a),.556+.192*sin(a),.203,.053,.047,.053,P.stone)
  }
 }
 for(let i=0;i<5;i++)m.box(0,.386,i*.138-.276,2.54,.098,.126,P.wood)
}
function bed(batch,{x,z,w,d,y,h}){
 const m=frame(batch,x,y,z)
 m.box(0,-.37,0,w,h+.36,d,h===.62?P.lacquer:P.ash)
 m.box(0,h-.11,0,w+.09,.126,d+.09,h===.62?P.red:P.stone)
 m.box(0,h,0,w-.18,.091,d-.18,pine)
 if(m.level<1)return
 const cols=round(w/.32),rows=round(d/.42)
 for(let k=0;k<rows;k++)for(let i=0;i<cols;i++){
  const u=(i+.5)/cols-.5,v=(k+.5)/rows-.5
  const a=u*(w-.17),b=v*(d-.19)
  const t=sin((x+i)*2.729+(z+k)*29.367)
  const y=h+.216+.094*t
  const u0=.19*cos(i*2.45+k),v0=.19*sin(i*2.45+k)
  m.quad(i%3?hedge:pine,[a-u0,h+.02,b-v0],[a+u0,h+.03,b+v0],
   [a+u0-.11*v0,y+.014,b+v0+.11*u0],[a-u0-.24*v0,y,b-v0+.15*u0])
  if(w>3)continue
  const mat=[P.vermilion,P.gold,P.cream][(i*7+k)%3]
  m.quad(mat,[a-.09,y,b-.07],[a+.064,y-.018,b-.09],[a+.092,y+.078,b+.082],[a-.07,y+.055,b+.062])
 }
}
export function square(batch,site){
 const {x,z,y,h,id}=site
 if(id==='court'){
  upper(frame(batch,0,y,0),site)
  if(batch.level<0)return
  for(const rail of site.rails)railing(batch,site,rail)
  for(const planter of site.beds)bed(batch,planter)
  if(batch.level>=1)for(const bench of site.seats)seat(batch,bench)
  return
 }
 if(id==='lightwell'||id==='terrace'){
  shell(batch,site,id==='terrace'?P.dark:P.ash)
  return
 }
 const m=frame(batch,x,y,z)
 const high=id==='diamond',r=high?8.875:3
 const tilt=high?PI/4:0
 const half=high?r*Math.SQRT1_2:2.69
 for(let i=0;i<4;i++){
  const f=turn(m,0,0,tilt+i*PI/2)
  f.wall(-half,.98,half,1.8,half,P.glass)
  const p=[-half,1.79,half],q=[half,1.79,half],a=[0,h,0]
  f.quad(P.mirrored,p,q,a,a)
  f.box(0,1.7,half,half*2,.18,.12,lampstone)
  if(batch.level<0)continue
  const n=high?8:3
  for(let j=0;j<n;j++){
   const t=j/n,b=half*(1-t),v=1.8+(h-1.8)*t
   f.rod([half*(2*t-1),1.82,half],a,.046,P.steel,5,.046,false)
   f.rod([-b,v+.038,b],[b,v+.038,b],.049,j%3?P.steel:P.strip,5,.049,false)
  }
 }
}
