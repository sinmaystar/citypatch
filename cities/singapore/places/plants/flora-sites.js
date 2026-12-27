import {closest} from '../../map/data.js'
const near={}
export function rootNearWall(sg,x,z,r){
  const walls=sg.walls?.get(Math.floor(x/64)+Math.floor(z/64)*4096)
  if(walls)for(const f of walls){
     if(f.platform||f.bot>2.6||x<f.left-r||x>f.right+r||z<f.top-r||z>f.bottom+r)continue
     if(closest(f,x,z,r*r,true,near))return true
  }
  return false
}
// Landmark gardens are planted individually at their real deck elevations.
export function gardenSite(sg,x,z){
 return x>2411&&x<2519&&z> -15166&&z< -15071&&sg.punggol?.clear(x,z)||
     x> -1421&&x< -889&&z> -822&&z< -460&&sg.barrage?.clear(x,z)||
     x> -7578&&x< -7194&&z> -4330&&z< -3521&&sg.botanic?.clear(x,z)||
     x> -3264&&x< -3187&&(x+3225.57)**2+(z+249.59)**2<38**2||
     x> -2946&&x< -2910&&z> -2263&&z< -2223&&drillCourt(x,z)||
     x< -9270&&x> -10366&&z< -13760&&z> -14793&&sg.mandai?.clear(x,z)||
     x> -3830&&x< -2460&&sg.underCanopy?.(x,z)||
     x> -4640&&x< -4425&&sg.pinnacle?.clear(x,z)||
     x> -6044&&x< -5770&&sg.orchard?.clear(x,z)
}
function drillCourt(x,z){
 const a=x+2918.015,b=z+2239.101
 return Math.abs(.50467*a-.863312*b)<17.95&&Math.abs(.863312*a+.50467*b+4.4)<5.45
}
