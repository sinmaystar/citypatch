import {ShapeUtils,Vector2} from 'three'
import {letters,P} from './material.js'

const {PI,hypot,abs,sin,cos,atan2,round,max}=Math
const sides=[-1,1]

function edge(g,s,p,i){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
  const w=hypot(u-x,v-z)
  return g.batch.facade({x:(x+u)/2,z:(z+v)/2,angle:atan2(v-z,u-x),y:s.y,w,d:0})
}

function spans(g,s){
  const points=s.ring.map(([x,z])=>new Vector2(x-s.x,z-s.z))
  const p=(i,h)=>[points[i].x,h,points[i].y]
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[])){
    g.quad(P.cement,p(c,s.high),p(b,s.high),p(a,s.high),p(c,s.high))
    if(s.wing!=='D')g.quad(P.ivory,p(a,s.low),p(b,s.low),p(c,s.low),p(a,s.low))
  }
}

function balustrade(g,w,y,z){
  const n=round(w/1.87)
  for(let j=0;j<=n;j++)g.box(w*(j/n-.5),y,z,.056,.925,.059,P.frame)
  for(let j=0;j<5;j++)g.box(0,y+.142+.189*j,z,w,.049,.062,P.iron)
}

function link(g,s,edge){
  const {w}=g.frame,r=w/2
  const {low,high}=s
  const blue=s.wing.length===2
  const trim=blue?P.siding:P.chalkBrick
  g.wall(-r,low,r,high,0,trim)
  if(w<3.35)return
  const n=round(w/1.29)
  for(let i=0;i<3;i++){
    const y=low+.503+i*3.998
    g.wall(.19-r,y,r-.19,y+3.217,.044,P.walkwayGlass,[0,0,n,1])
    if(g.level<0)continue
    g.box(0,y-.194,.082,w,.208,.173,trim)
    if(g.level>0)balustrade(g,w-.36,y,.175)
    if(blue)for(const sign of [-1,1])g.box(sign*(r-.492),y-.039,.091,.947,3.576,.226,trim)
  }
  if(g.level<=0)return
  balustrade(g,w,high,-.149)
  g.box(0,low-.092,-.333,w,.103,.316,P.ivory)
  if(w<5||s.wing==='DE'&&edge===3)return
  g.box(0,low-.427,-.762,w,.238,.365,P.iron)
  for(let j=0;j<n;j++)g.box((j+.5-n/2)*w/n,low-.453,-.762,.063,.485,.4,P.steel)
}

function glazing(g,r,y,rows){
  const w=2*r,n=max(1,round(w/3.99))
  for(let j=0;j<rows;j++){
    const base=y+j*4.064
    g.wall(.423-r,base,r-.423,base+2.486,.033,P.curtain,[0,0,n*3,2])
    if(g.level<0)continue
    g.box(0,base-.13,.113,w-.66,.134,.23,P.chalk)
    if(g.level<1)continue
    for(let i=1;i<n;i++){
      const u=w*(i/n-.5)
      g.wall(u-.326,base,u+.326,base+2.49,.082,P.chalkBrick)
    }
  }
}

// The west and east return walls of the courtyard wings have a tall
// inscription tower and a flat upper screen with circular openings.
function oculus(g,x,w){
  const a=w/2,h=22.374
  const count=g.level>0?24:12
  const p=(i,outer,y)=>{
    const t=i*2*PI/count,c=cos(t),s=sin(t)
    const r=outer?a/max(abs(c),abs(s)):a*.734
    return [x+c*r,y,a+s*r]
  }
  for(let i=0;i<count;i++){
    const j=i+1
    g.quad(P.cream,p(i,false,h),p(i,true,h),p(j,true,h),p(j,false,h))
    g.quad(P.cream,p(j,false,h+.41),p(j,true,h+.41),p(i,true,h+.41),p(i,false,h+.41))
    g.quad(P.cement,p(i,false,h),p(j,false,h),p(j,false,h+.41),p(i,false,h+.41))
  }
  g.wall(x-a,h,x+a,h+.41,w,P.chalkBrick)
}

function tower(g,s){
  const w=g.frame.w,r=w/2
  const sign=s.wing==='I'?-1:1
  const count=round((w-6.24)/5.74)
  const pitch=(w-6.24)/count
  const x=s.post
  g.box(x,-1.19,1.477,6.24,23.978,3.12,P.chalkBrick)
  if(g.level>=0){
    const keys=['teach','xue','lou','hall'+s.wing]
    for(let i=0;i<keys.length;i++)letters(g,keys[i],x+.667,16.55-i*2.023,3.189,1.66,1.685,P.ink)
    letters(g,'teaching',x-.799,12.504,3.181,.783,5.667,P.ink,true)
    g.box(x,1.01,3.069,1.187,1.688,.079,P.ink)
    g.box(x,1.077,3.119,1.106,1.228,.041,P.paper)
    letters(g,'notice',x,2.361,3.153,.951,.194,P.cream)
  }
  for(const sign of sides){
    const u=sign*r
    g.quad(P.chalkBrick,[u,22.374,0],[u,22.374,pitch],[u,22.784,pitch],[u,22.784,0])
  }
  for(let i=0;i<count;i++){
    const u=sign*(r-6.24-(i+.5)*pitch)
    oculus(g,u,pitch)
    const depth=i%3===1?3.39:1.839
    g.box(u-pitch*.5,4.81,depth/2,.237,17.589,depth,P.chalkBrick)
    if(g.level<0)continue
    for(let j=0;j<4;j++){
      const y=5.018+j*4.064
      g.box(u,y,.814,pitch,.186,1.63,P.chalkBrick)
      if(g.level===0)continue
      g.box(u,y,1.041,.153,2.994,2.126,P.chalkBrick)
      if((i+j)%3===0){
        g.box(u-.83,y+.212,.987,1.14,.826,.64,P.porcelain)
        g.rod([u-.971,y+.616,1.314],[u-.971,y+.616,1.372],.325,P.steel,10)
      }
    }
  }
}

function studio(g,s,i){
  const {w}=g.frame,r=w/2
  g.wall(-r,s.low,r,s.high,0,P.chalkBrick)
  if(w>=13.25)glazing(g,r,s.low+.73,4)
  if(g.level>=0){
    g.box(0,s.high-.203,.073,w,.204,.149,P.chalkBrick)
    if(w>17.43){
      g.box(0,s.low-.026,.109,w,.174,.226,P.chalk)
      g.box(0,s.high,-.248,w,.496,.377,P.chalkBrick)
    }
  }
  if(s.tower===i)tower(g,s)
}

export function faculty(g,s){
  spans(g,s)
  for(let i=0;i<s.ring.length;i++){
    const h=edge(g,s,s.ring,i)
    if(s.overhead)link(h,s,i)
    else studio(h,s,i)
  }
  if(!s.foot)return
  for(let i=0;i<s.foot.length;i++){
    const h=edge(g,s,s.foot,i)
    const {w}=h.frame,r=w/2
    h.wall(-r,-1.86,r,3.567,0,P.earth)
    h.wall(-r,3.567,r,s.low,0,P.chalkBrick)
    if(w>15.46&&!(s.wing==='B'&&i<5))glazing(h,r,.834,1)
    if(h.level>=0&&w>3.71)h.box(0,3.448,.057,w,.114,.164,P.chalkBrick)
  }
}
