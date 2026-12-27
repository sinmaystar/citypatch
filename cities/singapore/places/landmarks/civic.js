import * as T from 'three'
import {Batch,signs,mix,lerp,polar,circle,sin,cos,sqrt,max,min,abs,tau,noise,pearl,ceramic,steel,shadow,iron} from './model.js'

export function esplanade(root,small){
  const b=new Batch(),d=new Batch()
  const width=small?49.5:55.8,depth=small?33.9:36.5,base=8.2
  const shell=(t,v,k=0)=>{
    const u=v*1.57,r=cos(u)
    return [(width*r+k*cos(u))*cos(t),base+(27.3+k)*sin(u),(depth*r+k*cos(u))*sin(t)]
  }
  b.patch(0x51616a,60,17,(u,v)=>shell(u*tau,v))
  b.patch(0x3e5a62,54,1,(u,v)=>[width*cos(tau*u),mix(-1,base,v),depth*sin(tau*u)])
  b.patch(0xe7d9bf,54,1,(u,v)=>[width*1.006*cos(tau*u),base-.49+.45*v,depth*1.006*sin(tau*u)])
  const n=small?54:58,m=23
  for(let j=0;j<m;j++){
    const v=j/m,w=(j+1)/m
    for(let i=0;i<n;i++){
      const t=(i+.5*(j%2))*tau/n,q=t+tau/n,a=(t+q)*.5
      const h=.37+1.07*sin(v*2.57)+.11*cos(t)
      const tip=shell(t+.37*tau/n,w,h)
      const l=shell(t,v,.12),r=shell(q,v,.12),c=shell(a,w,.18)
      b.face((i+j)%3?0xd2ccb9:0xd8d6c8,l,r,tip)
      b.face(0xada998,tip,r,c);b.face(0x898e88,l,tip,c)
      if(j%2===0)d.rod(0xa4aeac,shell(t,v),shell(a,w),.087,.087,3)
    }
  }
  for(let i=0;i<52;i++){
    const t=i*tau/52
    const p=y=>[width*cos(t),y,depth*sin(t)]
    d.rod(0xbdb8a6,p(-.2),p(base+.15),.216)
  }
  b.put(root,small?'Esplanade • Concert Hall':'Esplanade • Theatre')
  const detail=d.put(root,'Esplanade • diagrid',false)
  return r=>detail.visible=r<395
}

export function jewel(root){
  const b=new Batch(),d=new Batch()
  // The oculus is off-centre. Cross-sections bend in toward a funnel
  // instead of converging to the crown of a conventional dome.
  const p=(a,v,extra=0)=>{
    const t=a*tau
    const b=1-(1-v)**1.31,r=1-.935*b
    const y=8.4+28.7*sin(Math.PI*(v**.69)*.85)+extra
    return [r*100*cos(t)-12*b,y,r*74.7*sin(t)+5*b]
  }
  b.patch(0x486671,90,22,p)
  b.patch(0x506875,90,1,(u,v)=>[100*cos(u*tau),mix(-3,8.42,v),74.7*sin(u*tau)])
  b.patch(0x307175,38,1,(u,v)=>[-12+6.5*cos(u*tau),mix(2,p(u,1)[1],v),5+4.86*sin(u*tau)])
  b.drum(0x324e3e,-12,.1,5,10,1.91,10,28)
  const n=72
  for(let i=0;i<n;i++){
    const a=i/n
    b.line(0xaebfbf,.165,16,t=>p(a,t,.09),3)
    for(let j=0;j<16;j++)d.rod(0xbabcb3,p(a,j/16,.06),p(a+1/n,(j+1)/16,.06),.089,.089,3)
  }
  for(let k=0;k<=16;k++)b.line(k===16?pearl:steel,k===16?.43:.11,n,t=>p(t,k/16,.078),3)
  for(let i=0;i<72;i++){
    const z=p(i/72,0)
    d.rod(steel,[z[0],-1,z[2]],z,.18)
  }
  b.put(root,'Jewel • toroidal glass canopy and oculus')
  const detail=d.put(root,'Jewel • diagrid and curtain wall',false)
  return r=>detail.visible=r<510
}
export function stadium(root){
  const b=new Batch(),d=new Batch()
  const y=(x,z)=>sqrt(max(0,240**2-x*x-z*z))-159
  const skin=(a,r,h=0)=>{
    const x=r*cos(a),z=r*sin(a)
    return [x,y(x,z)+h,z]
  }
  const inside=t=>min(89/max(.0001,abs(cos(t))),45/max(.0001,abs(sin(t))))
  const deck=(a,t)=>skin(a,mix(156.3,inside(a),t))
  b.patch(0xc7c8c4,120,11,(u,v)=>deck(tau*u,v))
  b.patch(0x354550,88,1,(u,v)=>polar(155.1,mix(-8,23.5,v),tau*u))
  b.patch(0x888b8b,90,1,(u,v)=>polar(156.25+y(156.25,0)*.035,21.3+v*2.72,tau*u))
  b.patch(0x383e3a,72,4,(u,v)=>skin(u*tau,inside(u*tau),-3.1+v*3.1))
  b.drum(0x3b4342,0,-1,0,153,1.21,153,90)
  b.block(0x627947,0,.25,0,119,.3,78)
  for(let j=0;j<13;j++){
    const y=j*1.1,r=1+j*.032
    const ring=(k,t)=>[83*r*cos(t),y+1+k,49*r*sin(t)]
    b.patch(j%4===0?0x933c2e:0xb14332,52,1,(u,v)=>ring(v,u*tau))
    b.patch(0x823425,52,1,(u,v)=>[(83*r+2.68*v)*cos(u*tau),y+2,(49*r+1.64*v)*sin(u*tau)])
  }
  for(let i=0;i<80;i++){
    const t=i*tau/80
    const left=polar(156.2,.2,t),right=polar(156.2,.2,t+tau/80)
    const upper=skin(t+tau/160,156.2,-1)
    b.rod(steel,left,upper,.66)
    b.rod(steel,right,upper,.67)
    const accent=i%4===0
    const target=inside(t)
    const meridian=v=>skin(t,mix(156.35,target,v),.22)
    if(accent)b.line(0x848c8d,.35,12,meridian)
    else d.line(0x99a1a1,.147,12,meridian,3)
    b.rod(0x656a6b,deck(t,1),deck(t+tau/80,1),.78)
  }
  for(let j=0;j<8;j++)d.line(steel,.14,100,t=>skin(t*tau,156.3-7*j,.15),3)
  for(const side of signs){
    for(let i=0;i<=6;i++){
      const z=side*(45+5.9*i)
      const p=(t,y0)=>[mix(-88,88,t),y(mix(-88,88,t),z)+y0,z]
      b.line(0xe9e8df,.73,12,t=>p(t,1.2))
      for(let j=1;j<13;j++)d.rod(shadow,p(j/13,.01),p(j/13,1.25),.29)
    }
    for(let x of [86.5,90.5])b.line(0x606d71,.63,18,t=>[x*side,y(x,185*t-92.5)+1.06,t*185-92.5])
  }
  b.put(root,'National Stadium • roof, trusses and seating bowl')
  const detail=d.put(root,'National Stadium • radial standing seams',false)
  return r=>detail.visible=r<665
}

