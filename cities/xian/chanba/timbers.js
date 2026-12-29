import {paint} from '../heritage/finishes.js'
import {sign} from './signs.js'
import {M} from './finishes.js'

const {ceil,hypot}=Math
export const oak=paint(0xab8061,.21,32,.14)
export const post=paint(0x75503a,.19)
const endGrain=paint(0x856345,.22,32)
const stud=paint(0x5e554c,.14,0,.67)

export function walkway(f,site){
  const {x,z,y,a,b,r,index,cap}=site
  const d=hypot(b.x-a.x,b.z-a.z)
  const p=(v,r,h)=>[v.x-x+r*v.dx,v.y-y+h,v.z-z+r*v.dz]
  const at=(u,t,h)=>p({
    x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),z:a.z+t*(b.z-a.z),
    dx:a.dx+t*(b.dx-a.dx),dz:a.dz+t*(b.dz-a.dz)
  },u,h)
  const profile=(u,h,v,k,skin)=>f.quad(skin,p(a,u,h),p(a,v,k),p(b,v,k),p(b,u,h),[-r,0,r,d])
  const bar=(u,h,w,skin)=>f.rod(p(a,u,h),p(b,u,h),w,skin,5,w,false)
  profile(-r,0,r,0,oak)
  if(f.level>=0)profile(-r,-.27,r,-.27,post)
  for(const side of [-1,1]){
    const u=side*r
    profile(u,0,u,-.27,endGrain)
    const pier=side*(r-.21)
    f.rod(p(b,pier,-7.73),p(b,pier,-.16),.157,post,6,.153,false)
    if(f.level<0){
      bar(u,1.08,.127,post)
      continue
    }
    bar(u,.091,.083,M.wood)
    bar(u,.64,.051,post)
    bar(u,1.08,.083,post)
    f.rod(p(a,pier,-1.22),at(pier,.21,-.27),.078,M.wood,4,.079,false)
    const n=ceil(d/1.85)
    for(let j=0;j<n;j++){
      const t=j/n,light=!j&&index%2===0
      const v=at(u,t,1.16)
      f.rod(at(u,t,-.29),v,.092,post,5,.079,false)
      f.rod(v,at(u,t,1.226),.101,light?M.light:stud,6)
    }
    if(f.level<1)continue
    for(let k=1;k<=5;k++)bar(u,.14+k*.15,.018,M.stainless)
    bar(side*(r-.057),1.042,.018,M.light)
    f.rod(p(b,pier,-.76),p(b,pier,-.36),.204,stud,7,.204,false)
  }
  if(!cap)return
  f.quad(endGrain,p(b,-r,0),p(b,-r,-.27),p(b,r,-.27),p(b,r,0))
  for(const h of [.19,.74])f.rod(p(b,-r,h),p(b,r,h),.072,post,5,.072,false)
  for(let j=0;j<=4;j++){
    const u=(j-2)*r/2
    f.rod(p(b,u,-.21),p(b,u,.86),.123,post,6,.111,false)
    f.rod(p(b,u,.85),p(b,u,.914),.139,M.stainless,6)
  }
  if(f.level>0){
    for(const h of [.32,.49,.61])f.rod(p(b,-r,h),p(b,r,h),.016,M.alu,5,.016,false)
  }
}

export function marker(f,{lake}){
  if(f.level<0)return
  const title=sign(lake?'wetland':'riverside')
  const panel=sign(lake?'boardwalk':'jetty')
  f.box(0,-.34,0,1.39,.59,.39,M.slate)
  f.box(0,.25,0,1.23,1.98,.17,M.steel)
  for(const side of [-1,1]){
    f.box(.628*side,.22,0,.072,2.09,.27,post)
    f.wall(-.61*side,1.84,.61*side,2.17,.092*side,title)
    f.wall(-.61*side,1.39,.61*side,1.72,.092*side,panel)
    f.box(0,1.759,.111*side,1.18,.033,.04,M.champagne)
    if(f.level<1)continue
    for(let j=-4;j<=4;j++){
      f.box(j*.127,.27,.118*side,.082,1.04,.058,oak)
    }
  }
  f.box(0,2.217,0,1.527,.061,.425,M.stainless)
  f.box(0,2.19,0,1.271,.021,.326,M.light)
}
