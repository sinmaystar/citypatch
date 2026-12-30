import {P,letters} from './material.js'
import {vaultHeight} from './sports.js'

const {PI,cos,sin}=Math
const sides=[-1,1]

function roof(g,s){
  const {r,h,d}=s
  const segments=g.level<1?16:36
  const at=(a,z,b=0)=>[(r+b)*sin(a),h*cos(a)+b,z]
  const v=d/2
  for(let i=0;i<segments;i++){
    const a=(i/segments-.5)*2.22,b=a+2.22/segments
    g.quad(P.alloy,at(a,v),at(b,v),at(b,-v),at(a,-v))
  }
  for(let j=-6;j<=6;j++){
    const v=j*7
    for(let i=0;i<segments;i++){
      const a=(i/segments-.5)*PI,b=a+PI/segments
      g.quad(P.ivory,at(a,v+.83,.38),at(b,v+.83,.38),at(b,v-.83,.38),at(a,v-.83,.38))
      if(g.level<0)continue
      for(const sign of sides){
        const z=v+sign*.83
        g.quad(P.sand,at(a,z,-.38),at(b,z,-.38),at(b,z,.38),at(a,z,.38))
      }
      if(i/segments<.2||i/segments>.78){
        g.quad(P.cement,at(a,v+.83,-.38),at(b,v+.83,-.38),at(b,v-.83,-.38),at(a,v-.83,-.38))
      }
    }
  }
}

function eave(g,s,a,b,left,right){
  const {back}=s
  const top=[3.58,1.72,.18]
  for(let i=0;i<3;i++){
    const v=back+.67+.96*i
    const w=top[i]
    const p=[a,left-w,v],q=[b,right-w,v]
    g.quad(P.frame,p,q,[b,right-w-.19,v],[a,left-w-.19,v])
    g.quad(P.rail,p,q,[b,right-w,v-.95],[a,left-w,v-.95])
    if(i===2)break
    g.quad(P.ivory,p,q,[b,right-top[i+1],v],[a,left-top[i+1],v])
    if(g.level===2){
      g.box(a,left-w+.064,v+.493,.137,.144,.98,P.steel)
      g.box((a+b)/2,(left+right)*.5-w+.063,v+.017,.037,w-top[i+1]-.16,.036,P.cement)
    }
  }
}

function bow(g,s,open=false){
  const {edge,r,h,back}=s
  const y=h*.295
  for(let j=0;j<32;j++){
    const a=edge*(j/16-1),b=edge*((j+1)/16-1)
    const bottom=vaultHeight(r,h,a),top=vaultHeight(r,h,b)
    const l=bottom*.715,rise=top*.715
    g.quad(P.cobalt,[a,y,back],[b,y,back],[b,rise,back],[a,l,back],
      [j*2,0,(j+1)*2,0,(j+1)*2,(rise-y)/2.62,j*2,(l-y)/2.62])
    g.quad(P.upperBand,[a,l,back],[b,rise,back],[b,top,back],[a,bottom,back],
      [j*2,0,(j+1)*2,0,(j+1)*2,(top-rise)/2.62,j*2,(bottom-l)/2.62])
    g.quad(P.frame,[a,bottom-.14,back+.19],[b,top-.14,back+.19],
      [b,top+.21,back+.19],[a,bottom+.21,back+.19])
    if(g.level>=0)eave(g,s,a,b,bottom,top)
  }
  if(open){
    for(const side of sides){
      g.wall(side*1.59,-1,side*edge,y,back,P.redBrick)
      g.wall(side*1.59,.16,side*edge*.91,y*.64,back+.08,P.curtain,[0,0,12,2])
    }
    g.wall(-1.59,3.46,1.59,y,back,P.redBrick)
  }else{
    g.wall(-edge,-1,edge,y,back,P.redBrick)
    g.wall(-edge*.91,.16,edge*.91,y*.64,back+.08,P.curtain,[0,0,25,2])
  }
  if(g.level>=1){
    const w=edge/16
    for(let i=-15;i<=15;i++){
      const x=i*w,t=vaultHeight(r,h,x)
      g.box(x,y,back+.09,.069,t-y-.17,.159,P.frame)
    }
    if(g.level===2)for(let i=-16;i<16;i++){
      const x=(i+.5)*w,t=vaultHeight(r,h,x)
      g.wall(x-.022,y,x+.022,t-.16,back+.035,P.frame)
    }
    for(let i=1;y+i*2.62<h*.715;i++){
      const u=y+i*2.62
      const x=Math.min(edge,r*Math.sqrt(1-(u/(h*.715))**2))
      g.box(0,u,back+.032,2*x,.059,.1,P.frame)
    }
  }
  if(g.level<0)return
  for(const side of sides){
    const x=side*edge*.785
    g.box(x,.12,back+.25,edge*.41,9.23,.72,P.redBrick)
    g.box(x,9.35,back+.25,edge*.42,.43,.82,P.terracotta)
  }
}

function entrance(g,s){
  const {back}=s
  letters(g,'gym',0,5.69,42.468,4.44,1.34,P.gold)
  letters(g,'gymnasium',0,5.19,42.468,3.91,.377,P.paper)
  g.wall(-1.59,3.46,1.59,4.91,back+.25,P.clear,[0,0,3,1])
  for(const i of [-2,-1,1,2]){
    const x=i*1.65
    g.box(x,.71,back+.38,.109,3.86,.216,P.frame)
  }
  g.box(0,3.46,back+.39,6.85,.144,.217,P.steel)
  for(const sign of sides){
    g.wall(sign*1.59,.76,sign*15.94,4.91,back+.25,P.entryGlass,[0,0,9,2])
    g.box(sign*1.91,1.72,back+.49,.05,.88,.081,P.silver)
    g.box(sign*1.65,.71,back-.039,.12,2.79,.799,P.bronze)
    g.box(sign*8.04,4.836,41.27,3.73,.074,.18,P.light)
    g.box(sign*26.19,5.76,45.15,1.83,.08,.093,P.steel)
    g.box(sign*27,5.76,43.88,.093,.08,2.68,P.steel)
    for(const v of [42.57,43.88,45.15])g.box(sign*27,4.677,v,.084,1.11,.089,P.silver)
    if(g.level<2)continue
    g.wall(sign*25.42,4.731,sign*26.96,7.18,42.42,P.slate,[0,0,2,1])
    const dx=sign*18.74
    for(let j=0;j<=5;j++)g.box(dx+j*sign*1.31,.73+j*.793,45.058,.073,1.15,.078,P.silver)
    g.beam(dx,1.84,dx+6.55*sign,5.82,45.058,.091,.083,P.steel)
  }
}

function poolDoors(g,s){
  const v=s.back
  g.wall(-5.01,.015,5.01,3.66,v+.106,P.entryGlass,[0,0,6,2])
  g.box(0,3.654,v+.146,10.22,.173,.18,P.steel)
  g.box(0,4.572,v+.15,6.21,1.293,.16,P.cream)
  letters(g,'swimming',0,4.704,v+.262,3.16,1.04,P.indigo)
  for(let i=-3;i<=3;i++)g.box(i*1.67,.012,v+.167,.09,3.65,.116,P.frame)
  for(const sign of sides)g.box(sign*.133,1.16,v+.291,.043,.84,.072,P.silver)
}

export function gym(g,s){
  roof(g,s)
  bow(g,s,s.primary&&g.level>=0)
  bow(g.batch.facade(s,2),s)
  for(const i of [1,3]){
    const wall=g.batch.facade(s,i)
    const y=vaultHeight(s.r,s.h,s.edge)
    wall.wall(-s.back,-1,s.back,y,s.edge,P.redBrick)
    wall.wall(-s.back,.02,s.back,4.84,s.edge+.09,P.curtain,[0,0,36,2])
    wall.wall(-s.back,6.93,s.back,y-.58,s.edge+.12,P.frame)
    if(g.level<1)continue
    for(let j=-5;j<=5;j++)wall.box(j*7.11,-.42,s.edge+.17,.42,5.81,.51,P.buff)
  }
  if(!s.primary&&g.level>=0)poolDoors(g,s)
  if(s.primary&&g.level>=0){
    entrance(g,s)
    for(const sign of sides){
      const a=sign*18.51,b=sign*26.84
      g.quad(P.redBrick,[a,7.84,42.39],[b,7.84,42.39],[b,12.23,42.39],[a,7.84,42.39])
      g.quad(P.terracotta,[a,7.84,42.39],[b,12.23,42.39],[b,12.23,39.81],[a,7.84,39.81])
      g.box(b,7.79,41.09,.33,6.14,2.71,P.redBrick)
    }
  }
}

export function bollard(g){
  const n=g.level===2?9:5
  for(let i=0;i<6;i++){
    const a=i*PI/6,b=(i+1)*PI/6
    g.rod([0,.35+.31*cos(a),0],[0,.35+.31*cos(b),0],.31*sin(a),P.ivory,n,.31*sin(b),false)
  }
  g.box(0,-.19,0,.37,.33,.37,P.trim)
}
