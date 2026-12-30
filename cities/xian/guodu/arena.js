import {P,letters} from './material.js'
import {vaultHeight} from './sports.js'

const signs=[-1,1]

function hardwood(g,s){
  const end=s.d/2,edge=s.w/2
  const strip=(a,b,c,d,y=0)=>g.floor(a,b,c,d,y,P.maple,[a,d,c,d,c,b,a,b])
  strip(-edge,-end,-4.5,end)
  strip(4.5,-end,edge,end)
  strip(-4.5,-end,4.5,-8.5)
  strip(-4.5,8.5,4.5,end)
  // The active court lays its own removable 9 × 17 m mat.
  strip(-4.5,-8.5,4.5,8.5,-.028)
}

function windows(g,s,front){
  const a=-s.d/2+.48
  for(const side of signs){
    const x1=side*(front?1.59:0),x2=side*s.w/2
    g.wall(x1,-.02,x2,6.38,a-.14,P.sand)
    g.wall(x1,.03,x2,2.43,a-.08,P.padding)
    g.wall(x1,.059,side*14.48,4.02,a-.025,front?P.entryGlass:P.daylight,[0,0,12,3])
    g.box(side*21.66,2.21,a-.078,14.41,.128,.16,P.cream)
  }
  if(front)g.wall(-1.59,2.708,1.59,6.38,a-.14,P.cream)
  g.box(0,4.02,a-.07,29.08,.204,.22,P.frame)
  for(let i=-8;i<=8;i++){
    if(front&&!i)continue
    g.box(1.604*i,.01,a,.092,4.08,.106,P.frame)
  }
  if(front){
    g.box(0,2.746,a,1.59,.497,.126,P.jade)
    letters(g,'northExit',0,2.803,a+.076,1.27,.355,P.light)
  }
  g.box(0,4.602,a,18.84,1.42,.177,front?P.indigo:P.vermilion)
  letters(g,front?'badmintonHall':'schoolSport',0,4.81,a+.113,front?4.52:11.96,1.012,P.white)
  if(g.level<2)return
  for(const side of signs){
    const d=side*1.72
    g.box(d,0,a,.096,2.698,.116,P.silver)
    g.box(d+side*.14,1.032,a+.076,.05,.683,.061,P.silver)
  }
  for(const h of [1.027,2.677,3.21]){
    for(const side of signs)g.box(side*(front?8.01:7.216),h,a,front?12.84:14.432,.068,.104,P.frame)
  }
}

function truss(g,s,z){
  const {r,h}=s.arch
  const height=x=>vaultHeight(r,h,x)-1.22
  for(let i=-6;i<6;i++){
    const x=4.94*i,b=4.94*(i+1)
    const y=height(x),t=height(b)
    g.beam(x,y-1.863,b,t-1.863,z,.253,.46,P.ivory)
    if(g.level<2)continue
    g.beam(x,y,b,t,z,.312,.442,P.cream)
    g.beam(x,y-1.73,(x+b)/2,(y+t)/2,z,.153,.179,P.silver)
    g.beam((x+b)/2,(y+t)/2,b,t-1.73,z,.153,.179,P.silver)
  }
  for(const side of signs){
    g.box(side*29.09,8.62,z,.591,height(29.09)-8.42,.733,P.facing)
    if(g.level<1)continue
    for(const u of [8.21,23.44]){
      const x=side*u
      const drop=height(x)-17.06
      g.box(x,15.267,z,.076,drop,.082,P.frame)
      g.box(x,15.236,z,2.07,.142,.68,P.silver)
      g.box(x,15.182,z,1.946,.059,.591,P.light)
    }
  }
}

export function arena(g,s){
  hardwood(g,s)
  windows(g,s,false)
  windows(g.batch.facade(s,2),s,true)
  if(g.level<1)return
  for(let j=-5;j<=5;j++)truss(g,s,j*7)
  for(const sign of signs){
    if(g.level===2){
      for(let i=1;i<=5;i+=2){
        const x=sign*4.94*i
        const y=vaultHeight(s.arch.r,s.arch.h,x)-1.36
        g.box(x,y,0,.178,.12,s.d-.14,P.silver)
      }
    }
    const wall=g.batch.facade(s,2+sign)
    for(const h of [3.98,7.28,8.28])wall.box(0,h,-29.11,78.94,.201,.168,P.oak)
    wall.wall(-39.41,4.18,39.41,7.26,-29.172,P.entryGlass,[0,0,53,2])
    for(let i=-5;i<=5;i++)wall.box(i*7,3.96,-29.054,.49,4.74,.23,P.ivory)
  }
}
