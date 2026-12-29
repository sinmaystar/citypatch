// The crossing of OSM ways 235002633 and 245405180. The straight
// north leg fixes the bearing of the terraces on each side.
export const turn=-Math.atan2(10.875,161.625)
const c=Math.cos(turn),s=Math.sin(turn)
export function point(u,v){
  return [-3508.75+c*u-s*v,4119.375+s*u+c*v]
}
export const lane=-37.3
export const shopHeight=3.84
export const dwellingHeight=3.03
export const eaves=n=>shopHeight+dwellingHeight*(n-1)
