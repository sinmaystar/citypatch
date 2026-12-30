import {circle} from './roundabout.js'

const {cos,sin,PI}=Math
const stages=[115,182,246,62,323,27]
export const festivalMonth=m=>m===2||m===10
export const baseHeight=.923

// The timber bases sit inside the clipped hedge. Their ends stay within
// it even along the tangent. Each entry is shared by the mesh and survey.
export function gardenDisplays(base){
 return stages.map((degrees,id)=>{
  const a=degrees*PI/180,angle=a-PI/2
  const x=circle.x+41.17*cos(a),z=circle.z+41.17*sin(a)
  const round=id%2===1
  const r=round?1.174:1.009
  const blocks=[[-5.821,5.821,.293,baseHeight],[-r,r,.217,baseHeight+2*r]]
  for(const sign of [-1,1]){
   for(const [u,h] of [[2.36,1.46],[4.27,1.045]]){
    const centre=sign*u
    blocks.push([centre-.75,centre+.75,.278,baseHeight+h])
   }
  }
  return {id,x,z,y:base,angle,round,r,blocks}
 })
}

export function installDisplays(data,base){
 const month=data.displayMonth={value:9}
 for(const {x,z,angle,blocks,round,r} of gardenDisplays(base)){
  const c=cos(angle),s=sin(angle)
  const point=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
  for(const [i,[a,b,v,h]] of blocks.entries()){
   const face=data.obstacle([...point(a,-v),...point(b,-v),...point(b,v),...point(a,v)],base,h)
   face.roofY=(px,pz)=>{
    if(!festivalMonth(month.value))return base+.676
    if(i!==1||!round)return base+h
    const u=(px-x)*c+(pz-z)*s
    return base+baseHeight+r+Math.sqrt(Math.max(0,r*r-u*u))
   }
  }
 }
}
