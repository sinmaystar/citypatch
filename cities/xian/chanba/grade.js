import {blend} from '../geo/grade.js'

export const arena={x:6908,z:-12983,y:373.8}
export const gym={x:7288,z:-12738,y:375,angle:.14}
export const pool={x:7408.344,z:-13095.094,y:373.32,angle:.133}
const {hypot}=Math

// Keep competition surfaces level before blending back to the street.
// The uncorrected terrain rises nearly 3 m under the stadium roof.
export function chanbaGrade(x,z,y){
  if(z< -12500&&z> -13320&&x>6600&&x<7570){
    y=blend(arena.y,y,(hypot(x-arena.x,z-arena.z)-218)/78)
    y=blend(gym.y,y,(hypot(x-gym.x,z-gym.z)-117)/35)
    y=blend(pool.y,y,(hypot(x-pool.x,z-pool.z)-116)/31)
  }
  return y
}
