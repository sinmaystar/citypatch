import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {ceramic} from './ceramics.js'
import {spill} from './carpentry.js'

const {PI,sin,cos}=Math
const brass=paint(0xa68655,.67,0,.68)
const plaster=paint(0xd6c3a1,.662,9,.134)
const walnut=paint(0x584234,.244,10,.2)
const linen=paint(0xc9b79e,.759,0,.156)
const light=paint(0xffe1b4,3.21)
const bronze=paint(0x755b3c,1.013,8,.627)
const relief=paint(0xb69662,1.572,8,.696)
const sides=[-1,1]

function mirror(g){
  const n=g.level>1?40:16
  const point=(i,r,z)=>[r*cos(i),1.872+r*sin(i),z]
  for(const s of sides)g.box(s*.204,1.15,-.11,.046,.68,.07,brass)
  g.rod([0,1.872,-.091],[0,1.872,.011],.637,bronze,n)
  g.rod([0,1.872,.011],[0,1.872,.061],.11,relief,12,.061)
  if(g.level<2)return
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    for(const [r,t] of [[.148,.191],[.488,.509],[.561,.633]]){
      const tip=v=>t-(r<.56?.022:.054)*cos(v*8)
      g.quad(relief,point(a,r,.029),point(a,tip(a),.033),point(b,tip(b),.033),point(b,r,.029))
    }
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4
    g.quad(brass,point(a,.193,.018),point(a+.324,.372,.061),point(a,.493,.021),point(a-.324,.372,.061))
    g.rod(point(a,.347,.041),point(a,.347,.072),.051,relief,7,.032)
  }
}

function display(g,item){
  const {w,d,style}=item
  g.box(0,-.049,0,w-.149,.252,d-.146,P.ink)
  g.box(0,.197,0,w-.061,.817,d-.091,walnut)
  g.box(0,.961,0,w,.063,d,brass)
  g.box(0,1.023,0,w-.082,.138,d-.055,linen)
  if(g.level===0)return
  if(style==='mirror')mirror(g)
  else ceramic(g,style,false)
  if(g.level<2)return
  const text={cup:'winecup',horse:'horse',ewer:'ewer',mirror:'mirror'}[style]
  for(const s of sides){
    const z=d*.5*s
    g.box(0,.266,z-.036*s,w-.153,.031,.031,brass)
    for(const side of sides)g.box(side*(w*.5-.14),.246,z-.036*s,.033,.696,.03,brass)
    g.wall(-.421*s,.51,.421*s,.876,z,board(text,1.441))
  }
}

export function exhibits(g){
  const {site}=g.frame
  const {lobby:{bays,pitch,front,back,cases,height}}=site
  const w=site.w*.5
  const y=(u,v)=>height(...g.batch.district.point(site,u,v))-site.y
  g.floor(-w,back,w,front,3.81,P.soffit,[0,0,21,7])
  g.wall(-w,-.48,w,3.81,back,plaster)
  for(const s of sides){
    const x=(w-.338)*s
    g.quad(walnut,[x,-.42,front],[x,-.42,back],[x,3.81,back],[x,3.81,front])
    g.wall(x,-.47,w*s,3.81,front,plaster)
  }
  for(const {u} of bays){
    const a=u-pitch*.5,b=u+pitch*.5
    g.quad(P.flag,[a,y(a,front),front],[b,y(b,front),front],
      [b,y(b,back),back],[a,y(a,back),back],[.494,.109,.754,.078])
    if(g.level<1)continue
    g.box(a,3.458,(front+back)*.5,.119,.36,front-back,walnut)
    g.box(a,-.296,back+.081,.16,3.844,.233,walnut)
    g.wall(a+.21,.223,b-.21,3.419,back+.022,u===0?P.jade:P.screen,[0,0,3,1])
    g.wall(a+.18,3.409,b-.18,3.475,back+.083,light)
    for(const v of [back+2.05,front-1.101]){
      g.box(u,3.652,v,pitch-.4,.166,.181,P.black)
      g.box(u,3.64,v,2.253,.024,.113,light)
    }
  }
  for(const item of cases){
    const {u,v}=item,[x,z]=g.batch.district.point(site,u,v)
    const f=g.batch.facade({x,z,y:height(x,z),angle:site.angle})
    display(f,item)
    if(g.level===2&&v<back+2)spill(f,0,1.41,5.3,.734)
  }
}
