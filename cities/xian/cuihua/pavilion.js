import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {eastRadius,railRadius,postRadius,side,corner} from './lookout.js'

const {abs,ceil}=Math
const wood=paint(0x733629,0,5)
const rim=paint(0x4b2923,0,5)
const stone=paint(0xaca69b,0,1)
const roof=paint(0x3d494e,0,14,.18)
const ridge=paint(0x545f60,0,1,.19)
const underside=paint(0x3e3024,0,5)
const bracket=paint(0x325952,0,5)
const edge=paint(0xb79961,0,5)
const brass=paint(0xbea164,0,0,.47)

function station(i,t,r,y){
  const [x,z]=corner(i,r),[a,b]=corner(i+1,r)
  return [x+(a-x)*t,y,z+(b-z)*t]
}

function plinth(f,i){
  const p=(r,y)=>station(i,0,r,y),q=(r,y)=>station(i,1,r,y)
  const mid=[0,0,0],r=eastRadius
  const a=p(r,0),b=q(r,0)
  f.quad(M.flags,mid,a,b,mid,[0,0,a[0],a[2],b[0],b[2],0,0])
  f.quad(M.wall,p(r,-16),q(r,-16),b,a,[0,-16,r,0],[.33,.33,.79,.79])
  if(f.level<0)return
  f.quad(stone,p(r+.063,-.311),q(r+.063,-.311),q(r+.063,0),p(r+.063,0))
  f.quad(stone,p(r+.063,0),q(r+.063,0),b,a)
  const post=(t,h)=>station(i,t,railRadius,h)
  const n=f.level===2?7:4
  for(const t of i===1?[.225,.775]:[.5,1]){
    f.rod(post(t,-.054),post(t,1.074),.093,wood,n)
    if(f.level===2)f.rod(post(t,1.07),post(t,1.16),.077,brass,n,.035)
  }
  for(const [t,u] of i===1?[[0,.225],[.775,1]]:[[0,1]]){
    f.rod(post(t,.94),post(u,.94),.062,rim,n,.062,false)
    if(f.level<1)continue
    for(const y of [.17,.72])f.rod(post(t,y),post(u,y),.049,wood,n,.049,false)
    const count=ceil((u-t)*18)
    for(let j=1;j<count;j++){
      const v=t+(u-t)*j/count
      f.rod(post(v,.17),post(v,.72),.028,wood,4,.028,false)
    }
  }
}

function frame(f,i,upper){
  const r=upper?1.95:postRadius,h=upper?6.51:3.83,start=upper?5.27:0
  const [x,z]=corner(i,r)
  const n=f.level===2?12:f.level>0?8:5
  const width=upper?.104:.195
  f.rod([x,start,z],[x,h,z],width,wood,n,width*.82,false)
  const pt=(t,y)=>station(i,t,r,y)
  f.rod(pt(0,h),pt(1,h),.166,rim,6,.166,false)
  f.rod(pt(0,h-.165),pt(1,h-.165),.096,bracket,4,.096,false)
  if(upper){
    const base=[0,start,0],a=station(i,0,2.231,start),b=station(i,1,2.231,start)
    f.quad(underside,base,a,b,base)
    f.quad(wood,a,b,[b[0],start+.249,b[2]],[a[0],start+.249,a[2]])
    f.rod(pt(0,start+.16),pt(1,start+.16),.09,stone,6,.09,false)
    f.rod(pt(0,h-.233),pt(1,h-.233),.067,stone,5,.067,false)
    if(f.level>0)for(const t of [.11,.89])f.rod(pt(t,start+.11),pt(t,h-.21),.039,stone,5,.039,false)
  }
  // Bracket arms carry both eaves beyond the column lines. Rafters
  // step up from the outer beam to the ring beneath the upper storey.
  const inner=corner(i,upper?.14:2.214),outer=corner(i,upper?2.823:4.058)
  const tie=[x,h+(upper?.62:.97),z]
  f.rod([x,h,z],tie,upper?.108:.172,rim,6)
  f.rod(tie,[inner[0],upper?9.18:5.35,inner[1]],.084,rim,6)
  f.rod(tie,[outer[0],upper?7.26:4.8,outer[1]],.091,bracket,5)
  if(!upper){
    const m=station(i,.5,r,h-.022)
    f.rod(m,station(i,.5,4.06,4.246),.072,rim,6)
  }
  if(f.level<1)return
  if(!upper){
    f.rod([x,.017,z],[x,.14,z],.286,stone,10,.262)
    f.rod([x,.14,z],[x,.273,z],.238,stone,10,.21)
  }
  for(const end of [0,1]){
    const mid=end?.78:.22
    f.rod(pt(end,h-.79),pt(mid,h-.184),.064,rim,6,.041,false)
  }
  f.box(x,h+.033,z,.436,.126,.437,bracket)
  f.box(x,h+.16,z,.685,.088,.315,edge)
  f.box(x,h+.247,z,.324,.092,.62,bracket)
  if(!upper&&f.level===2){
    const [a,b]=corner(i+.5,r*.85)
    f.rod([a,h-.16,b],[a,h-.327,b],.019,M.iron,5)
    f.rod([a,h-.327,b],[a,h-.597,b],.108,M.lamp,8,.136)
    f.rod([a,h-.597,b],[a,h-.642,b],.136,brass,8,.087)
  }
}

// Both pitches use the same hexagon. Retain the sweep of the hips
// at lake distance, resolving individual rolls and end caps up close.
function canopy(f,i,upper){
  const r=upper?2.98:4.27,m=upper?.12:2.12
  const h=upper?6.82:4.37,rise=upper?2.47:1.14
  const spans=f.level>=1?12:f.level>=0?6:3
  const rows=f.level>=1?7:3
  const at=(u,t,offset=0)=>station(i,u,m+(r-m)*t,h+rise*(1-t)**2+.571*abs(u*2-1)**3*t*t+offset)
  for(let j=0;j<rows;j++){
    const t=j/rows,v=(j+1)/rows
    for(let k=0;k<spans;k++){
      const a=k/spans,b=(k+1)/spans
      f.quad(roof,at(a,t),at(b,t),at(b,v),at(a,v),[a*r,t*r,b*r,v*r])
      if(f.level<0)continue
      f.quad(underside,at(a,t,-.154),at(b,t,-.154),at(b,v,-.154),at(a,v,-.154))
      if(j===rows-1){
        f.quad(ridge,at(a,1,-.154),at(b,1,-.154),at(b,1),at(a,1))
        if(f.level===2)f.rod(at(a,t,-.186),at(a,1,-.186),.034,wood,5)
      }
    }
    if(f.level>=0)f.rod(at(0,t,.064),at(0,v,.064),.096,ridge,6,.091,false)
  }
  if(f.level>0){
    const [x,z]=corner(i,r+.213)
    f.rod(at(0,.941,.052),[x,h+.854,z],.126,ridge,7,.034)
    const rolls=ceil(r/.157)
    for(let k=1;k<rolls;k++){
      const t=k/rolls
      f.rod(at(t,.947,.018),at(t,1.016,.018),.053,ridge,6,.048)
    }
  }
}

export function pavilion(f){
  for(let i=0;i<6;i++){
    plinth(f,i)
    for(const upper of [false,true]){
      frame(f,i,upper)
      canopy(f,i,upper)
    }
  }
  f.rod([0,9.04,0],[0,9.43,0],.26,ridge,10,.158)
  f.rod([0,9.43,0],[0,9.89,0],.115,brass,8,.023)
}
