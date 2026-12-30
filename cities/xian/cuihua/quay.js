import {buoy} from './boats.js'
import {overhang} from './willow.js'
import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const {atan2,hypot,round}=Math
const worn=paint(0x777668,0,15)
const bollard=paint(0x827668,0,1)
const mud=paint(0x4d4736,0,1)
const chain=paint(0x8c877b,0,0,.91)

function guard(f,i,a,b){
  const [x,z]=a,[u,v]=b,dx=u-x,dz=v-z,d=hypot(dx,dz)
  const n=round(d/1.97),c=.13*dx/d,s=.13*dz/d
  const at=(t,h)=>[x+t*dx-s,h,z+t*dz+c]
  const post=t=>{
    f.rod(at(t,-.15),at(t,.88),.085,bollard,8,.075)
    if(f.level<2)return
    f.rod(at(t,.874),at(t,.926),.09,bollard,8,.053)
    f.rod(at(t,.78),at(t,.83),.082,M.iron,8)
  }
  for(let j=0;j<n;j++){
    post(j/n)
    const m=f.level===2?8:3
    const rope=k=>at((j+k/m)/n,.801-.179*(1-(2*k/m-1)**2))
    for(let k=0;k<m;k++)f.rod(rope(k),rope(k+1),.013,chain,4,.013,false)
  }
  if(i===2){
    post(1)
    const [x,y,z]=at(1/n,.651)
    f.rod([x,.896,z],[x+s,.896,z-c],.017,M.iron)
    buoy(f,x+s,y,z-c,.263,atan2(dz,dx))
  }
}

export function quay(f,{ring,roots}){
  f.quad(M.flags,...ring.map(([x,z])=>[x,0,z]),ring.flat())
  for(let i=0;i<4;i++){
    const a=ring[i],b=ring[(i+1)%4],[x,z]=a,[u,v]=b,d=hypot(u-x,v-z)
    f.quad(worn,[x,-6,z],[u,-6,v],[u,0,v],[x,0,z],[0,-6,d,0],[.21,.21,.73,.73])
    if(f.level<0||!i||i===3)continue
    const c=.18*(u-x)/d,s=.18*(v-z)/d
    f.quad(M.nosing,[x,.008,z],[u,.008,v],[u-s,.008,v+c],[x-s,.008,z+c])
    guard(f,i,a,b)
  }
  if(f.level<1)return
  overhang(f,roots[1])
  for(const [x,z] of roots){
    f.rod([x,-.06,z],[x,.088,z],.98,M.concrete,12)
    f.rod([x,.088,z],[x,.116,z],.841,mud,12)
  }
}
