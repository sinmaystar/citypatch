import {P,paint} from './material.js'
import {turn,tablet} from './architecture.js'

const {PI,hypot,ceil,atan2}=Math
const ivory=paint(0xe9dfce,1.24,1,.133,3)
const tile=paint(0xafa99f,1.18,4,.183,3)
const shadow=paint(0x564d42,.512,1,.09,3)
const jade=paint(0x1c4641,.691,0,.563,3)
const bronze=paint(0xc09c66,1.19,0,.771,3)
const tread=paint(0xd1c5ae,1.236,1,.153,3)
const line=paint(0xffdf94,3.22,0,.17,2)
const charcoal=paint(0x333133,.46,1,.15,3)

function wayfinding(m,text,x,y,z,w,h){
  m.box(x,y,z,w,h,.119,jade)
  m.wall(x-w/2,y,x+w/2,y+.037,z+.065,P.brass)
  tablet(m,text,x,y+.1,z+.069,w-.28,h-.188,0xffefcb,2.37)
}

function entrance(m,x,z,y,w,label){
  const a=w*.5
  for(const j of [-1,1]){
    m.box(x+j*(a-.067),y,z,.143,3.174,.368,charcoal)
    m.box(x+j*(a-.063),y,z+.185,.039,3.174,.043,bronze)
    m.box(x+j*a,y+.067,z,.179,.466,.391,shadow)
  }
  m.box(x,y+2.963,z,w+.148,.261,.426,bronze)
  m.box(x,y+2.938,z+.078,w-.283,.029,.098,P.white)
  wayfinding(m,label,x,y+2.54,z+.221,w+.39,.612)
}

function stairs(m,{base,step,start,end,v,w,treads}){
  const x=i=>start+i*(end-start)/treads
  const h=i=>base+step*i/treads
  const dark=paint(0x614c3e,.55,1,.17,3)
  const uv=(u,y,d)=>[u,y,-d]
  const sign=Math.sign(end-start)
  for(let i=1;i<=treads;i++){
    const a=x(i-1),b=x(i),y=h(i)
    m.floor(a,-w,b,-v,y,tread)
    m.quad(tile,uv(a,h(i-1),v),uv(a,h(i-1),w),uv(a,y,w),uv(a,y,v))
    m.floor(a,-w,a+.072*sign,-v,y+.005,charcoal)
    if(m.level>0){
      m.floor(a+.023*sign,-w,a+.063*sign,-v,y+.009,bronze)
      for(const d of [v+.14,w-.14]){
        m.wall(a,h(i-1)-.006,b,y+.134,-d,dark)
      }
    }
  }
  m.quad(ivory,uv(start,base-.248,v),uv(end,base+step-.248,v),
    uv(end,base+step-.248,w),uv(start,base-.248,w))
  for(const d of [v+.217,w-.217]){
    const endPoint=(t,a,dz=0)=>uv(start+(end-start)*t,base+step*t+a,d+dz)
    m.rod(endPoint(0,1.018),endPoint(1,1.018),.053,bronze,7)
    m.rod(endPoint(0,.355),endPoint(1,.355),.026,line,4)
    if(m.level>0)for(let i=0;i<6;i++){
      const t=(i+.5)/6
      m.rod(endPoint(t,.976),endPoint(t,.976,d===v+.217?-.23:.23),.033,P.steel,5)
      m.rod(endPoint(t,.976),endPoint(t,1.02),.035,bronze,5)
    }
  }
}

function barrier(m,g,{a,b,d,e,base}){
  const w=hypot(b-a,e-d),angle=atan2(d-e,b-a)
  const s=turn(m,a,-d,angle),pane=g&&turn(g,a,-d,angle)
  const n=ceil(w/1.734)
  s.box(w/2,base,0,w,.128,.167,P.steel)
  s.box(w/2,base+1.101,0,w,.069,.117,P.aluminum)
  for(let i=0;i<=n;i++){
    s.box(i*w/n,base+.067,0,.065,1.068,.062,P.steel)
    if(i===n)break
    if(pane)pane.wall(i*w/n+.049,base+.119,(i+1)*w/n-.049,base+1.085,0,P.fixture)
    for(const h of [.429,.813])s.wall(i*w/n,base+h,(i+1)*w/n,base+h+.028,0,P.aluminum)
  }
  if(w>4)s.box(w/2,base+.103,.082,w-.16,.027,.028,line)
}

function ceilingFixture(m,u,d,y,w){
  m.box(u,y-.284,-d,w,.052,.413,shadow)
  m.box(u,y-.33,-d,w-.094,.049,.336,P.white)
}

export function stairHall(m,g,site){
  const {floors,runs,rails,outer,front,back,first,last,divider,door,low,high,gallery}=site.lookout
  const h=site.h
  const wall=(a,b,d,e,base,top,p)=>m.box(.5*(a+b),base,-.5*(d+e),b-a,top-base,e-d,p)
  wall(20,outer,front,back,h+3.73,h+4.04,P.granite)
  const limit=h+3.73
  wall(outer-.16,outer,front,back,gallery,limit,ivory)
  wall(20,outer,back-.16,back,gallery,limit,ivory)
  wall(20,20.16,front,low,gallery,limit,ivory)
  wall(20,20.16,high,back,gallery,limit,ivory)
  wall(20,20.16,low,high,gallery+3.19,limit,ivory)
  wall(20,outer,front,front+.16,gallery,h,ivory)
  wall(20,20.54,front,front+.16,h,limit,ivory)
  wall(22.95,outer,front,front+.16,h,limit,ivory)
  wall(20.54,22.95,front,front+.16,h+3.08,limit,ivory)
  wall(first,last,divider-.097,divider+.097,gallery,h+1.04,jade)
  wall(first,last,divider-.111,divider+.111,h+1.031,h+1.086,P.brass)
  for(const a of floors){
    const roof=a.top>h
    wall(a.a,a.b,a.v,a.w,a.base,a.top,roof?P.paving:tile)
    if(!roof)ceilingFixture(m,(a.a+a.b)/2,(front+back)/2,a.top,1.664)
  }
  for(const run of runs)stairs(m,run)
  for(const rail of rails)barrier(m,g,rail)
  entrance(turn(m,20,-door,PI/2),0,.051,gallery,high-low,'upstairs')
  entrance(m,21.745,-front+.06,h,2.41,'downstairs')
  const left=turn(m,20.16,-divider,-PI/2)
  const right=turn(m,outer-.16,-divider,PI/2)
  const levels=['sales2','sales3','sales4','lookout']
  for(let j=0;j<4;j++){
    const y=gallery+(h-gallery)*j/3
    const depth=-1.91
    wayfinding(left,levels[j],depth,y+1.51,.08,3.13,.761)
    left.box(depth,y+.168,.042,3.352,.103,.087,bronze)
    if(j===3)continue
    const mid=y+runs[j*2].step
    wayfinding(right,'lookout',0,mid+1.54,.076,4.93,.784)
    for(const side of [-1,1]){
      right.box(side*2.68,mid+.188,.014,.67,3.47,.121,bronze)
      right.box(side*2.68,mid+.217,.083,.32,3.42,.047,line)
    }
  }
  for(const u of [21.74,26.51,31.74])ceilingFixture(m,u,divider,limit+.198,1.86)
  wayfinding(m,'lookout',28.31,h+1.771,-front+.093,6.4,.98)
  for(const j of [-1,1]){
    m.box(28.3+j*4.21,h+.041,-front+.071,.81,3.68,.173,jade)
    m.box(28.3+j*4.21,h+.071,-front+.17,.17,3.591,.069,line)
  }
}
