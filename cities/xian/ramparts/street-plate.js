import {inspectionCover} from '../streets/utilities.js'
import {paint} from './materials.js'
import plaques from './inscriptions.json' with {type:'json'}

// At the western foot of the gate. The enamel plate faces the
// northwest corner of the junction on Shuncheng South Road.
const x=-808.36,z=831.25
const half=.75,top=2.96,rise=.28
const a=Math.sin(.54),b=Math.cos(.54)
const tip=(u,v)=>[x-u*b-v*a,z+u*a-v*b]
const paintwork=paint(0x673927,9,.15),frame=paint(0x884836,9,.167)
const cap=paint(0x52392e,9,.108),steel=paint(0x8f949b,9,.096)

export function streetPlate(data,place){
 const y=data.land(x,z)+.11,r=.076
 data.obstacle([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],y,top+rise)
 const corners=[...tip(-half,-.068),...tip(half,-.068),...tip(half,.068),...tip(-half,.068)]
 data.obstacle(corners,y,top+rise,top-rise)
 place([x,y,z],{kind:'streetPlate',y})
}

// A round access cover and two storm grates are flush with the
// asphalt. Follow the street grade even across the short iron ribs.
function ironwork(k,data){
 const at=(u,v,lift)=>[u,data.land(u,v)+.076+lift,v]
 inspectionCover(k,at,-807.75,823.83)
 for(const [x,z] of [[-805.98,829.76],[-810.71,820.7]]){
  const plate=(tone,half,front,back,h)=>k.tread(tone,
   at(x-half,z+front,h),at(x+half,z+front,h),at(x+half,z+back,h),at(x-half,z+back,h))
  plate(0x383733,.241,-.377,.377,.011)
  for(let i=-5;i<=5;i++){
   const u=.061*i
   plate(0x1c1b19,.194,u-.016,u+.016,.014)
  }
 }
}

export function drawStreetPlate(k,data,{y}){
 if(k.level<0)return
 if(k.fine)ironwork(k,data)
 const p=(u,h,v=0)=>{
  const [x,z]=tip(u,v)
  return [x,y+top+h,z]
 }
 k.rod(paintwork,[x,y-.19,z],p(0,.251),.056,.047,k.fine?10:6)
 k.rod(cap,[x,y-.11,z],[x,y+.142,z],.077,.068,7)
 k.rod(frame,p(0,-.373),p(0,-.294),.084,.128,8)
 k.rod(cap,p(0,-.304),p(0,-.264),.147,.146,7)
 for(const s of [-1,1]){
  const q=(u,h,d)=>p(s*u,h,s*d)
  k.face(paintwork,q(-half,-rise,.06),q(half,-rise,.06),q(half,rise,.06),q(-half,rise,.06))
  k.face(frame,q(half,-rise,-.06),q(half,rise,-.06),q(half,rise,.06),q(half,-rise,.06))
  k.face(paintwork,p(-half,s*rise,-.06),p(half,s*rise,-.06),p(half,s*rise,.06),p(-half,s*rise,.06))
  k.title(s>0?plaques.shuncheng:plaques.shunchengBack,q(-.68,-.223,.068),q(.68,-.223,.068),q(.68,.223,.068),q(-.68,.223,.068))
  if(k.near)for(const u of [-.728,.728]){
   k.rod(frame,q(u,-.291,.04),q(u,.291,.04),.029,.03,6)
   for(const h of [-.173,.173])k.rod(steel,q(u,h,.064),q(u,h,.081),.015,.012,5)
  }
 }
}
