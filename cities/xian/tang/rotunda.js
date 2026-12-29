import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned,spill,lantern} from './carpentry.js'

const {sin,cos,PI}=Math
const tau=2*PI
const blue=paint(0x3d4650,.198,2,.499)
const cedar=paint(0x79322b,.619,10,.186)
const cap=paint(0x394046,.314,9,.298)
const drip=paint(0xc1a876,1.21,3,.16)
const ash=paint(0xa39984,.115,9,.146)

function roofing(g,n){
  const rings=[[8.141,5.184],[7.613,5.23],[5.621,5.56],[3.48,6.14],
    [2.09,6.68],[.916,7.426],[.47,7.891]]
  const at=(i,j,h=0)=>{
    const [r,y]=rings[j],a=i*tau/n
    return [r*cos(a),y+h,r*sin(a)]
  }
  const fine=g.level===2
  for(let i=0;i<n;i++){
    for(let j=1;j<rings.length;j++){
      const a=at(i,j-1),b=at(i+1,j-1),c=at(i+1,j),d=at(i,j)
      g.quad(blue,a,b,c,d,[i*192/n,j*7,(i+1)*192/n,j*7+7])
      if(fine&&i%6===0)g.rod(a,d,.083,P.ochre,5,.083,false)
    }
    if(g.level<0)continue
    g.quad(cedar,at(i,0,-.358),at(i+1,0,-.358),at(i+1,0),at(i,0))
    g.quad(P.soffit,at(i,0,-.358),at(i+1,0,-.358),at(i+1,3,-1.31),at(i,3,-1.31),
      [i*128/n,0,(i+1)*128/n,6])
    if(g.level<1)continue
    g.quad(drip,at(i,0,.022),at(i+1,0,.022),at(i+1,0,-.162),at(i,0,-.162),
      [i*192/n,0,(i+1)*192/n,1])
    g.rod(at(i,0,-.306),at(i+1,0,-.306),.048,P.strip,4,.048,false)
  }
  turned(g,0,7.691,0,[[0,.576],[.221,.547],[.266,.224],[.47,.341],[.794,.038]],P.copper,12)
}

export function rotunda(batch,p){
  const {level}=batch
  const g=batch.facade(p)
  const n=level===2?48:level===1?32:16
  roofing(g,n)
  const ground=(i,t,lift=0)=>{
    const a=tau*i/n,r=t*p.r
    const x=r*cos(a),z=r*sin(a)
    return [x,p.height(x+p.x,z+p.z)-p.y+lift,z]
  }
  for(let i=0;i<n;i++){
    for(const [l,r,m] of [[0,.81,P.stone],[.81,.884,cap],[.884,1,ash]]){
      g.quad(m,ground(i,l),ground(i+1,l),ground(i+1,r),ground(i,r))
    }
    g.quad(cap,ground(i,1,-.192),ground(i+1,1,-.192),ground(i+1,1),ground(i,1))
  }
  for(const [i,[x,z]] of p.columns.entries()){
    const [u,v]=p.columns[(i+1)%8]
    g.rod([x,-.309,z],[x,4.617,z],.197,cedar,level===2?9:5,.169,false)
    if(level<0)continue
    g.rod([x,4.388,z],[u,4.388,v],.231,cedar,4,.239,false)
    if(level===0)continue
    const y=p.height(p.x+x,p.z+z)-p.y
    turned(g,x,y,z,[[-.05,.324],[.137,.321],[.249,.243],[.299,.229]],ash)
    g.rod([x,4.346,z],[0,4.637,0],.117,P.chestnut,4,.221,false)
    g.rod([x,4.6,z],[u,4.6,v],.143,P.copper,4,.143,false)
    g.box(x,4.012,z,.451,.363,.438,P.green)
    const a=(x+u)*.519,b=(z+v)*.519
    g.rod([a,3.723,b],[a,4.679,b],.026,P.ink,4,.027,false)
    lantern(g,a,3.498,b,.394,true)
    if(level===2){
      for(const s of [-1,1]){
        g.rod([x,3.76,z],[x+.314*s*z,4.497,z-.314*s*x],.123,P.copper,4,.095,false)
      }
    }
  }
  if(level<0)return
  turned(g,0,4.614,0,[[0,1.317],[.066,3.158],[.281,3.897]],cedar,n)
  g.rod([0,4.447,0],[0,4.632,0],1.39,P.bloom,16,1.42)
  spill(g,0,0,9.16,1.016)
}
