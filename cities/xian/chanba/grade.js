import {blend} from '../geo/grade.js'

export const arena={x:6908,z:-12983,y:373.8}
export const gym={x:7288,z:-12738,y:375,angle:.14}
export const pool={x:7408.344,z:-13095.094,y:373.32,angle:.133}
export const tower={x:10315.375,z:-6917.09375,y:394.45,angle:.668}
export const nature={x:10516.078,z:-6821.738,y:391.38}
export const creative={x:10537.701,z:-7176.436,y:390.01,angle:-.914}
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
  if(x>10400&&x<10644&&z> -7280&&z< -6716){
    if(z< -7000)y=blend(creative.y,y,(hypot(x-creative.x,z-creative.z)-67)/33)
    else y=blend(nature.y,y,(hypot(x-nature.x,z-nature.z)-78)/27)
  }
  return y
}

// The regional survey marks the venue parcel as hardscape, including
// its broad gardens and practice grounds between the two diagonal roads.
export function chanbaCover(x,z){
  if(x>4900&&x<5750&&z< -16950&&z> -18110){
    if(x<5110||x>5689||z< -17900)return 3
    return 1
  }
  if(z> -12211&&z< -11719&&x>5540&&x<6310){
    return x<5678||x>6197?3:1
  }
  if(z< -14010||z> -12210||x<5280||x>7555)return
  if(x<6600){
    if(x>5450&&x<5650&&z> -13185&&z< -13033)return 1
    if(x>6000&&x<6312&&(z> -13859&&z< -13630||z> -12518&&z< -12317))return 1
    if(x<5660&&z> -13314&&z< -12848)return x>5565||x>5541&&z< -13229?3:1
    if(x>5597&&x<6230)return 3
    if(x>=6230&&x<6504){
      if(x<6279&&z< -13470||x>6470&&z< -13650)return 3
      return 1
    }
    return
  }
  const v=z-.124*(x-6600)
  if(v< -13308||v> -12671)return
  if(x<6634||v< -13272||v> -12695)return 3
  return 1
}
