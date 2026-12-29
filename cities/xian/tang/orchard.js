import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {horse} from './bronze.js'
import {inscription,spill} from './carpentry.js'

const {sin,cos}=Math
const blossom=paint(0xffd3c7,.683,0,.063,15)
const branch=paint(0x604132,.168,10)

const glaze={
  coat:paint(0x974723,.829,0,.93,14),
  accent:paint(0x9b5625,1.13,0,.81,14),
  tack:paint(0x387851,.71,0,.9)
}

export function sancai(batch,p){
  const g=batch.facade(p)
  g.box(0,-.45,0,3.89,.717,7.49,P.dark)
  g.box(0,.248,0,3.42,.793,7.07,P.ink)
  g.box(0,1.03,0,3.63,.192,7.29,P.ochre)
  if(batch.level<0)return
  horse(batch,p,0,1.217,.11,2.1,.014,true,glaze)
  for(const i of [1,3]){
    const f=batch.facade(p,i)
    f.wall(-3.55,.226,3.55,.341,1.722,P.light)
    if(batch.level<1)continue
    inscription(f,'horse',0,.441,1.792,2.36,.434)
    spill(f,0,1.82,7.3,.96)
  }
}

function bough(g,x,y,z,r,a){
  const n=g.level===2?9:g.level===1?6:4
  for(let i=0;i<n;i++){
    const b=2.399*i+a,u=cos(b),v=sin(b)
    const altitude=.43*sin(i*2.97+a*1.716)
    const w=r*(.761+.119*cos(i*2.03))
    const point=(s,t)=>[x+r*.47*u+w*(s*v+t*u*.51),y+r*(altitude+.63*t),
      z+r*.47*v+w*(-s*u+t*v*.51)]
    g.quad(blossom,point(-1,-1),point(1,-1),point(1,1),point(-1,1),
      [0,0,1,1],[.58,.61,1,.92])
    if(g.level===2&&i%3===1){
      const tip=point(.24,.63)
      g.rod([x,y-.33,z],tip,.021,branch,3,.006,false)
    }
  }
}

export function apricot(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  const h=p.h
  const first=[.076,h*.254,.104],fork=[-.198,h*.46,.069]
  g.rod([0,-.16,0],first,.146,branch,6,.131,false)
  g.rod(first,fork,.133,branch,6,.087,false)
  const n=batch.level===2?8:5
  for(let i=0;i<n;i++){
    const a=i*2.378
    const r=(1-i/(n*1.6))*h*.49
    const x=r*cos(a),z=r*sin(a),y=(.62+.344*i/(n-1))*h
    const knot=[x*.66,y-.784,z*.64]
    g.rod(i%2?first:fork,knot,.086,branch,4,.05,false)
    g.rod(knot,[x,y,z],.063,branch,4,.014,false)
    if(batch.level===2){
      for(const sign of [-1,1]){
        const u=x-.814*sin(a)*sign,v=z+.814*cos(a)*sign
        const height=y-.136*sign
        g.rod(knot,[u,height,v],.039,branch,4,.01,false)
        bough(g,u,height,v,.642+.092*cos(i*7.316),a)
      }
    }
    bough(g,x,y+.2,z,batch.level===2?.97:1.51,a)
  }
}
