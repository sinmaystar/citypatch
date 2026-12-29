import {board,P} from './material.js'
import {kaiyuan} from './kaiyuan.js'
import {steps} from './guardian.js'
import {base} from './pedestal.js'
import {figure,horse} from './bronze.js'
import {inscription,turned} from './carpentry.js'

const {cos,sin,PI,max}=Math
const sides=[-1,1]
const tau=2*PI

function wreath(g,x,y,z,r){
  for(let i=0;i<20;i++){
    const a=tau*i/20,b=a+tau/20
    const pt=(t,v)=>[x+v*r*cos(t),y+v*r*sin(t),z]
    g.quad(i%2?P.gilding:P.bronze,pt(a,.81),pt(a,1.02),pt(b,1.02),pt(b,.81))
    if(g.level===2)g.rod(pt(a,.99),pt(b,.99),.044*r,P.gold,4,.044*r,false)
  }
}

function pillar(g){
  turned(g,0,1.17,0,[[0,3.48],[.5,3.3],[.58,2.6],[1.08,2.31],[1.62,1.53],
    [12.91,1.42],[13.31,2.4],[13.56,1.65],[14.52,1.19],[14.83,.07]],P.gilding,16)
  if(g.level<1)return
  for(const y of [2.77,6.44,10.12,13.47]){
    turned(g,0,y,0,[[0,1.54],[.11,1.59],[.69,1.59],[.84,1.56]],P.bloom,16)
  }
  for(let i=0;i<66;i++){
    const p=k=>[1.521*cos(k*.236),3.74+.146*k,1.521*sin(k*.236)]
    g.rod(p(i),p(i+1),.119,P.bronze,5,.106,false)
  }
}

function lotus(batch,site,g){
  g.box(0,1.17,0,7.2,.78,10.6,P.stone)
  for(const j of [0,2]){
    const f=batch.facade(site,j)
    wreath(f,0,5.41,.08,3.35)
    if(batch.level>0)wreath(f,0,5.41,.1,2.4)
  }
  figure(batch,site,0,1.95,-.67,2.82,PI,'book')
  if(batch.level===0)return
  for(const s of sides){
    for(let i=0;i<4;i++)figure(batch,site,s*3.32,1.95,3.77-2.44*i,1.4,PI-s*.42)
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12,x=cos(a),z=sin(a)
    g.rod([x,1.95,z-1],[x*2.07,2.51,z*2.07-1],.516,P.gilding,6,.04,false)
  }
}

function procession(batch,site,g){
  const lady=site.name==='empress'
  const count=lady?3:2
  const d=site.d-(lady?7.2:4)
  const stage=lady?2.237:1.17
  if(lady){
    figure(batch,site,0,stage,0,2.52,PI,'lady')
    g.rod([.62,stage,.83],[.62,7.672,.83],.086,P.gilding)
    turned(g,.62,7.672,.83,[[-.52,2.32],[-.356,2.36],[-.321,2.24],
      [.045,1.13],[.089,.263],[.16,.137],[.492,.214],[.815,.021]],P.patina,16)
    if(batch.level>0)for(let j=0;j<16;j++){
      const a=j*tau/16
      const x=.62+2.31*cos(a),z=.83+2.31*sin(a)
      g.rod([x,7.166,z],[.62,7.715,.83],.039,P.bronze,4,.063,false)
      g.rod([x,6.963,z],[x,7.211,z],.034,P.gilding,4,.026,false)
      g.rod([x,7.166,z],[.62,6.18,.83],.027,P.gilding,4,.049,false)
    }
  }else horse(batch,site,0,1.17,0,2.21,PI+.24,true)
  if(batch.level===0)return
  for(const s of sides){
    for(let i=-count;i<=count;i++){
      const z=d*.447*i/count+(lady?1.2:0),x=s*(site.w*.319+.46*cos(2.8*i))
      const angle=PI-s*(.2+.37*cos(i*4))
      if(!lady&&i%2===0)horse(batch,site,x,1.17,z,1.36,angle)
      else figure(batch,site,x,stage,z,lady?1.78:1.68,angle,lady?(i%2?'lady':'bearer'):i<0?'horn':'book')
    }
  }
}

function scroll(batch,site){
  const g=batch.facade(site)
  const {name}=site
  const width=name==='writing'?4.97:6.7
  const w=width*.5
  for(const s of sides){
    g.rod([s*w,1.17,3.15],[s*w,5.98,3.15],.218,P.gilding,9)
    g.rod([s*w,5.98,3.15],[s*w,6.25,3.15],.124,P.bronze)
  }
  g.box(0,1.43,3.15,width,4.28,.196,P.patina)
  if(batch.level===0)return
  for(const i of [0,2]){
    const f=batch.facade(site,i)
    const at=(u,y,z)=>[u,y,i?z-6.3:z]
    const offset=i?-6.3:0
    for(const y of [1.59,5.31])f.wall(-w+.22,y,w-.22,y+.093,3.26+offset,P.ochre)
    if(name==='poetry'){
      for(const [index,text] of ['mountain','river','view','tower'].entries()){
        const x=(1.5-index)*1.22
        for(let k=0;k<5;k++){
          const y=5.15-.66*(k+1)
          f.wall(x-.414,y,x+.414,y+.657,3.28+offset,board(text,1.22,1),[k*.2,0,(k+1)*.2,1])
        }
      }
    }else if(name==='writing'){
      f.wall(-1.74,1.76,1.74,5.19,3.28+offset,board('practice',1.09,1))
      f.wall(1.38,1.88,1.84,2.43,3.294+offset,P.column)
    }else{
      f.rod(at(1.38,4.51,3.271),at(1.38,4.51,3.29),.54,P.ochre,16)
      for(let row=0;row<3;row++){
        const z=3.31+row*.081
        const pt=(k,base)=>{
          const a=k*.576
          const y=3.77-.7*row+.56*sin(a+row)+.31*cos(a*2.08+row*.71)
          return at((w-.281)*(k/16-1),base?1.79:max(1.83,y),z)
        }
        for(let k=0;k<32;k++){
          f.quad([P.gilding,P.green,P.bronze][row],pt(k,true),pt(k+1,true),pt(k+1,false),pt(k,false))
        }
      }
    }
  }
  if(name==='poetry')return
  g.rod([-2.74,1.34,-.9],[-3.83,5.95,-.38],.188,P.patina,10,.159)
  g.rod([-3.83,5.95,-.38],[-3.95,6.44,-.35],.147,P.gilding,10)
  g.rod([-3.95,6.44,-.35],[-4.31,7.41,-.25],.273,P.bronze,10,.013)
}

export function monument(batch,site){
  const g=batch.facade(site)
  const {name,h,d,w}=site
  if(name==='kaiyuan')return kaiyuan(batch,site)
  if(name==='empress'){
    base(batch,{...site,d:site.d-2.67,z:site.z+1.335},2.237)
    steps(batch,site)
  }else base(batch,site,1.17)
  if(name==='pillar')pillar(g)
  if(batch.level<0)return
  if(name==='lotus')lotus(batch,site,g)
  else if(name==='tribute'||name==='empress')procession(batch,site,g)
  else if(name==='stele'){
    g.box(0,1.17,0,w-.95,5.1,2.32,P.stone)
    g.box(0,6.27,0,w-.45,.38,2.63,P.glow)
    for(const j of [0,2]){
      const f=batch.facade(site,j)
      inscription(f,name,0,2.52,1.26,9,1.86)
      wreath(f,0,6,.19,2.43)
    }
  }else if(name!=='pillar'){
    const pair=name==='minister'
    const poetry=name==='poetry'
    const x=pair?-1.44:poetry?-1.09:name==='writing'?1.23:.35
    const role=poetry?'poet':name==='painting'||name==='writing'?'official':'book'
    figure(batch,site,x,1.17,0,(h-1.17)*.528,PI+(poetry?-.53:.26),role)
    if(pair)figure(batch,site,1.44,1.17,.7,2.69,PI-.27)
    if(name==='science'||name==='sky'){
      wreath(g,0,4.12,1.16,2.87)
      wreath(batch.facade(site,1),0,4.12,0,2.64)
      g.rod([-2,1.25,-1.3],[2,6.78,1.46],.106,P.gilding)
    }else if(!pair)scroll(batch,site)
    if(batch.level>0)for(const s of sides){
      figure(batch,site,s*3.26,1.17,-d*.225,1.34,PI-s*.62,s>0?'book':'official')
    }
  }
  if(batch.level>=1)for(const i of [1,3]){
    const f=batch.facade(site,i)
    for(const k of [-1,1])f.box(k*.917,.471,w*.5-.107,.107,.443,.442,P.dark)
    inscription(f,name,0,.31,w*.5+.129,4.68,.68)
  }
}
