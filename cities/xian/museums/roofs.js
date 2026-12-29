import {turned} from '../tang/carpentry.js'
import {roofHeight,ridgeProfile} from './cover.js'
import {courses} from './tiles.js'
import {P} from './finishes.js'

const {abs,min,max,round}=Math

// Four slopes share the same hip profile. Half-spans and roof runs are
// independent, so the lower canopy can stop against an upper storey.
export function roof(batch,site){
  const {level}=batch
  const {w,d,eave:y,rise,dx,dz,scale,edge}=site
  const finish=P[site.finish]
  const small=max(w,d)<1
  const upper=w-dx<.04||d-dz<.04
  const rows=level<0||small?1:level===0?2:level===1||rise<2.01||site.building==='hall'&&!upper?3:5
  const span=level<0||small?2:level===0?4:level===1||max(w,d)<11?6:10
  for(let face=0;face<4;face++){
    const g=batch.facade(site,face)
    const lip=face===0?site.lip:face===2?site.back:0
    const cap=level===2&&lip>0
    if(cap)courses(g,site,rows,span,lip)
    const half=face%2?d:w,depth=face%2?w:d
    const side=face%2?dz:dx,pitch=face%2?dx:dz
    const point=(u,t,offset=0)=>[u*(half-side*t),
      roofHeight(site,u,t)+offset,depth-pitch*t]
    for(let i=0;i<span;i++){
      const l=i*2/span-1,r=l+2/span
      for(let j=0;j<rows;j++){
        const a=j/rows,b=(j+1)/rows
        const p=point(l,a),q=point(r,a),m=point(r,b),n=point(l,b)
        const v=3.5*pitch
        g.quad(finish,p,q,m,n,[p[0]*4.6,v*a,q[0]*4.6,v*a,m[0]*4.6,v*b,n[0]*4.6,v*b],
          [1-a*.21,1-a*.21,1-b*.21,1-b*.21])
      }
      if(level<0)continue
      const p=point(l,0,-edge),q=point(r,0,-edge)
      g.quad(P.eave,p,q,point(r,0),point(l,0),[p[0]*3.8,0,q[0]*3.8,1])
      if(lip){
        const over=(x,h)=>[x[0],x[1]+h,x[2]+lip-.01]
        const a=point(l,0),b=point(r,0)
        g.quad(P.rolled,over(a,-.071),over(b,-.071),over(b,0),over(a,0))
        g.quad(P.rolled,over(a,0),over(b,0),b,a)
      }
      const back=min(1,6/pitch)
      g.quad(P.soffit,p,q,point(r,back,-edge),point(l,back,-edge),
        [p[0],0,q[0],pitch*back],[1,1,.4,.4])
      if(small||level<1)continue
      if(!cap)g.quad(P.rolled,point(l,0),point(r,0),point(r,0,.09),point(l,0,.09),
        [p[0]*4.6,.23,q[0]*4.6,.73])
      if(level===2)g.quad(P.linear,p,q,point(r,0,-edge+.038),point(l,0,-edge+.038))
    }
    if(level>=0&&!small)for(let j=0;j<rows;j++){
      const radius=max(.075,edge*.54)
      const start=max(j/rows,radius/min(side,pitch))
      g.rod(point(1,start,.06),point(1,(j+1)/rows,.06),radius,P.rolled,6,radius,false)
    }
  }
  if(!upper)return
  const g=batch.facade(site)
  const length=max(w-dx,d-dz)
  if(length<.08){
    if(level>=0)turned(g,0,y+rise,0,[[0,scale*.5],[.37*scale,.34*scale],[.98*scale,.42*scale],
      [1.44*scale,.14*scale],[1.76*scale,0]],P.rolled)
    return
  }
  for(const i of w-dx>d-dz?[0,2]:[1,3]){
    const face=batch.facade(site,i)
    face.wall(-length,y+rise-.13,length,y+rise+scale*.45,.2*scale,P.rolled,
      [-length*1.6,0,length*1.6,1])
    if(i<2)face.floor(-length,-.2*scale,length,.2*scale,y+rise+scale*.45,P.rolled)
    if(level>=0)ridgeEnd(face,length,y+rise,scale)
  }
}

function ridgeEnd(g,x,y,s){
  const point=(i,side,front)=>{
    const [a,b,w]=ridgeProfile[i]
    return [x+s*(a+w*side),y+b*s,s*front*.245]
  }
  for(let i=1;i<ridgeProfile.length;i++){
    for(const sign of [-1,1]){
      const a=point(i-1,1,sign),b=point(i-1,-1,sign)
      const l=point(i,1,sign),r=point(i,-1,sign)
      g.quad(P.rolled,a,b,r,l)
      g.quad(P.rolled,point(i-1,sign,-1),point(i-1,sign,1),point(i,sign,1),point(i,sign,-1))
      if(g.level===2){
        const inset=p=>[p[0]-.049*s,p[1]-.041*s,p[2]+sign*s*.012]
        g.quad(P.ash,a,l,inset(l),inset(a))
      }
    }
  }
  if(g.level===2)for(const k of [-1,1]){
    g.rod([x,y+.67*s,k*.239*s],[x,y+.67*s,k*.275*s],.166*s,P.joint,10)
  }
}

export function brackets(g,x,y,z,s=1){
  const block=(u,v,w,h,d,paint=P.stone)=>{
    g.box(x+u*s,y+v*s,z+.16*d*s,w*s,h*s,d*s,paint)
  }
  block(0,0,.78,.36,.82)
  block(0,.32,1.59,.21,.75,P.alabaster)
  if(g.level<2)return
  for(const q of [-1,1]){
    block(.62*q,.53,.31,.25,.91)
    block(.62*q,.78,1.02,.21,1.17,P.alabaster)
    block(q*.91,1,.28,.25,1.28)
    g.beam(x+q*s*.14,y+.12*s,x+q*s*1.36,y+1.03*s,z-.12*s,.19*s,.32*s,P.plinth)
  }
  block(0,.47,.34,.55,1.93)
  block(0,1.01,2.81,.22,1.46,P.alabaster)
}

export function ribbon(g,w,z,y,bays=round(w/2.2),height=1.97){
  g.wall(-w/2,y,w/2,y+height,z,P.windows,[0,0,bays,1])
  g.box(0,y-.24,z,w+.12,.24,.95,P.plinth)
  g.box(0,y+height-.02,z,w+.43,.29,1.34,P.stone)
  if(g.level<1)return
  for(let i=0;i<=bays;i++){
    const x=w*(i/bays-.5)
    g.box(x,y,z+.02,.14,height+.03,.21,P.bronze)
    if(i<bays&&g.level===2){
      const u=x+.5*w/bays
      g.box(u,y,z+.03,.056,height+.03,.11,P.copper)
    }
  }
  if(g.level===2)g.wall(-w/2,y+height-.16,w/2,y+height-.11,z+.1,P.linear)
}

export function spire(g,y,size,length){
  const profile=[[0,.9],[.41,.9],[.5,.53],[1,.57],[1.28,.39],[1.54,.39],[1.6,.19],
    [2.21,.28],[2.34,.15],[2.87,.16],[3.54,.035]]
  turned(g,0,y,0,profile.map(([v,r])=>[v*length,r*size]),P.bronze,12)
}

export function coffer(g,w,d,h){
  g.floor(-w*.5,d*.5,w*.5,-d*.5,h,P.ceiling,[-w/5,-d/5,w/5,d/5])
  if(g.level<2)return
  const cols=max(2,round(w/5.6)),rows=max(2,round(d/5.6))
  for(let i=0;i<cols;i++){
    const x=w*((i+.5)/cols-.5)
    g.box(x,h-.21,0,.095,.11,d,P.bronze)
    for(let j=0;j<rows;j++){
      const z=d*((j+.5)/rows-.5)
      g.box(x,h-.32,z,.23,.18,.72,P.ash)
      g.floor(x-.093,z+.298,x+.093,z-.298,h-.328,P.light)
    }
  }
}

export function facadeBands(g,w,z,low,high){
  g.box(0,low-.07,z,w,.24,.32,P.plinth)
  g.box(0,high-.24,z,w,.25,.46,P.stone)
  if(g.level<1)return
  const bays=max(3,round(w/4.25))
  for(let i=0;i<=bays;i++){
    const u=w*(i/bays-.5)
    g.box(u,low,z,.25,high-low,.36,P.stone)
    if(i<bays&&g.level===2){
      const a=u+w/bays*.5
      if(abs(a)>.14)g.wall(a-.29,high-.35,a+.29,high-.29,z+.17,P.linear)
    }
  }
}
