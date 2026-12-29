import {board,P} from './material.js'
import {figure,horse} from './bronze.js'
import {inscription,lantern,turned,spill} from './carpentry.js'

const {cos,sin,PI,min,max,round,ceil}=Math
const sides=[-1,1]
const tau=2*PI

// Raised silk cords on low stone terraces. Subdivide the high and low
// points of the wave so the cut edge has a silhouette when viewed sideways.
function swags(g,r,y,z,h,count){
  const n=count*(g.level===2?14:6)
  const pt=(k,t)=>{
    const a=k*tau*count/n+.3
    const edge=.26+.78*(.5-.5*cos(a+.28))**2+.12*sin(a*2.5)
    return [r*(2*k/n-1),y+h*(t*edge+.115*sin(a+t)),z+.23*sin(t*2)]
  }
  for(let k=0;k<n;k++){
    const u=k*count/n,v=(k+1)*count/n
    g.quad(P.fringe,pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1),[u,0,v,1])
  }
}

function base(batch,site,h){
  const {w,d}=site
  const g=batch.facade(site)
  g.box(0,-.61,0,w,h+.61,d,P.stone)
  g.box(0,h-.17,0,w+.26,.17,d+.26,P.glow)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i),r=f.frame.w*.5,z=f.frame.d*.5
    f.wall(-r,.114,r,.247,z+.017,P.dark)
    if(site.kind==='rider'||site.name==='empress'||site.name==='tribute'){
      f.wall(-r-.11,h-.11,r+.11,h-.025,z+.14,P.cool)
      swags(f,r,.297,z+.24,h*.78,ceil(r*.5))
      swags(f,r,h+.036,z+.04,.86,ceil(r*.59))
    }else if(batch.level>0)swags(f,r,.287,z+.07,h*.58,ceil(r*.36))
    if(batch.level===0)continue
    const n=ceil(r*.61)
    for(let j=0;j<n;j++){
      const u=r*((j+.5)*2/n-1)
      f.rod([u,h,z-.22],[u,h+.66,z-.22],.046,P.ink,4,.046,false)
      lantern(f,u,h+.85,z-.22,.286)
      if(j%2===0)spill(f,u,z+.39,7.2,.79)
    }
  }
}

function wreath(g,x,y,z,r){
  for(let i=0;i<20;i++){
    const a=tau*i/20,b=a+tau/20
    const pt=(t,v)=>[x+v*r*cos(t),y+v*r*sin(t),z]
    g.quad(i%2?P.gilding:P.bronze,pt(a,.81),pt(a,1.02),pt(b,1.02),pt(b,.81))
    if(g.level===2)g.rod(pt(a,.99),pt(b,.99),.044*r,P.gold,4,.044*r,false)
  }
}

function gong(g,x,y,z,r){
  g.rod([x,y,z-.33],[x,y,z+.33],r,P.column,16)
  g.rod([x,y,z+.329],[x,y,z+.345],r*.883,P.ivory,16)
  wreath(g,x,y,z+.366,r*.62)
  for(const s of sides)g.box(x+s*r*.69,y-r*1.81,z,.11,1.62*r,.14,P.copper)
}

export function rider(batch,site){
  const g=batch.facade(site),a=site.w*.5,b=site.d*.5
  base(batch,site,1.91)
  g.box(0,1.91,0,a*2-1.6,.46,b*2-1.7,P.stone)
  g.box(0,2.37,0,7.5,.41,9.8,P.glow)
  g.box(0,2.78,0,6.4,7.34,8.4,P.glow)
  g.box(0,10.12,0,6.77,.28,8.8,P.stone)
  g.box(0,10.4,0,7.2,.62,9.26,P.stone)
  if(batch.level<0)return
  for(const i of [0,2]){
    const f=batch.facade(site,i)
    const letters=board('reign',.73,1)
    for(let k=0;k<4;k++){
      const y=8.97-1.016*k
      f.wall(-.606,y-1.016,.606,y,4.229,letters,[k*.25,0,(k+1)*.25,1])
    }
    for(const s of sides){
      const pt=(t,j)=>[s*j*1.87*sin(t),6.95+j*2.59*cos(t),4.256]
      const n=batch.level>0?27:9
      for(let k=0;k<n;k++){
        const a=k*PI/n,b=a+PI/n
        const v=.963+.079*sin(a*3)
        f.quad(P.bronze,pt(a,v),pt(b,v),pt(b,1.05),pt(a,1.05))
        if(batch.level===2&&k%2===0){
          f.quad(P.gilding,pt(a,.96),pt(b,.87),pt(b+.06,.79),pt(b+.02,.93))
          f.quad(P.gilding,pt(a,1.03),pt(b,1.19),pt(b+.06,1.22),pt(b+.01,1.08))
        }
      }
    }
    f.wall(-3.46,10.28,3.46,10.36,4.42,P.strip)
    f.wall(-3.19,2.81,3.19,2.98,4.218,P.red)
    for(const s of sides){
      const rail=batch.facade(site,s>0?1:3)
      for(const edge of [7.76,7.04]){
        const v=i===0?1:-1
        rail.wall(v*1.81,.17,v*14.62,.3,edge,P.cool)
        rail.wall(v*1.81,.3,v*14.62,.45,edge,P.red)
        for(let k=0;k<5;k++){
          const x=v*(2.39+k*2.91)
          rail.box(x,-.3,edge,.173,.5,.18,P.ink)
          rail.box(x,.17,edge,.16,.11,.16,P.cool)
          if(edge>7.5)spill(rail,x,edge,5.3,.44,1)
        }
      }
    }
  }
  horse(batch,site,0,11.02,0,2.55,PI+.49,true)
  if(batch.level===0)return
  for(const s of sides){
    for(const v of [-5.81,-.54,4.73])horse(batch,site,s*4.49,2.37,v,1.43,PI+s*.082)
    for(const v of [-8.98,8.98])figure(batch,site,s*3.84,2.37,v,1.45,v<0?PI:0,'horn')
  }
  for(const j of [0,2]){
    const f=batch.facade(site,j)
    for(const s of sides)gong(f,s*4.72,3.89,10.78,.79)
    for(const i of [-1.5,-.5,.5,1.5]){
      const a=(j?PI:0)+.319*cos(i*2.4+.71)
      figure(batch,site,i*2.216,2.37,(j?-1:1)*(12.91-.35*cos(i*3)),1.4,a,'horn')
    }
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
  const count=2
  const d=site.d-4
  if(lady){
    figure(batch,site,0,1.17,0,2.81,PI,'lady')
    g.rod([.62,1.17,.83],[.62,7.03,.83],.086,P.gilding)
    turned(g,.62,7.03,.83,[[-.52,2.82],[.08,1.09],[.18,.23],[.61,.08]],P.column,16)
    if(batch.level>0)for(let j=0;j<14;j++){
      const a=j*tau/14
      const x=.62+2.77*cos(a),z=.83+2.77*sin(a)
      g.rod([x,6.46,z],[x,6.83,z],.031,P.gilding,4,.063,false)
    }
  }else horse(batch,site,0,1.17,0,2.21,PI+.24,true)
  if(batch.level===0)return
  for(const s of sides){
    for(let i=-count;i<=count;i++){
      const z=d*.447*i/count,x=s*(site.w*.319+.46*cos(2.8*i))
      const angle=PI-s*(.2+.37*cos(i*4))
      if(!lady&&i%2===0)horse(batch,site,x,1.17,z,1.36,angle)
      else figure(batch,site,x,1.17,z,1.68,angle,lady?'lady':i<0?'horn':'book')
      if(lady&&i%2===0){
        const a=[x+s*.29,3.2,z]
        g.rod(a,[x+s*.42,6.17,z],.046,P.gilding)
        const f=batch.facade({x:site.x+x+s*.42,z:site.z+z,y:site.y,angle:angle+s*.67})
        const pt=(k,t)=>{
          const a=k*PI/11
          const r=(.83+.131*cos(8*a))*t
          return [r*cos(a),5.45+1.41*r*sin(a),.21*t]
        }
        for(let k=0;k<22;k++){
          f.quad(P.bronze,pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1))
          f.quad(P.gilding,pt(k,.86),pt(k+1,.86),pt(k+1,.99),pt(k,.99))
        }
      }
    }
  }
}

// A standing figure in front of a round cloud relief, dancers and
// courtiers on a second terrace, then smaller groups on the steps below.
function kaiyuan(batch,site){
  const g=batch.facade(site,2)
  g.box(0,-.51,0,20,1.42,18.6,P.stone)
  g.box(0,.91,0,15.4,1.43,13.3,P.dark)
  g.box(0,2.27,0,16.2,.44,14.2,P.stone)
  g.box(0,2.71,0,8.35,3.53,7.59,P.dark)
  g.box(0,6.24,0,9.19,.64,8.41,P.glow)
  g.rod([0,10.89,-1.68],[0,10.89,-1.23],3.95,P.glow,24)
  if(batch.level<0)return
  figure(batch,site,0,6.89,-.82,3.91,PI,'emperor')
  const pt=(k,t)=>{
    const a=tau*k/80
    const r=(3.92+.19*cos(16*a))*t
    return [r*cos(a),10.89+r*sin(a),-1.16+.35*t]
  }
  for(let k=0;k<80;k++){
    const a=k/5,b=(k+1)/5
    g.quad(P.bloom,pt(k,.762),pt(k+1,.762),pt(k+1,1.03),pt(k,1.03),[a,0,b,1])
    if(batch.level>0){
      g.quad(P.glow,pt(k,1.03),pt(k+1,1.03),pt(k+1,1.14),pt(k,1.14))
      g.quad(P.gold,pt(k,.72),pt(k+1,.72),pt(k+1,.762),pt(k,.762))
    }
  }
  if(batch.level===0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i)
    const z=i%2?8.13:7.14,r=i%2?7.07:8.04
    swags(f,r,2.79,z,.82,4)
    swags(f,r*.56,6.98,z*.59,.88,2)
    f.wall(-r,2.41,r,2.53,z,P.gold)
    f.wall(-r+.6,1.08,r-.6,2.14,z-.37,P.bloom,[0,0,14,1])
    for(const s of sides){
      lantern(f,s*(r-.61),3.65,z-.86,.45)
      spill(f,s*r*.66,z,11,1.22)
    }
    const n=i%2?4:5
    for(let k=-n;k<=n;k+=2){
      const side=f.frame.c,front=f.frame.s
      const u=k*1.153,v=z-1.49
      const scale=1.61+.154*sin(k*4.08)
      const a=i*PI*.5+.375*sin(k*3.48)
      figure(batch,site,side*u-front*v,2.71,front*u+side*v,scale,a,k%3?'lady':'official')
    }
  }
  for(const j of [0,2]){
    const f=batch.facade(site,j)
    f.quad(P.glow,[-3,.83,9.27],[3,.83,9.27],[2.56,2.76,7.09],[-2.56,2.76,7.09])
    inscription(f,'kaiyuan',0,1.04,9.1,5,.88)
    for(const s of sides)for(let i=0;i<3;i++){
      const x=(4.66+1.67*i)*s
      figure(batch,site,x,.91,j?-8.14:8.14,1.21,j?PI:0,i%2?'book':'official')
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
  base(batch,site,1.17)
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
  if(batch.level>=1)for(const i of [1,3])inscription(batch.facade(site,i),name,0,.31,w*.5+.129,4.68,.68)
}
