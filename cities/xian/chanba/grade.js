import {blend} from '../geo/grade.js'

export const arena={x:6908,z:-12983,y:373.8}
const {abs,hypot}=Math

// Keep the competition track level and blend back to street grade outside
// the concourse. The uncorrected terrain rises nearly 3 m under the roof.
export function chanbaGrade(x,z,y){
  const dx=x-arena.x,dz=z-arena.z
  if(abs(dx)<296&&abs(dz)<296)return blend(arena.y,y,(hypot(dx,dz)-218)/78)
  return y
}
