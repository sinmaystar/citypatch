import {paint} from '../heritage/finishes.js'
import {P} from './finishes.js'

const zinc=paint(0x696564,.04,1,.48)
const {cos,sin,PI}=Math

// Slender lattice at the northern end of the summit hall. The number of
// bays and equipment faces are inferred from the opposite ridge.
export function mast(f){
  const stages=[.76,3.05,5.51,7.93,10.22,12.66,15.5]
  // Fit the four shoes on the 1.86 m square concrete footing.
  const radius=h=>.855-.029*h
  const pt=(i,h,r=radius(h))=>[cos(i*PI*.5)*r,h,sin(i*PI*.5)*r]
  f.box(0,0,0,1.86,.76,1.86,P.wall)
  for(let i=0;i<4;i++){
    if(f.level>0){
      const [x,,z]=pt(i,.76)
      f.box(x,.756,z,.19,.041,.19,zinc)
      f.rod(pt(i,.795),pt(i,.991),.092,zinc,7,.088)
    }
    f.rod(pt(i,.76),pt(i,15.5),.082,zinc,4,.046,false)
    for(let j=1;j<stages.length;j++){
      const y=stages[j-1],h=stages[j]
      const p=pt(i,y),q=pt(i,h),u=pt(i+1,y),v=pt(i+1,h)
      f.rod(q,v,.046,zinc,4,.046,false)
      if(f.level<0)continue
      f.rod(p,v,.031,zinc,3,.031,false)
      f.rod(u,q,.031,zinc,3,.031,false)
    }
    for(const h of [8.43,12.66]){
      const r=h>9?1.68:2.21
      f.rod(pt(i,h),pt(i,h,r),.044,zinc,5,.044,false)
      f.rod(pt(i,h-.5,r),pt(i,h+1.5,r),.057,zinc,5)
      const [x,,z]=pt(i,h,r)
      f.box(x,h-.362,z,i%2?.293:.154,1.71,i%2?.154:.293,P.cream)
    }
  }
  f.rod([0,12.66,0],[0,17.95,0],.178,zinc,7,.094)
  f.rod([0,17.9,0],[0,19.68,0],.051,P.stone,5,.021)
  if(f.level<1)return
  for(const y of [7.93,12.66,15.5]){
    const r=radius(y)+.34
    f.rod([0,y-.074,0],[0,y+.041,0],r,zinc,8)
    for(let i=0;i<8;i++){
      f.rod(pt(i*.5,y,r),pt(i*.5,y+.65,r),.022,zinc,4,.022,false)
      f.rod(pt(i*.5,y+.65,r),pt((i+1)*.5,y+.65,r),.02,zinc,4,.02,false)
    }
  }
}
