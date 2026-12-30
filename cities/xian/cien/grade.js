import {blend} from '../geo/grade.js'

// Retain the measured plan. Two south views constrain the relative skyline
// but cannot distinguish the slope from the building heights (see CIEN.md).
// The paired troughs, three gates and bronze plinth each need a level pad.
export function courtGrade(x,z,y){
  if(x<1472||x>1554||z<=4652||z>=4885)return y
  const taper=blend(1,0,(Math.abs(x-1512.75)-18.625)/22.125)
  const temple=blend(0,-.775,(z-4652)/62)*blend(1,0,(z-4764)/20.875)
  const square=blend(0,.812,(z-4795)/25)*blend(1,0,(z-4856)/29)
  return y+(temple+square)*taper
}
