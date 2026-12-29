import {P,mark} from './finish.js'
import {bay,span} from './layout.js'

const {abs,round,ceil}=Math

function frame(g,x,z,w,h,y=0){
  if(g.level<1)return
  g.box(x,y+h,z,w+.18,.13,.19,P.iron)
  g.box(x,y-.11,z,w+.22,.13,.27,P.cement)
  for(const dir of [-1,1])g.box(x+dir*(w+.09)/2,y,z,.135,h,.185,P.iron)
  if(g.level<2)return
  for(const dir of [-1,1])g.box(x+dir*w/6,y,z-.066,.074,h,.091,P.steel)
  g.box(x,y+h*.71,z-.072,w,.084,.13,P.iron)
}

function opening(g,x,z,half,high,top,eave){
  g.box(x,high,z-.12,half*2,eave-high,.45,P.grey)
  for(const sign of [-1,1]){
    g.box(x+sign*(half-.112),-.1,z-.08,.246,high+.3,.51,P.base)
    g.box(x+sign*(half-.226),0,z-.26,.052,high,.12,P.dark)
    g.box(x+sign*(half+.614),.04,z+.103,1.42,high-.12,.165,P.patina)
    if(g.level<1)continue
    g.box(x+sign*(half+.6),1.67,z+.19,1.16,2.23,.027,P.glass)
    g.wall(x+sign*(half+.6)-.58,1.67,x+sign*(half+.6)+.58,3.89,z+.22,P.glass,[0,0,4,7])
    if(g.level<2)continue
    g.box(x+sign*(half+.04),1.12,z+.28,.038,.46,.058,P.zinc)
    g.box(x+sign*(half+.58),.64,z+.2,1.24,.064,.038,P.iron)
    g.box(x+sign*(half+.58),.149,z+.2,1.24,.79,.038,P.verdigris)
    for(let j=0;j<3;j++)g.box(x+sign*(half+1.25),.58+j*1.54,z+.22,.21,.087,.09,P.steel)
  }
  g.box(x,high,z+.149,half*2+3.6,.21,.29,P.iron)
  g.box(x,high-.04,z-.36,half*2+.29,.29,.19,P.base)
  if(top){
    g.box(x,high+.17,z+1.16,half*2+2.14,.168,2.86,P.steel)
    g.box(x,high+.01,z+2.57,half*2+2.17,.21,.097,P.rust)
    for(const dir of [-1,1]){
      g.rod([x+dir*2.84,high+.32,z+2.34],[x+dir*2.84,eave-.33,z],.043,P.iron)
      g.box(x+dir*1.64,high+.094,z+1.84,1.23,.094,.14,P.strip)
    }
  }
  if(g.level<0)return
  g.box(x,high+.43,z+.158,4.22,1.13,.16,P.dark)
  mark(g,top?'printing':'hall',x,high+.572,z+.244,top?3.47:1.76,.82)
  g.box(x,high+.43,z-.39,1.5,.54,.11,P.patina)
  mark(g,'exit',x,high+.51,z-.46,-1.03,.38)
}

function pipes(g,x,z,h,p=P.oxide){
  g.rod([x,0,z+.27],[x,h-.49,z+.27],.123,p,7,.123,false)
  g.rod([x,h-.49,z+.27],[x,h,z],.123,p,7)
  if(g.level<2)return
  for(let j=.6;j<h-.4;j+=2.48){
    g.rod([x,j,z+.27],[x,j+.071,z+.27],.159,P.dark,7)
    g.box(x,j,z+.115,.321,.069,.244,P.iron)
  }
}

function bays(g,z,w,eave,n,door,brick){
  const pitch=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-w/2
    const tone=i%5===2?P.brick:brick
    if(i===door){
      opening(g,x,z,2.05,4.35,false,eave)
      for(const dir of [-1,1]){
        const q=pitch/2-2.05
        g.box(x+dir*(2.05+q*.5),-.24,z-.18,q,eave+.24,.4,tone)
      }
      continue
    }
    if(g.level<0){
      g.wall(x-pitch/2,-4,x+pitch/2,eave,z,tone)
      continue
    }
    const a=x-pitch/2,b=a+pitch
    const r=pitch*.344
    const shutter=(i+1)%6===0
    const sill=shutter?.07:1.21,lintel=eave-(shutter?1.28:.94)
    g.wall(a,-3.82,b,sill,z,tone)
    g.wall(a,sill,x-r,lintel,z,tone)
    g.wall(x+r,sill,b,lintel,z,tone)
    g.wall(a,lintel,b,eave,z,tone)
    g.wall(a,-3.91,b,.51,z+.022,P.base)
    g.wall(x-r-.12,sill-.07,x+r+.12,lintel+.12,z-.127,
      shutter?P.soot:i%5?P.glass:P.milk,[i*9,0,i*9+9,8],[.8,.8,.63,.63])
    if(g.level>0){
      g.box(a+.14,-3.8,z+.069,.341,eave+3.84,.29,P.cement)
      g.box(a+.14,-3.81,z+.09,.468,4.77,.36,P.base)
      frame(g,x,z-.02,r*2,lintel-sill,sill)
      if(i%4===0)pipes(g,a+.23,z+.13,eave)
      if(shutter){
        g.box(x,lintel,z+.1,2*r+.48,.43,.51,P.steel)
        g.box(x,.12,z-.06,.022,lintel-.12,.13,P.steel)
        for(const sign of [-1,1])g.box(x+sign*(r+.11),0,z+.18,.25,.79,.29,P.ochre)
      }
    }else{
      g.wall(x-r-.16,sill-.08,x+r+.16,lintel+.16,z-.151,P.dark)
    }
  }
  g.box(0,eave-.21,z+.08,w+.24,.35,.38,P.cement)
}

function gables(batch,s,side){
  const g=batch.facade(s,side),{eave,ridge,d,w}=s
  const dir=side===1?1:-1,z=w/2
  for(let j=0;j<8;j++){
    const x=(j-3.5)*span*dir,l=x-span/2,r=x+span/2
    const high=x-dir*span/2,low=x+dir*span/2
    g.quad(P.grey,[high,eave,z],[low,eave,z],[high,ridge,z],[high,ridge,z])
    g.beam(high,eave+(ridge-eave)-.27,low,eave-.27,z+.065,.29,.32,P.base)
    if(g.level>0){
      g.box(high+dir*.14,eave-.3,z+.02,.32,ridge-eave+.26,.39,P.cement)
      const vent=high+dir*2.38
      g.wall(vent-1,eave+.48,vent+1,eave+2.16,z+.027,P.milk,[0,0,4,4])
      frame(g,vent,z+.092,2,1.68,eave+.48)
    }
    if(j===4){
      opening(g,x,z,2.52,4.94,true,eave)
      const b=span/2-2.52
      for(const sign of [-1,1])g.box(x+sign*(2.52+b/2),-.32,z-.21,b,eave+.32,.46,P.grey)
    }else{
      g.box(x,-.54,z-.277,span,eave+.54,.44,j===1||j===6?P.brick:P.grey)
      if(g.level<0)continue
      g.wall(l,-.54,r,.81,z+.015,P.base)
      for(let k=-1;k<=1;k++){
        const a=x+k*3.45
        const y=j===3?2.44:1.39
        g.wall(a-1.5,y,a+1.5,6.37,z-.028,(j+k)%4?P.glass:P.milk,[k*7,j*8,k*7+7,j*8+8])
        frame(g,a,z+.052,3,6.37-y,y)
      }
    }
    if(g.level>=0){
      g.box(l+.128,-.62,z+.092,.385,eave+.86,.41,P.cement)
      if(j%2===0&&g.level>0)pipes(g,l+.19,z+.193,eave,P.steel)
    }
  }
  g.box(d/2-.128,-.62,z+.091,.385,eave+.86,.41,P.cement)
  g.box(0,eave-.17,z+.024,d+.46,.248,.42,P.cement)
}

function northLights(g,s){
  const {w,d,ridge,eave}=s,a=w/2
  for(let j=0;j<8;j++){
    const z=j*span-d/2
    g.quad(P.slate,[-a-.27,eave,z+span],[a+.27,eave,z+span],[a+.27,ridge,z],[-a-.27,ridge,z])
    g.wall(-a,eave,a,ridge,z,P.light,[0,j*7,24*12,j*7+7])
    if(g.level<0)continue
    g.box(0,ridge-.135,z-.022,w+.57,.218,.374,P.steel)
    g.box(0,eave-.121,z,w+.42,.374,.351,P.base)
    g.box(0,eave+2.03,z,w,.123,.152,P.iron)
    if(g.level<1)continue
    for(let i=0;i<=24;i++){
      const x=(i-12)*bay
      g.box(x,eave-.037,z,.188,ridge-eave,.234,P.steel)
      g.quad(P.base,[x-.087,eave+.034,z+span],[x+.087,eave+.034,z+span],
        [x+.087,ridge+.034,z],[x-.087,ridge+.034,z])
    }
    if(j%2!==1)continue
    for(let i=0;i<6;i++){
      const x=(i-2.5)*bay*4
      if(i===2&&j===3)continue
      g.rod([x,eave+1.01,z+7.82],[x,eave+2.51,z+7.82],.391,P.steel,8)
      g.rod([x,eave+2.51,z+7.82],[x,eave+2.867,z+7.82],.54,P.zinc,8,.19)
    }
  }
}

export function mill(batch,s){
  const {w,d,eave}=s
  northLights(batch.facade(s),s)
  for(const i of [1,3])gables(batch,s,i)
  for(const i of [0,2])bays(batch.facade(s,i),d/2,w,eave,24,i===0?11:12,P.grey)
}

export function shed(batch,s){
  const {w,d,eave,ridge}=s
  for(const i of [0,2]){
    const g=batch.facade(s,i),x=w/2+.18,z=d/2+.16
    g.quad(P.membrane,[-x,eave,z],[x,eave,z],[x,ridge,0],[-x,ridge,0])
    bays(g,d/2,w,eave,Math.max(2,round(w/6.12)),-1,P.brick)
    if(g.level>0){
      g.box(0,ridge-.12,0,w+.55,.22,.47,P.steel)
      for(let j=0;j<ceil(w/21);j++){
        const a=j*21-w/2+3.8
        if(abs(a)>w/2-1.43)break
        g.box(a,eave-.54,z+.12,2.52,.37,.23,P.dark)
        g.box(a,eave-.53,z+.258,1.39,.13,.06,P.lamp)
      }
    }
  }
  for(const i of [1,3]){
    const g=batch.facade(s,i),z=w/2
    g.wall(-d/2,-4,d/2,eave,z,P.red)
    g.quad(P.red,[-d/2,eave,z],[d/2,eave,z],[0,ridge,z],[0,ridge,z])
    if(g.level<0)continue
    for(const dir of [-1,1]){
      g.beam(0,ridge-.19,dir*d/2,eave-.19,z,.28,.66,P.cement)
      g.wall(dir*d*.244-1.6,1.5,dir*d*.244+1.6,eave-.44,z+.013,P.milk,[0,0,7,8])
      frame(g,dir*d*.244,z+.071,3.2,eave-1.94,1.5)
    }
    g.box(0,-1.8,z+.072,4.3,6,.132,P.soot)
    g.box(0,4.08,z+.163,4.53,.41,.34,P.steel)
    g.box(0,4.51,z+.11,3.4,.82,.17,P.dark)
    mark(g,'dyeing',0,4.63,z+.203,2.73,.57)
  }
}
