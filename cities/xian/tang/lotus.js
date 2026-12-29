import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned,spill} from './carpentry.js'

const {cos,sin,PI}=Math
const ivory=paint(0xffe4b4,3.74,0,.18,2)
const rose=paint(0xc92258,2.61,0,.21,2)
const ruby=paint(0x801427,1.79,0,.14,2)
const blue=paint(0x4098aa,2.63,0,.23,2)
const satin=paint(0xbeb589,1.82,7,.12)
const green=paint(0x3c6936,1.36,0,.06,2)

// A bent petal has a high vein and a darker join. The two skins meet
// at the tip, so the same fixture reads from below and from across water.
function blossom(g,y,r,n,hue,tilt=0,tall=1){
  const steps=g.level===2?5:2
  for(let i=0;i<n;i++){
    const t=i*2*PI/n+tilt
    const point=(u,h,v)=>[r*(u*cos(t)-v*sin(t)),y+r*h*tall,r*(u*sin(t)+v*cos(t))]
    const at=(f,s)=>{
      const swell=sin(f*PI)
      const width=.404*s*swell
      const ridge=.094*(1-Math.abs(s))*swell
      return point(.21+.79*f+.092*swell-ridge,1.17*f-.08*swell+ridge,width)
    }
    for(const s of [-1,1]){
      for(let j=0;j<steps;j++){
        const f=j/steps,b=(j+1)/steps
        const p=at(f,s),q=at(b,s)
        const hue2=hue===ivory&&i%2?P.light:hue
        g.quad(hue2,at(f,0),p,q,at(b,0),[.5,f,1,b],[.61+.38*f,.44+.41*f,.44+.41*b,.61+.38*b])
        if(g.level===2||g.level===1&&r>1){
          g.rod(p,q,r*.016,ivory,3,r*.016,false)
          if(s===1&&g.level===2)g.rod(at(f,0),at(b,0),r*.009,P.gold,3,r*.009,false)
        }
      }
    }
  }
}

function trunk(g){
  const n=g.level>=1?12:6
  turned(g,0,0,0,[[-1,4.07],[.21,4.07],[.29,3.83],[.53,3.83],[.79,3.73]],P.dark,n)
  g.rod([0,.75,0],[0,.98,0],3.91,P.ochre,n,3.97)
  const stem=[[.98,3.28],[2.87,2.39],[5.56,1.89],[8.46,1.52],
    [12.74,1.28],[13.37,1.23],[13.83,1.8]]
  turned(g,0,0,0,stem,ivory,n)
  for(let i=0;i<n&&g.level>=0;i++){
    const c=cos(i*2*PI/n),s=sin(i*2*PI/n)
    const at=(r,y)=>[r*c,y,r*s]
    for(let k=1;k<stem.length;k++){
      const [y,r]=stem[k-1],[h,a]=stem[k]
      g.rod(at(r+.01,y),at(a+.01,h),.061,i%3?P.gold:blue,4,.061,false)
    }
    if(g.level>0){
      g.rod(at(1.89,4.17),at(3.61,.85),.171,P.copper,5,.268,false)
      g.rod(at(3.63,.85),at(2.84,3.42),.061,P.red,4,.021,false)
    }
  }
  blossom(g,.83,4.21,8,rose,.77,.84)
  if(g.level>0)blossom(g,.92,3.49,8,ruby,.38)
  for(let i=0;i<3;i++){
    const h=13.73+i*.81,r=2.42+i*.41
    turned(g,0,0,0,[[h-.29,r*.64],[h,r],[h+.19,r],[h+.83,r*.53]],satin,n)
    turned(g,0,0,0,[[h+.04,r+.028],[h+.24,r+.028]],P.light,n)
    if(g.level<1)continue
    for(let j=0;j<8;j++){
      const a=j*PI/4
      const at=(u,v,w)=>[cos(a)*u-sin(a)*v,h+w,sin(a)*u+cos(a)*v]
      const start=at(r,0,.21),tip=at(r*1.28,0,.84)
      g.quad(P.light,start,at(.87*r,-.369*r,.16),tip,at(.87*r,.369*r,.16))
      g.rod(start,tip,.079,P.gold,4,.041,false)
    }
  }
  turned(g,0,0,0,[[15.67,3.05],[16.63,2.23],[18.63,1.23],[19.04,1.65]],ivory,n)
  for(let i=0;i<n&&g.level>0;i++){
    const c=cos(i*2*PI/n),s=sin(i*2*PI/n)
    g.rod([3*c,15.79,3*s],[1.22*c,18.73,1.22*s],.114,i%2?blue:P.gold,5,.056,false)
  }
  g.rod([0,18.91,0],[0,21.48,0],1.21,P.light,n,.813)
  blossom(g,18.82,2.73,7,ivory,.13,1.21)
  if(g.level>0){
    blossom(g,19.07,1.92,7,P.light,.57,1.67)
    spill(g,0,0,23.6,1.82)
  }
}

export function lotus(batch,p){
  const g=batch.facade(p)
  if(p.central)trunk(g)
  else{
    g.box(0,-1,0,.75,1.641,.75,P.dark)
    g.rod([0,.64,0],[0,6.89,0],.261,P.green,7,.168)
    g.rod([0,6.78,0],[0,7.11,0],.17,P.ochre,7,.47)
    blossom(g,7.03,1.09,6,ivory)
    if(batch.level<1)return
    const pt=(a,r)=>[r*cos(a*26.9),.82+a*6.07,r*sin(a*26.9)]
    for(let i=0;i<37;i++)g.rod(pt(i/37,.269),pt((i+1)/37,.269),.041,green,3,.037,false)
    if(batch.level>1)for(let i=0;i<19;i++){
      const [x,y,z]=pt(i/19,.31)
      g.rod([x,y,z],[x*1.34,y+.183,z*1.51],.09,i%3?P.whiteRidge:satin,4,.033)
    }
    spill(g,0,0,9.3,.72)
  }
  if(!p.next||batch.level<1)return
  const a=p.central?13.73:7.03,b=p.next.high-p.y
  const pt=(f,d=0)=>[f*p.next.d,(1-f)*a+f*b-4*f*(1-f)*1.79+d,0]
  for(let i=0;i<12;i++){
    const s=i/12,t=(i+1)/12
    g.rod(pt(s),pt(t),.021,P.copper,3,.021,false)
    g.quad(P.light,pt(s,-.069),pt(t,-.069),pt(t),pt(s))
    g.quad(P.stars,pt(s,-.139),pt(t,-.139),pt(t,-.068),pt(s,-.068),[0,0,13,1])
  }
}
