import {placeFacilities} from './facilities.js'
// The three watchhouses west of Yongning belong to the same group.
// The raised porch, stair and colonnade share dimensions with the mesh.
import {index} from '../../../src/engine/survey/data.js'

export const postX=[-5.572,-4.712,-1.458,1.458,4.712,5.572]
export const porch={
 width:11.65,depth:9.2,step:.55/3,tread:.339,half:1.393,
 post:3.746,h:9.22,low:3.82,high:6.72,
 base:10.65,room:3.5,upper:9.44,hall:5.45
}

export function placeSentry(data,floors,place,center){
 const [x,y,z]=center
 if(x>-230)placeFacilities(data,place,y)
 const {width,depth,step,tread,half,post,h,low,base,room}=porch
 const back=depth/2
 const box=(x0,x1,z0,z1,top,bot=0)=>{
  const a=x+x0,b=x+x1,c=z+z0,d=z+z1
  return data.obstacle([a,c,b,c,b,d,a,d],y,top,bot)
 }
 const landing=(l,r,a,b,h)=>{
  const floor=box(l,r,a,b,h)
  floor.platform=true
  floor.roofY=()=>y+h
  index(floors,floor,0)
 }
 landing(-width/2,width/2,-back,back,.55)
 for(let i=0;i<2;i++)landing(-half,half,-back-(2-i)*tread,-back-(1-i)*tread,(i+1)*step)
 box(-base/2,base/2,-room/2,room/2,h)
 box(-7,7,-5.04,5.04,low+.512,low-.237)
 for(const sign of [-1,1]){
  const v=sign*post
  for(const u of postX)box(u-.157,u+.157,v-.157,v+.157,low)
 }
 place(center,{kind:'tower',role:'sentry',colonnade:true,center,side:'S',w:width,d:depth,h})
}
