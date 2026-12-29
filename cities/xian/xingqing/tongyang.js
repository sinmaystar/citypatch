import {Masonry} from '../heritage/mesh.js'
import {hip,brackets,turned} from '../tang/carpentry.js'
import {P as timber,tangFinish} from '../tang/material.js'
import {P,lettering} from './finish.js'

const sides=[-1,1]

export function parkName(batch,s){
  const g=batch.facade(s)
  if(g.level<0)return
  g.box(0,4.36,8.65,5.55,1.62,.23,P.bronze)
  g.box(0,4.45,8.78,5.36,1.44,.1,P.ink)
  lettering(g,'park',0,4.54,8.86,4.97,1.21,P.foil)
  for(const sign of sides){
    const x=sign*11.97
    g.box(x,1.42,8.97,3.88,1.64,.44,P.granite)
    g.wall(x-1.82,1.56,x+1.82,2.95,9.202,P.teal)
    lettering(g,sign<0?'garden':'map',x,2.51,9.23,1.46,.31,P.white)
    if(g.level<2)continue
    for(let i=0;i<6;i++){
      const y=1.72+i*.117
      g.wall(x-1.56,y,x+1.25+.27*Math.sin(i),y+.033,9.22,P.ivory)
    }
    for(const u of [-1,1]){
      g.box(x+u*1.62,-.23,8.97,.16,1.65,.19,P.iron)
      g.box(x+u*1.62,-.24,8.97,.47,.58,.39,P.granite)
    }
  }
}

export function bench(batch,s){
  const g=batch.facade(s)
  if(g.level<2){
    g.box(0,.34,0,s.w,.139,s.d,P.oak)
    return
  }
  for(const sign of sides){
    g.box(sign*.82,-.21,0,.22,.58,.55,P.granite)
    g.box(sign*.82,.34,-.22,.057,.52,.061,P.iron)
    g.box(sign*.82,.624,0,.055,.059,.54,P.iron)
    g.box(sign*.82,.45,.23,.049,.18,.049,P.iron)
  }
  for(let i=-2;i<=2;i++)g.box(0,.372,i*.106,s.w,.067,.091,P.oak)
  for(let i=0;i<3;i++)g.box(0,.504+i*.131,-.154,s.w,.113,.06,P.oak)
}

function portal(batch,s){
  const g=batch.facade(s)
  for(const sign of sides){
    const x=sign*12
    g.box(x,-.51,3.53,5.94,5.81,6.75,timber.wall)
    g.box(x,-.51,3.53,6.1,1.06,6.88,timber.stone)
    if(g.level>=0){
      g.wall(x-2.17,1.19,x+2.17,3.74,6.92,timber.screen,[0,0,7,4])
      for(let i=-2;i<=2;i++)g.box(x+i*1.06,1.13,6.963,.131,2.67,.152,timber.umber)
    }
    for(const u of [3,9]){
      const x=u*sign
      g.box(x,-.38,2.12,.54,5.74,4.37,timber.beam)
      if(g.level<1)continue
      for(let i=0;i<6;i++){
        const y=.61+i*.7
        const a=sign>0?-1:1
        for(let j=0;j<6;j++){
          const v=.37+j*.699
          g.rod([x+.264*a,y,v],[x+.339*a,y,v],.081,timber.copper,4,.04,false)
        }
      }
      g.box(x,-.43,2.12,.72,.77,4.54,timber.stone)
    }
  }
  g.box(0,4.92,0,30.64,.52,15.73,timber.soffit)
  if(g.level<0)return
  for(const i of [0,2])brackets(batch.facade(s,i),30,7.12,5.59,5,true,3.7)
  for(let j=-2;j<=2;j++){
    g.box(j*6,5.37,0,5.67,.96,14.91,timber.umber)
    g.box(j*6,4.883,0,5.56,.06,14.41,timber.soffit)
  }
}

function wing(batch,s){
  const g=batch.facade(s),{w,d,eave,n}=s
  if(!n){
    g.box(0,-.82,0,w,eave+.8,d,timber.wall)
    if(g.level<0)return
    g.box(0,-.68,0,w+.17,1.13,d+.18,timber.stone)
    for(const side of [0,2,1,3]){
      const f=batch.facade(s,side)
      const a=f.frame.w-.81,v=f.frame.d*.5
      const count=Math.round(a/3.22)
      for(let i=0;i<count;i++){
        const u=a*((i+.5)/count-.5),b=a/count*.37
        f.wall(u-b,.94,u+b,2.81,v+.031,timber.screen,[0,0,3,3])
        if(g.level>0)f.box(u,.83,v+.11,2*b+.15,.129,.31,timber.umber)
      }
      f.box(0,3.53,v,a+.98,.51,.66,timber.beam)
    }
    return
  }
  g.box(0,eave-.97,0,w,.86,d,timber.umber)
  if(g.level<0)return
  g.floor(-w/2,-d/2,w/2,d/2,eave-.98,timber.soffit,[0,0,n*3,4])
  for(const i of [0,2])brackets(batch.facade(s,i),w-.82,d/2-.4,eave-.674,n)
}

export function tongyang(root,sites,level,u){
  const batch=new Masonry(level)
  for(const s of sites){
    if(s.kind!=='park')continue
    const g=batch.facade(s),{eave,h,posts,roof}=s
    const gate=s.n===5
    hip(batch,s,roof.a,roof.b,eave,h-eave,roof.run,roof.kick,true,!gate)
    if(gate)portal(batch,s)
    else wing(batch,s)
    for(const {u,v,r} of posts){
      if(level<0){
        g.box(u,-.54,v,r*2,eave+.54,r*2,timber.beam)
        continue
      }
      g.rod([u,-.34,v],[u,eave-.47,v],r,timber.column,level===2?8:5,r*.87,false)
      g.box(u,-.74,v,r*2.45,1.04,r*2.45,timber.stone)
      if(level===2)turned(g,u,.29,v,[[0,r*1.19],[.08,r],[.15,r*1.19],[.21,r]],timber.dark)
    }
  }
  if(!batch.used)return
  const mesh=batch.mesh(tangFinish(u))
  mesh.name='Xingqing Park'
  root.add(mesh)
}
