import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {lanternPost} from './crossing.js'
import {turned} from './carpentry.js'

const {sin,cos,PI}=Math
const sides=[-1,1]
const flag=paint(0xaaa398,.121,1,.319)
const granite=paint(0xac9e8a,.213,9,.317)
const cool=paint(0x877c6f,.158,9,.218)
const sill=paint(0xbab4ab,.281,9,.163)
const shade=paint(0x676055,.104,9,.133)
const lamp=paint(0xf4cd99,1.761,0,.233)
const stones=[0x8d8479,0x989083,0x938879,0xb3a18b,0x938773].map(c=>paint(c,.313,9,.218,24))

// Each barrel has two rib faces, an inner lining and alternating stones.
// Shape the opening independently of deck pitch. The sloping spandrel
// above it follows the same mitred end planes as the walking surface.
export function humpback(batch,p){
  const {d,w,rise,start,end,arch,bay,last}=p
  const g=batch.facade(p)
  const r=w*.5
  const point=(x,t,dy)=>[x,rise*t+dy,(t-.5)*d+x*(start+(end-start)*t)]
  const water=arch.water-p.y
  const spring=water-.127
  const riseY=rise*.5-spring-.661
  g.quad(flag,point(-r,0,0),point(r,0,0),point(r,1,0),point(-r,1,0),[.276,.21,.336,.421])
  if(bay===0||last){
    const t=bay===0?0:1
    g.quad(granite,point(-r,t,-.71),point(r,t,-.71),point(r,t,0),point(-r,t,0))
  }
  const n=g.level===2?21:g.level>0?13:g.level===0?9:5
  const arc=(x,i,k)=>{
    const a=i*PI/n
    return [x,spring+(riseY+k)*sin(a),-(d*.418+k)*cos(a)]
  }
  const top=(x,z)=>[x,rise*(z+d*.5-x*start)/(d+x*(end-start)),z]
  for(let i=0;i<n;i++){
    g.quad(shade,arc(-r,i,0),arc(r,i,0),arc(r,i+1,0),arc(-r,i+1,0))
    for(const s of sides){
      const x=r*s,a=arc(x,i,0),b=arc(x,i+1,0)
      g.quad(granite,a,b,top(x,b[2]),top(x,a[2]),undefined,[.387,.41,.91,.918])
      if(g.level<0)continue
      const u=x+s*.056
      const edge=j=>arc(u,j,j===n/2-.5||j===n/2+.5?.413:.326)
      g.quad(stones[(i*7+bay*3)%5],arc(u,i,-.012),arc(u,i+1,-.012),edge(i+1),edge(i))
      if(g.level<2)continue
      const k=u+s*.014
      g.quad(shade,arc(k,i,.007),arc(k,i+.046,.007),arc(k,i+.046,.327),arc(k,i,.327))
      g.quad(lamp,arc(k,i,.236),arc(k,i+1,.236),arc(k,i+1,.267),arc(k,i,.267))
    }
  }
  for(const s of sides){
    const x=r*s
    for(const t of [0,1]){
      const a=point(x,t,0),b=arc(x,t*n,0)
      g.quad(granite,a,top(x,b[2]),[x,water-.596,b[2]],[x,water-.596,a[2]])
    }
    const post=point(s*(r-.136),0,0)
    const ridge=(x,y,h,mat)=>g.quad(mat,point(x,0,y),point(x,1,y),point(x,1,y+h),point(x,0,y+h))
    ridge(x+s*.027,-.228,.214,sill)
    if(g.level<0)continue
    ridge(x+s*.037,-.19,.039,lamp)
    const columns=g.level===2?6:3
    const hand=(y,width,height,m)=>{
      const a=post[0]-width*.5,b=a+width
      ridge(a,y,height,m)
      ridge(b,y,height,m)
      g.quad(m,point(a,0,y+height),point(b,0,y+height),point(b,1,y+height),point(a,1,y+height))
    }
    hand(.087,.166,.174,granite)
    hand(.909,.174,.163,sill)
    for(let i=0;i<=columns;i++){
      if(i===columns&&!last)continue
      const t=i/columns
      const [x,y,z]=point(post[0],t,0)
      g.box(x,y-.086,z,.243,1.239,.243,granite)
      if(i===0||i===columns){
        lanternPost(g,x,z,bay%3===0||i===columns,y)
      }else if(g.level>0){
        g.box(x,y+1.119,z,.266,.094,.266,cool)
        if(g.level===2)turned(g,x,y+1.191,z,[[0,.071],[.07,.105],[.226,.031]],sill,6)
      }
      if(g.level<1||i===columns)continue
      for(const u of [-.25,0,.25]){
        const [a,b,c]=point(x,t+(u+.5)/columns,0)
        g.box(a,b+.18,c,.118,.784,.121,granite)
      }
    }
    if(g.level>=1)hand(.476,.133,.136,sill)
  }
  if(g.level<0)return
  for(const t of last?[0,1]:[0]){
    const k=t*rise-water
    g.box(0,water-2.281,d*(t-.5),w-.17,k+1.981,1.744,cool)
    for(const s of sides){
      const dx=s*(r-.087)
      g.rod([dx,water-2.381,d*(t-.5)],[dx,water+.146,d*(t-.5)],.923,shade,7,.863)
      g.rod([dx,water+.11,d*(t-.5)],[dx,water+.561,d*(t-.5)],.862,cool,7,.721)
      const y=water+.516,z=d*(t-.5)
      if(rise*t-y>.46)g.rod([dx,y,z],[dx,t*rise-.38,z],.703,granite,7,.138)
    }
  }
}
