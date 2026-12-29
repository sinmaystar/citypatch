import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {page,stems,wings} from './culture.js'
import {accent,inscription,ribbon} from './shells.js'

const {hypot,cos,sin,PI}=Math
const cap=paint(0x535a5f,.14,24,.57)
const soffit=paint(0xb09272,.54,27,.18)
const offset=([x,y,z],h)=>[x,y+h,z]
const pillar=paint(0xdcdedb,.91,0,.27)

function leaves(f){
  const n=f.level<0?10:20,m=n*2
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const row=i/n,column=2*j/m-1
    const a=page(row,column),b=page(row+1/n,column)
    const c=page(row+1/n,column+2/m),d=page(row,column+2/m)
    const quad=(skin,y,grid)=>f.quad(skin,offset(a,y),offset(b,y),offset(c,y),offset(d,y),grid)
    const edge=(p,q)=>{
      f.quad(M.alu,p,q,offset(q,.83),offset(p,.83))
      f.rod(p,q,.13,accent,5,.13,false)
      if(f.level>=0){
        f.rod(offset(p,.96),offset(q,.96),.22,cap,5,.21,false)
        f.rod(offset(p,.43),offset(q,.43),.081,M.steel,5,.081,false)
      }
    }
    const uv=[row*217,column*24,(row+1/n)*217,(column+2/m)*24]
    const well=n===20&&i>=9&&i<11&&(j>5&&j<15||j>=25&&j<34)
    quad(well?ribbon:cap,.83,uv)
    if(i===0)edge(a,d)
    if(i===n-1)edge(b,c)
    if(j===0)edge(a,b)
    if(j===m-1)edge(c,d)
    if(f.level<0)continue
    if(i%2===0)f.rod(offset(a,.899),offset(d,.899),.097,M.steel,5,.097,false)
    quad(well?M.glass:soffit,0,[0,0,3,4])
    if(j%2===1)f.rod(offset(a,-.24),offset(b,-.24),.28,soffit,4,.28,false)
    if(i%3===0)f.rod(offset(a,-.48),offset(d,-.48),.061,accent,4,.061,false)
  }
}

function tulip(f,[x,y,z]){
  if(f.level<0){
    f.rod([x,-2,z],[x,y,z],.6,pillar,4,.97,false)
    return
  }
  const root=[x,-2,z],neck=[x,y*.69,z]
  f.rod(root,neck,.62,pillar,8,.54,false)
  f.rod(neck,[x,y+.27,z],.51,pillar,6,.41,false)
  f.rod(root,[x,.78,z],.712,M.stainless,8,.69,false)
  for(let j=0;j<4;j++){
    const a=(j+.5)*PI*.5,c=cos(a),s=sin(a)
    const joint=[x+.81*c,y*.827,z+.81*s]
    const end=[x+4.33*c,y-.08,z+4.33*s]
    f.rod(neck,joint,.391,pillar,5,.341,false)
    f.rod(joint,end,.342,pillar,5,.235,false)
    if(f.level===2)f.rod(joint,[x+1.81*c,y,z+1.81*s],.087,accent,4,.06,false)
  }
}

function cases(f,ring){
  let u=0
  for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length]
    const p=[a[0],-2,a[2]],q=[b[0],-2,b[2]]
    const width=hypot(a[0]-b[0],a[2]-b[2])
    const w=u+width*.638
    f.quad(ribbon,p,q,b,a,[u,-.47,w,-.47,w,b[1]/4.27,u,a[1]/4.27],[.82,.82,.53,.53])
    if(f.level>=0){
      f.rod(p,a,.207,M.white,5,.207,false)
      const h=Math.floor(width*.286)
      for(let k=1;k<=h&&f.level>=1;k++){
        const t=k/(h+1),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t
        f.rod([x,-1.72,z],[x,a[1]+(b[1]-a[1])*t,z],.126,M.alu,4,.126,false)
      }
      for(let k=1;k<=3;k++){
        const y=8.54*k
        f.rod([a[0],y,a[2]],[b[0],y,b[2]],.23,M.stainless,4,.23,false)
      }
    }
    u=w
  }
}

export function academy(f){
  for(const wing of wings)cases(f,wing)
  for(const stem of stems)tulip(f,stem)
  leaves(f)
  inscription(f,'academy',{x:68,z:-11},-1)
}
