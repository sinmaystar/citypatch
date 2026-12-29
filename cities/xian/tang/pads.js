import {paint} from '../heritage/finishes.js'
import {P} from './material.js'

const {sin,cos,PI}=Math
const green=paint(0x598443,.15)
const wax=paint(0x93ad58,.19)
const pink=paint(0xe78b9d,.53)

function leaf(g,x,y,z,r,a,side){
  const n=g.level<2?6:10
  const edge=t=>[x+r*cos(t),y+r*(.18+.107*sin(t*3.75)),z+r*sin(t)]
  for(let i=0;i<n;i+=2){
    const angle=k=>a+5.93*k/n
    const tint=side?P.leaf:green
    const a0=edge(angle(i)),a1=edge(angle(i+1)),a2=edge(angle(i+2))
    g.quad(tint,[x,y,z],a0,a1,a2)
    if(g.level===2)g.quad(wax,[x,y+.017,z],a0,edge(angle(i+.029)),[x,y+.016,z])
  }
}

export function pad(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  leaf(g,0,.017,0,p.r,.2,false)
  if(batch.level<1)return
  leaf(g,p.r,.037,p.r*.51,p.r*.67,.54,true)
  if(!p.blossom)return
  g.rod([0,0,0],[0,.41,0],.024,P.leaf,5,.018,false)
  for(let i=0;i<11;i++){
    const a=2*PI*i/11
    const point=(r,h,b=a)=>[r*cos(b),h,r*sin(b)]
    const y=i%2?.498:.546
    g.quad(i%2?pink:P.ivory,[0,.359,0],point(.141,.417,a-.56),
      point(.19,y),point(.136,.416,a+.56))
  }
  g.rod([0,.377,0],[0,.479,0],.056,P.ochre,7,.064)
}
