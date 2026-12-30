import {blend} from '../geo/grade.js'

// The southeast corner of this 19 × 32 m court lies 6.8 cm above
// its centre in the raster. Keep a flat apron beyond both baselines.
export function guoduGrade(x,z,y){
  if(x< -7008||x> -6961||z<13500||z>13556)return y
  const edge=Math.max(Math.abs(x+6984.5)-15,Math.abs(z-13528)-20)
  return blend(430.243,y,edge/8)
}
