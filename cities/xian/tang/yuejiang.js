import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {inscription,lantern,spill,turned} from './carpentry.js'
import {exhibition} from './ceramics.js'
import {roofcraft,bearingRow} from './roofcraft.js'
import {colonnade} from './woodscreen.js'
import {upstairs} from './upstairs.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const copper=paint(0xaf8a44,1.212,8,.395)
const brass=paint(0xc99445,.931,0,.358)
const dark=paint(0x4a2c1f,.283,10,.307)
const green=paint(0x3b5e53,.389,10,.24)
const milk=paint(0xffdb9d,1.776,0,.124)
const silk=paint(0xedc188,1.267,6,.167)
const cedar=paint(0x873e2a,1.109,10,.317)
const blue=paint(0x42616b,.478,10,.134)
const tile=paint(0x81776b,.189,9,.164)

function upperHouse(batch,p){
  const lo=15.273,cap=19.226
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    const a=i%2?9.64:10.576,b=i%2?10.576:9.64
    g.wall(-a,lo-.427,a,cap+.53,b,dark)
    const n=7
    for(let j=0;j<n;j++){
      const l=(j*2/n-1)*a,r=((j+1)*2/n-1)*a
      const u=(l+r)*.5
      g.wall(l+.119,lo+.27,r-.119,cap-.97,b+.036,silk,[0,0,3,1])
      g.box(l,lo-.217,b+.148,.223,cap-lo+.194,.223,cedar)
      if(g.level<1)continue
      g.box(u,lo+.31,b+.079,.124,cap-lo-1.294,.146,dark)
      g.box(u,lo+.411,b+.172,r-l-.236,.114,.133,brass)
    }
    g.box(0,lo-.132,b+.093,a*2+.348,.398,.378,cedar)
    bearingRow(g,a*2,b+.139,cap,n)
  }
}

// A pair of timber rings at the top of the central light well. Short
// diagonal struts rise towards the smaller drum supporting the lantern.
function lightwell(g,p){
  if(g.level<0)return
  const top=12.304
  g.floor(-12.528,-11.19,12.528,11.19,top,P.soffit,[0,0,9,8],[.519,.521,.569,.56])
  for(const s of sides)for(const t of sides){
    const x=p.voidX*s,z=p.voidZ*t
    g.rod([x,.016,z],[x,top,z],.277,P.chestnut,g.level===2?12:6,.242,false)
    g.rod([x,0,z],[x,.381,z],.395,tile,8,.341)
    if(g.level<1)continue
    g.box(x,6.011,z,.624,.534,.624,green)
    g.box(x,6.496,z,.927,.432,.946,dark)
    g.box(x,11.74,z,.731,.469,.769,green)
    for(const y of [.517,5.863,8.372,11.421])g.rod([x,y,z],[x,y+.074,z],.298,brass,10,.298,false)
    g.rod([x,11.971,z],[s*2.162,11.849,t*2.162],.131,P.umber,5,.121,false)
  }
  for(const s of sides){
    const l=p.voidX,r=p.voidZ
    g.box(0,6.382,s*r,2*l,.433,.318,P.umber)
    g.box(s*l,6.382,0,.318,.433,2*r,P.umber)
    g.box(0,11.883,s*r,2*l,.384,.391,cedar)
    g.box(s*l,11.883,0,.391,.384,2*r,cedar)
    if(g.level<1)continue
    const f=g.batch.facade(p,s>0?2:0)
    inscription(f,s>0?'flower':'wind',0,5.754,-r+.281,5.114,.668,1.863)
  }
  if(g.level===0){
    turned(g,0,10.671,0,[[0,1.121],[1.332,.671],[1.512,2.967]],dark,6)
    turned(g,0,9.541,0,[[0,.328],[.338,1.051],[1.201,1.059]],milk,8)
    return
  }
  const n=g.level===2?16:8
  turned(g,0,11.597,0,[[0,3.383],[.139,3.439],[.399,4.121],[.739,4.272]],green,n)
  turned(g,0,11.323,0,[[0,2.181],[.117,2.312],[.361,3.483]],cedar,n)
  g.rod([0,11.42,0],[0,11.61,0],2.326,P.bloom,n,2.398)
  for(let i=0;i<n;i++){
    const a=2*PI*i/n
    const at=(r,h)=>[r*cos(a),h,r*sin(a)]
    g.rod(at(2.271,11.406),at(4.061,11.989),.098,brass,5,.114,false)
    g.rod(at(1,9.811),at(1.934,11.58),.023,copper,4,.031,false)
  }
  turned(g,0,9.389,0,[[0,.237],[.136,.971],[.263,1.153],[.392,1.096]],brass,n)
  turned(g,0,9.797,0,[[0,1.071],[.57,1.144],[.944,.987]],milk,n)
  turned(g,0,10.671,0,[[0,1.121],[.172,1.269],[.294,.816],[.653,.598]],dark,n)
  if(g.level===2)for(let i=0;i<12;i++){
    const a=PI*i/6
    g.rod([1.074*cos(a),9.658,1.074*sin(a)],[1.098*cos(a),10.807,1.098*sin(a)],.043,dark,4,.041,false)
    if(i%2===0){
      const x=2.976*cos(a),z=2.976*sin(a)
      g.rod([x,11.274,z],[x,11.631,z],.036,brass,5,.029,false)
      lantern(g,x,11.091,z,.266,true)
    }
  }
  spill(g,0,0,12.91,.939)
}

// The inlaid floor is flush with the deck, preserving the through path.
function rosette(g){
  if(g.level<1)return
  const n=g.level===2?48:24
  const at=(r,i)=>{
    const a=i*2*PI/n
    return [r*cos(a),.016,r*sin(a)]
  }
  for(let i=0;i<n;i++){
    const bands=[[0,.671,brass],[.671,.734,dark],[.734,3.12,tile],
      [3.12,3.19,brass],[3.19,3.63,green],[3.63,3.741,tile]]
    for(const [l,r,m] of bands)g.quad(m,at(l,i),at(r,i),at(r,i+1),at(l,i+1))
    const step=n/12
    if(i%step===0){
      const tip=(r,i)=>{const v=at(r,i);v[1]=.028;return v}
      g.quad(i/step%2?green:blue,tip(.739,i),tip(2.117,i-step*.491),tip(3.019,i),tip(2.117,i+step*.491))
    }
  }
}

export function yuejiang(batch,p){
  const g=batch.facade(p)
  for(const tier of p.tiers)colonnade(batch,tier)
  upstairs(batch,p)
  upperHouse(batch,p)
  roofcraft(batch,p,20.253,18.736,5.897,7.213,15.974,14.421,1.087)
  roofcraft(batch,p,17.441,16.241,13.127,15.493,10.413,9.51,1.274)
  roofcraft(batch,p,14.212,13.134,19.842,24.466,5.917,0,1.337)
  lightwell(g,p)
  exhibition(batch,p)
  rosette(g)
}
