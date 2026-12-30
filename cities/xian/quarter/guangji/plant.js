import {paint} from '../../heritage/finishes.js'
import {turn} from '../../zhonglou/architecture.js'
import {west,paper} from '../print.js'

// The two long runs of equipment sit on the narrow west flat roof.
// Set the collision base at roof level to leave the arcades beneath
// them usable even when a camera is high above the traffic.
export function plant(q,y,h){
  const units=[]
  function add(x,z,angle,w,d,rise,fans=0){
    const unit={x,z,y,angle,w,d,rise,fans}
    units.push(unit)
    q.block(unit,0,0,w,d,h+rise,h)
  }
  for(const x of [-814.1,-811.65])add(x,-97.2,Math.PI/2,4.43,.743,1.27,5)
  add(-812.89,-87.6,Math.PI/2,2.79,1.88,2.05)
  add(-802.33,-121.2,0,4.6,2.32,2.67)
  add(-794.09,-123.17,0,2.75,.753,1.193,3)
  add(-775.8,-98.9,-Math.PI/2,2.83,1.667,2.05)
  return units
}

const brick=paint(0xb6aba0,.185,paper.brick,.145)
const skirt=paint(0x7d736a,.133,west.stucco,.273)
const steel=paint(0xa5a7a5,.189,0,.374)
const fins=paint(0x515557,.162,paper.shutter,.415)
const door=paint(0x525254,.133,0,.316)
const wheel=paint(0x26272a,.116,0,.436)
const white=paint(0xdcd8c9,.213,0,.353)

function casework(g,near,w,d,h,t,n){
  g.box(0,h,0,2*w,.169,2*d,skirt)
  for(let i=0;i<n;i++){
    const x=(2*i+1-n)*w/n,r=w/n-.096
    g.box(x,h+.15,0,2*r,t-h-.15,2*d,white)
    if(!near)continue
    const u=turn(near,x,0)
    for(const s of [-1,1]){
      const a=turn(u,0,0,s<0?Math.PI:0)
      a.wall(-r+.059,h+.253,r-.218,t-.091,d+.012,fins)
    }
    u.rod([0,t,0],[0,t+.026,0],.573,steel,12)
    u.rod([0,t+.027,0],[0,t+.031,0],.515,wheel,12)
    for(let j=0;j<4;j++)turn(u,0,0,j*Math.PI/4).floor(-.51,-.018,.51,.018,t+.044,steel)
    u.rod([0,t+.038,0],[0,t+.063,0],.137,door,8)
  }
}

export function plantRoom(batch,unit,h,detail){
  const {x,z,w,d,rise,fans}=unit,t=h+rise
  const g=batch.facade(unit),near=detail?.(x,z).facade(unit)
  if(fans)return casework(g,near,w,d,h,t,fans)
  g.box(0,h,0,w*2,t-h-.134,2*d,brick)
  g.box(0,t-.139,0,w*2+.17,.139,2*d+.17,skirt)
  if(batch.level<1)return
  g.wall(-w+.503,h,-w+1.586,t-.228,d+.015,door)
  g.wall(.22,h+.757,w-.394,t-.39,d+.013,fins)
  if(!near)return
  near.box(-w+1.416,h+.762,d+.059,.064,.361,.089,white)
  near.box(-w+1.07,t-.298,d+.281,1.6,.067,.657,steel)
  for(let j=-3;j<=3;j++)near.box(j*.287*w,t,-.011,.054,.046,d*2,steel)
  near.box(.82,h+.676,d+.083,w-.46,.074,.211,steel)
}
