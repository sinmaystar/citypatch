// One cut through the upper landing. The exhibition rooms beyond the
// bottom step retain uninterrupted terrain above their structural ceiling.
export const entrance={x:1537.5,z:-3231.25,half:2.68,front:11,back:-5}
const {x,z,half,front,back}=entrance
export const museumCuts=[{start:[x,z+front],end:[x,z+back],half}]
export const museumTile=(u,v,w)=>u<=x+half&&u+w>=x-half&&v<=z+front&&v+w>=z+back
