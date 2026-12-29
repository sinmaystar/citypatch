import {blend} from '../geo/grade.js'
import {at,frame} from '../modern/plan.js'

// Local metre grid follows the north wall of OSM way 1512650785.
// Origin at the NW corner, u along the ridge, v across the sawteeth.
export const angle=.169
const mill=frame(10094.125,-1338.25,angle)
export const position=(u,v)=>at(mill,u,v)
export const across=(x,z)=>(z-mill.z)*mill.c-(x-mill.x)*mill.s

// The smoothed elevation raster rises five metres across one weaving floor.
// Feather the yard into the alleys before reaching Fangzhicheng West Street.
export function millGrade(x,z,y){
  if(x<10005||x>10305||z< -1375||z> -1120)return y
  const u=(x-mill.x)*mill.c+(z-mill.z)*mill.s,v=across(x,z)
  const d=Math.max((-3-u)/48,(u-152)/44,(-2-v)/17,(v-124)/54)
  return d<1?blend(423.04,y,d):y
}
