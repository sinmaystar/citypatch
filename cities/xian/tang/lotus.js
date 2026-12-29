import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned,spill} from './carpentry.js'

const {cos,sin,PI}=Math
const ivory=paint(0xffe7af,2.3,0,.28,2)
const rose=paint(0xe33b61,2.01,0,.31,2)
const ruby=paint(0xb01427,1.49,0,.24,2)
const blue=paint(0x37b4cb,1.96,0,.22,2)

function blossom(g,y,r,n,hue,tilt=0){
  for(let i=0;i<n;i++){
    const t=i*2*PI/n+tilt
    const point=(u,h,v)=>[r*(u*cos(t)-v*sin(t)),y+r*h,r*(u*sin(t)+v*cos(t))]
    const root=point(0,0,0),bud=point(.4,.51,0),tip=point(1,1.28,0)
    for(const s of [-1,1]){
      const rim=point(.76,.61,.34*s)
      g.quad(hue,root,rim,tip,bud,undefined,[.45,.79,1,.932])
      g.quad(P.ochre,bud,tip,rim,point(.62,.45,.23*s))
      if(g.level<1)continue
      g.rod(tip,rim,.031*r,ivory,3,.041*r,false)
      g.rod(root,rim,.027*r,P.gold,3,.038*r,false)
    }
    if(g.level===2){
      g.rod(bud,tip,.026*r,hue===ivory?blue:rose,3,.012*r,false)
      g.rod(bud,root,.022*r,P.ochre,3,.021*r,false)
    }
  }
}

function trunk(g){
  const n=g.level>=1?8:4
  turned(g,0,0,0,[[-1,3.24],[.35,3.24],[.44,3.1],[.6,3.1],[.79,2.83]],P.stone,n)
  g.rod([0,.79,0],[0,.89,0],2.81,P.ochre,n,2.89)
  turned(g,0,0,0,[[.89,2.34],[1.69,1.52],[4.6,.91],[8.72,.69],[9.11,1.09]],ivory,n)
  for(let i=0;i<n;i++){
    const c=cos(i*2*PI/n),s=sin(i*2*PI/n)
    const at=(r,y)=>[r*c,y,r*s]
    g.rod(at(.696,8.71),at(.943,4.6),.049,blue,4,.073,false)
    g.rod(at(.943,4.6),at(1.55,1.69),.073,P.gold,4,.09,false)
    if(g.level>0){
      g.rod(at(1.21,3.07),at(2.87,.85),.172,P.copper,5,.274,false)
      g.rod(at(2.87,.85),at(2.08,2.72),.057,P.red,4,.026,false)
    }
  }
  blossom(g,.83,2.45,9,rose)
  if(g.level>0)blossom(g,1.14,1.7,9,ruby,.34)
  for(let i=0;i<3;i++){
    const h=9.08+i*1.05,r=1.76+i*.49
    turned(g,0,0,0,[[h-.22,r*.64],[h,r],[h+.19,r],[h+.83,r*.47]],P.ochre,n)
    turned(g,0,0,0,[[h+.04,r+.024],[h+.211,r+.024]],P.light,n)
  }
  g.rod([0,11.79,0],[0,13.44,0],1.31,P.light,n,.813)
  blossom(g,11.55,2.61,7,ivory)
  if(g.level>0){
    blossom(g,12.34,2.15,7,rose,.43)
    spill(g,0,0,16.6,1.59)
  }
}

export function lotus(batch,p){
  const g=batch.facade(p)
  if(p.central)trunk(g)
  else{
    g.box(0,-1,0,.75,1.641,.75,P.dark)
    g.rod([0,.64,0],[0,5.27,0],.227,P.green,7,.168)
    g.rod([0,5.26,0],[0,5.79,0],.17,P.ochre,7,.47)
    blossom(g,5.77,.89,6,ivory)
    if(batch.level<1)return
    const pt=(a,r)=>[.268*cos(a*19.7),.82+a*4.29,r*sin(a*19.7)]
    for(let i=0;i<26;i++)g.rod(pt(i/26,.26),pt((i+1)/26,.26),.037,P.gold,3,.037,false)
    if(batch.level>1)for(let i=0;i<7;i++){
      const [x,y,z]=pt(i/7,.31)
      g.rod([x,y,z],[x*1.34,y+.153,z*1.51],.079,i%2?P.whiteRidge:P.red,4,.018)
    }
    spill(g,0,0,7.3,.72)
  }
  if(!p.next||batch.level<1)return
  const a=p.central?11.36:5.51,b=p.next.high-p.y
  const pt=(f,d=0)=>[f*p.next.d,(1-f)*a+f*b-4*f*(1-f)*2.1+d,0]
  for(let i=0;i<10;i++){
    const s=i/10,t=(i+1)/10
    g.rod(pt(s),pt(t),.021,P.copper,3,.021,false)
    g.quad(P.stars,pt(s,-.092),pt(t,-.092),pt(t),pt(s),[0,0,14,1])
  }
}
