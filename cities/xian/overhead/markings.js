import {CityKit} from '../../../src/models/structures/kit.js'
import {bitumen} from '../render/finishes.js'
import {position} from './survey.js'

const {ceil,min,max,abs}=Math
const white=0xe3e0d4,yellow=0xd6ab42

function road(k,q,data,detail){
  function at(u,z,h=.041){
    const [x,v]=position(q,u,z)
    return [x,max(data.grade(x,v),data.land(x,v))+h,v]
  }
  function paint(color,x,a,z,u,b,v,h=.097){
    const p=at(x,z,h),s=at(x+a,z,h),t=at(u+b,v,h),r=at(u,v,h)
    if(v>z)k.face(color,p,r,t,s)
    else k.face(color,p,s,t,r)
  }
  const {strips,outer}=q.plaza,half=q.d*.5
  for(const {rows,sign} of strips){
    const {a:left,b:right}=rows[0]
    const slots=q.lanes.filter(u=>u>=left&&u<right)
    const n=max(2,ceil((right-left)/(detail?2.88:5.81)))
    for(let i=1;i<rows.length;i++){
      const p=rows[i-1],r=rows[i]
      const width=p.b-p.a,run=r.b-r.a
      for(let j=0;j<n;j++){
        paint(0x515256,p.a+j*width/n,width/n,p.z,r.a+j*run/n,run/n,r.z,.042)
      }
      if(!detail)continue
      for(const side of [0,1]){
        const a=side?p.b:p.a,b=side?r.b:r.a
        const inset=side?-.49:.268
        const exterior=abs((side?right:left))>outer-.16
        paint(exterior?white:yellow,a+inset,.19,p.z,b+inset,.19,r.z)
        if(!exterior)paint(yellow,a+inset+(side?-.31:.31),.126,p.z,b+inset+(side?-.31:.31),.126,r.z)
      }
      if(abs(p.z)>half+2&&i%3!==2||p.h>.72)continue
      for(let j=1;j<slots.length;j++){
        const d=((slots[j-1]+slots[j])/2-left)/(right-left)
        const w=.167*(1-.82*p.h)
        paint(white,p.a+d*width-w*.5,w,p.z,r.a+d*run-w*.5,w,r.z)
      }
    }
    if(!detail)continue
    for(const u of slots){
      const z=sign*(half+.44)
      paint(white,u-1.721,3.442,z,u-1.721,3.442,z+sign*.26)
    }
  }
  if(!detail)return
  for(const {u,deep} of q.booths)for(const s of [-1,1]){
    const z=s*(deep+1.63)
    for(const t of [-1,1]){
      paint(white,u+t*.929-.074,.157,z,u-.079,.158,z+s*6.16)
      paint(white,u+t*.929-.074,.157,.01*s,u+t*.929-.074,.157,z)
    }
    for(let k=0;k<4;k++){
      const v=z+s*(k*1.18+.11),r=.784*(1-k*.205)
      paint(white,u-r,r*2,v,u-r+.044,(r-.044)*2,v+s*.347)
    }
    if(abs(u)>q.w*.5-2.23){
      paint(yellow,u-.759,1.518,z,u-.612,1.224,z+s*.594,.108)
    }
  }
}

export function drawAprons(root,data,sites,level,u){
  const k=new CityKit()
  for(const q of sites)if(q.line<0)road(k,q,data,level>0)
  k.put(root,'Xi’an toll plaza asphalt and split arrows',false,bitumen(u))
}
