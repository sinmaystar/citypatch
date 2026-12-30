import {spotSeed} from '../../../src/engine/sampling.js'

export const oldTown=(x,z)=>x> -2060&&x<2170&&z> -1850&&z<856

// Use the same station on the original way for physical posts, the
// distant carriageway and the four-metre flight map. Obstacles can move
// an individual post a few metres either side of this nominal station.
export function lampRow(f,x,z){
  if(f.type>=19||f.h<4||f.flags&2||f.arc||f.gate)return
  // Four service paths form the inner circuit of Ci'en Temple.
  if(f.type===18&&f.left>=1479&&f.right<=1545&&f.top>=4531&&f.bottom<=4748)return
  const civic=f.type===17&&oldTown(x,z)
  const step=f.type===16?43.35:civic?27.5:f.type===18?36.5:32.8
  const seed=spotSeed(f.pts[0]*8,f.pts[1]*8)
  const phase=2+(seed%1343)/91
  const strength=f.type===18?.224:f.type===16?.737:civic?1:.827
  return {civic,step,phase,strength}
}
