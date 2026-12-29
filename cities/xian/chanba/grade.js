import {blend} from '../geo/grade.js'

export const arena={x:6908,z:-12983,y:373.8}
export const gym={x:7288,z:-12738,y:375,angle:.14}
export const pool={x:7408.344,z:-13095.094,y:373.32,angle:.133}
export const tower={x:10315.375,z:-6917.09375,y:394.45,angle:.668}
const {hypot}=Math

// Keep competition surfaces level before blending back to the street.
// The uncorrected terrain rises nearly 3 m under the stadium roof.
export function chanbaGrade(x,z,y){
  if(z< -12500&&z> -13320&&x>6600&&x<7570){
    y=blend(arena.y,y,(hypot(x-arena.x,z-arena.z)-218)/78)
    y=blend(gym.y,y,(hypot(x-gym.x,z-gym.z)-117)/35)
    y=blend(pool.y,y,(hypot(x-pool.x,z-pool.z)-116)/31)
  }
  if(x>10215&&x<10416&&z> -7018&&z< -6817){
    y=blend(tower.y,y,(hypot(x-tower.x,z-tower.z)-55)/40)
  }
  return y
}

// The regional survey marks the venue parcel as hardscape, including
// its broad gardens and practice grounds between the two diagonal roads.
export function chanbaCover(x,z){
  if(x<6600||x>7555||z< -13330||z> -12530)return
  const v=z-.124*(x-6600)
  if(v< -13308||v> -12671)return
  if(x<6634||v< -13272||v> -12695)return 3
  return 1
}
