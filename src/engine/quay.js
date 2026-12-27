// The walkable district ends on the quay. Picking rays continue past it.
export const quayLevel=-.93
export function quayWater({bounds}){
  const {west,east,north,south}=bounds
  const land=(x,z)=>Math.max(west-x,x-east,north-z,z-south)<=.9?0:quayLevel-4
  return {
    land,surface:land,ground:land,water:()=>quayLevel,seaFloor:()=>-4,
    wave:(x,z,t)=>.043*Math.sin(.63*x+.97*z-2.38*t)+.017*Math.sin(-.91*x+2.33*z-3.78*t),
    occluded:(x,y,z)=>y<land(x,z)
  }
}
