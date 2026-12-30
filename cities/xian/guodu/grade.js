import {blend} from '../geo/grade.js'

export const yunfan={x:-7125.79,z:13571.68,y:430.502}
export const lowerFloor=429.66

// Recess the terrain under the two occupied halls. The slab bridges
// the raster between samples and the approach stairs meet the roads.
function commercial(x,z,y){
  const street=Math.max(-6980-x,x+6919,13643.09-z,z-13719.18)
  const east=Math.max(-6936-x,x+6909.5,13669.08-z,z-13682.65)
  return blend(lowerFloor-.39,y,Math.min(street,east)/6.95)
}

// The southeast corner of this 19 × 32 m court lies 6.8 cm above
// its centre in the raster. Keep a flat apron beyond both baselines.
export function guoduGrade(x,z,y){
  if(x< -7150||x> -6902||z<13500||z>13727)return y
  // The badminton floor is 47 mm above the court datum. Lift the
  // raster only within the vault, before the apron and main steps.
  if(x< -7008){
    const rim=Math.max(Math.abs(x-yunfan.x)-10,Math.abs(z-yunfan.z)-14)
    return rim>=13?y:blend(yunfan.y-.047,y,rim/13)
  }
  if(z>13635)return commercial(x,z,y)
  if(x> -6961||z>13556)return y
  const edge=Math.max(Math.abs(x+6984.5)-15,Math.abs(z-13528)-20)
  return blend(430.243,y,edge/8)
}
