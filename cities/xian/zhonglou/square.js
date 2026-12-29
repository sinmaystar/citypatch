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
  const top=(u,v)=>paved(u,v)&&!below(u,v)
  const west=top(x+step/3,z+step/3)
  const east=top(a-step/3,b-step/3)
  const shade=x===-336||z===-88?P.granite:P.paving
  if(west&&east)m.quad(shade,s,p,q,r)
  else if(west)m.quad(shade,p,q,s,s)
  else if(east)m.quad(shade,s,q,r,r)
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
function railing(batch,court,{x,z,dx,dz,len,y:height}){
 const m=frame(batch,x,court.y,z,atan2(dz,dx))
 const y=u=>height(u)-court.y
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
function lamp(batch,{x,y,z,tall}){
 const m=frame(batch,x,y,z)
 const h=tall?5.51:3.26
 const r=tall?.29:.208
 const rod=(a,b,radius,tint,top=radius)=>m.rod([0,a,0],[0,b,0],radius,tint,8,top,false)
 m.box(0,-.27,0,.39,.62,.39,P.steel)
 rod(.31,h,.115,P.steel,.063)
 m.box(0,h,0,2*r,3.74*r,2*r,P.lamp)
 m.box(0,h-.13,0,2.33*r,.15,2.33*r,P.steel)
 m.box(0,h+3.66*r,0,2.43*r,.117,2.43*r,P.steel)
 if(m.level<1)return
 rod(.28,.458,.179,P.brass,.14)
 rod(h-.29,h-.117,.131,P.brass,.26)
 m.box(0,h+2.44*r,0,2.24*r,.066,2.24*r,P.steel)
 for(let i=0;i<4;i++){
  const face=turn(m,0,0,PI*i/2)
  face.box(r,h,r,.072,3.72*r,.071,P.steel)
  const stroke=.115*r
  const t=h+1.22*r,v=r+.01
  face.wall(-stroke,h,stroke,h+3.67*r,v,P.dark)
  if(m.level<2)continue
  for(const dir of [-1,1]){
   const u=dir*.51*r
   face.wall(u-r*.156,t-r*.19,u+r*.156,t+r*.19,v,P.dark)
   face.wall(u-stroke*.65,h,u+stroke*.65,h+r*2.45,v,P.dark)
  }
 }
}
function litter(batch,[x,z,y,angle]){
 const m=frame(batch,x,y,z,angle)
 m.box(0,-.18,0,1.01,1.01,.51,P.lacquer)
 m.box(0,.811,0,1.078,.36,.556,P.enamel)
 for(let i=-5;i<=5;i++)m.wall(.091*i-.005,0,.091*i+.005,.815,.27,P.dark)
 for(const dir of [-1,1]){
  const u=.27*dir
  m.wall(u-.185,.887,u+.185,1.064,.283,P.void)
  m.wall(u-.086,.482,u+.086,.704,.281,P.ivory)
  m.wall(u-.052,.518,u+.052,.647,.29,dir>0?P.vermilion:P.enamel)
 }
}
function seat(batch,[x,z,y,angle]){
 const m=frame(batch,x,y,z,angle)
 for(const dir of [-1,1]){
  const u=dir*1.32
  m.box(u,-.05,0,.38,.52,.76,P.stone)
  if(m.level>1){
   m.rod([u,.58,-.15],[u,.58,.15],.33,P.ash,10)
   for(let i=0;i<12;i++){
    const a=PI*i/6
    const x=u+.208*cos(a),y=.58+.208*sin(a)
    m.wall(x-.027,y-.026,x+.027,y+.026,.157,P.cream)
   }
  }else m.box(u,.48,0,.32,.35,.3,P.ash)
 }
 for(let i=0;i<5;i++)m.box(0,.386,i*.138-.276,2.54,.098,.126,P.wood)
}
function bed(batch,{x,z,w,d,y,h}){
 const m=frame(batch,x,y,z)
 m.box(0,-.37,0,w,h+.36,d,h===.62?P.lacquer:P.ash)
 m.box(0,h-.11,0,w+.09,.126,d+.09,h===.62?P.red:P.stone)
 m.box(0,h,0,w-.18,.091,d-.18,pine)
 if(m.level<1||w>6)return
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
  for(const light of site.lamps)lamp(batch,light)
  if(batch.level>=1){
   for(const bench of site.seats)seat(batch,bench)
   for(const bin of site.bins)litter(batch,bin)
  }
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
