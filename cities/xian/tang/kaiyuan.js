import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {figure} from './bronze.js'
import {ashlar,swags,standard} from './pedestal.js'
import {spill} from './carpentry.js'

const {sin,cos,PI,abs}=Math
const tau=2*PI
const sides=[-1,1]
const limestone=paint(0xc3b4a0,.34,9,.1)
const sandstone=paint(0xb9a591,.46,9,.147)
const oldStone=paint(0x99816d,.21,9,.106)
const glow=paint(0xe3bda3,1.274,9,.12,20)
const hollow=paint(0x8e5a43,.72,9,.07,20)
const rust=paint(0xb67551,.77,9,.097,20)
const rose=paint(0xb8303c,4.62,13,.23)

// An undulating stone moulding with undercuts, not a printed ornament.
// The spirals turn into a spear-point leaf on each outer scallop.
function scroll(g,x,y,z,r,angle,s,dark,light){
  const dx=cos(angle),dy=sin(angle)
  const n=g.level===2?14:8
  function at(t,q){
    const a=7.72*t-.24
    const radius=.74*(1-t)+.099
    const u=(radius+.231*q)*cos(a)
    const v=s*((radius+.231*q)*sin(a)+.231*t)
    return [x+r*(dx*u-dy*v),y+r*(dx*v+dy*u),z+r*(q===0?.27:.058)]
  }
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    g.quad(dark,at(a,-1),at(b,-1),at(b,0),at(a,0))
    g.quad(light,at(a,0),at(b,0),at(b,1),at(a,1))
  }
}

function disc(batch,site){
  const g=batch.facade(site,2)
  const y=10.944
  const n=batch.level<1?32:batch.level===1?64:128
  const at=(i,r,z,q=0)=>{
    const a=tau*i/n
    const radius=r+q*(.5+.5*cos(a*8))**.72
    return [radius*sin(a),y+radius*cos(a),z]
  }
  const profile=[
    [0,-1.91,0,sandstone],[3.603,-1.91,.14,oldStone],
    [3.692,-1.846,.147,limestone],[3.729,-1.438,.214,rust],
    [3.649,-1.287,.207,glow],[2.978,-1.163,0,glow],
    [2.884,-1.141,0,rust],[2.797,-1.344,0,hollow],
    [2.694,-1.416,0,glow],[.21,-1.583,0,rust],[0,-1.583,0,rust]
  ]
  for(let i=0;i<n;i++){
    const pt=(k,j)=>at(k,...profile[j])
    for(let j=1;j<profile.length;j++){
      const shade=j===8?.61:j===5?1:.79
      const tone=.73+.22*cos(tau*i/n)
      g.quad(profile[j-1][3],pt(i,j-1),pt(i+1,j-1),pt(i+1,j),pt(i,j),
        [i/n,j*.1,(i+1)/n,j*.1+.09],[shade,shade,tone,tone])
    }
  }
  g.box(0,6.854,-1.682,3.17,.846,.875,limestone)
  if(batch.level<1)return
  for(let i=0;i<8;i++){
    const a=tau*i/8
    for(const s of sides){
      const b=a+.153*s
      scroll(g,3.388*sin(b),y+3.388*cos(b),-1.173,.443,PI-b,s,hollow,glow)
      const c=a+.204*s
      scroll(g,2.281*sin(c),y+2.281*cos(c),-1.332,.377,c,s,rust,glow)
    }
    scroll(g,1.893*sin(a),y+1.893*cos(a),-1.337,.589,PI-a,i%2?1:-1,hollow,glow)
    const k=i*n/8
    for(const s of sides){
      const l=s*n/86
      g.quad(rust,at(k,3.57,-1.273),at(k+l,3.83,-1.287),
        at(k,4.12,-1.253),at(k,3.84,-1.096))
      g.quad(glow,at(k,3.04,-1.156),at(k+l,3.3,-1.167),
        at(k,3.59,-1.173),at(k,3.36,-1.051))
    }
  }
}

function stairRelief(g){
  const pt=(x,u,h=0)=>[x,.842+u*1.789+h,9.314-u*2.157+h]
  g.quad(limestone,pt(-3,0),pt(3,0),pt(3,1),pt(-3,1))
  if(g.level<1)return
  for(const s of sides){
    g.quad(sandstone,pt(s*2.82,0,.046),pt(s*3,0,.046),pt(s*3,1,.046),pt(s*2.82,1,.046))
    for(let k=0;k<3;k++){
      const x=s*(.69+.738*k)
      for(let j=0;j<8;j++){
        const at=(i,d)=>pt(x+.516*cos(i*.631),.563+.216*sin(i*.631)+d,.074)
        g.quad(sandstone,at(j,0),at(j+1,0),at(j+1,.038),at(j,.038))
      }
    }
  }
  for(let k=0;k<8;k++){
    const v=k/8,d=.197*(k+1)/8
    for(const s of sides){
      const x=s*3.03,u=s*7.4
      g.floor(x,9.314-v*2.157,u,9.314-(v+.125)*2.157,.842+(v+.125)*1.789,P.stone)
      g.wall(x,.842+v*1.789,u,.842+(v+.125)*1.789,9.314-v*2.157,d>.16?oldStone:sandstone)
    }
  }
}

function court(batch,site){
  for(let i=0;i<4;i+=batch.level?1:2){
    const g=batch.facade(site,i)
    const z=i%2?8.13:7.137,r=i%2?7.07:8.04
    swags(g,r,2.752,z+.142,.912,4,rose)
    swags(g,r*.529,6.934,i%2?4.221:4.073,1.25,2,rose)
    const n=i%2?6:8
    for(let k=0;k<n;k++){
      const s=k<n/2?-1:1,h=abs(k+.5-n*.5)
      const dance=h>1.9&&i%2===0
      const u=(k+.5-n*.5)*1.686,v=z-(i%2?1.614:1.485)
      const x=g.frame.c*u-g.frame.s*v,w=g.frame.s*u+g.frame.c*v
      const a=i*PI*.5-s*(dance?.581:.09)+.043*sin(k*4.47)
      const scale=dance?1.83:1.934+.082*sin(k*4.7)
      figure(batch,site,x,2.71,w,scale,a,dance?'dance':k%3===0?'lady':'official')
    }
    if(batch.level>0)for(const s of sides){
      standard(g,s*(r-.818),2.71,z-.417,.416,1)
      spill(g,s*r*.66,z,9.17,.962)
    }
    if(batch.level===2){
      const len=i%2?3.92:4.109,v=i%2?4.271:4.051
      for(let k=-5;k<=5;k++)scroll(g,k*len/6,6.51,v,.251,.63*k,k%2?1:-1,oldStone,limestone)
    }
  }
}

export function kaiyuan(batch,site){
  ashlar(batch,site,20,18.6,-.61,.913,sandstone,.042)
  ashlar(batch,site,15.56,13.73,.913,2.31,oldStone,.18)
  ashlar(batch,site,15.26,13.47,2.31,2.487,sandstone,-.47)
  ashlar(batch,site,16.2,14.27,2.487,2.71,limestone,.013)
  ashlar(batch,site,8.04,7.62,2.71,6.12,oldStone,.294)
  ashlar(batch,site,7.48,7.09,6.12,6.291,sandstone,-.479)
  ashlar(batch,site,8.438,8.049,6.291,6.819,limestone,-.021)
  ashlar(batch,site,8.48,8.091,6.819,6.89,oldStone,-.04)
  disc(batch,site)
  if(batch.level<0)return
  figure(batch,site,0,6.89,-.924,3.615,PI,'emperor')
  court(batch,site)
  for(const j of [0,2]){
    const f=batch.facade(site,j)
    stairRelief(f)
    if(batch.level<1)continue
    for(const s of sides){
      for(let i=0;i<3;i++){
        const x=(3.57+1.79*i)*s
        const u=(j?-1:1)*x
        const v=(j?-1:1)*7.941
        figure(batch,site,u,2.184,v,1.31,(j?PI:0)+s*.23,i===1?'book':'official')
      }
    }
  }
}
