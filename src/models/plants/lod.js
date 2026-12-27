// Metre-wide overlap on either side of the mesh transition, and inside the
// outer mesh radius. Both layers use the same pixel mask at a given distance.
export const meshBand=3.5
export const crownBand=7
export const refreshPadding=1.12
// Spend the overlap on the cheap middle mesh inside the original close radius.
export const meshSwitch=range=>21+Math.min(range,119)*.121-meshBand

export const crownDither=`
  float treePixel(){
    return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  }
`
