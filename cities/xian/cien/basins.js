import {surfaces} from '../geo/precinct.js'

// The four mapped rectangles at the forecourt are shallow raised troughs.
// Each has its own level so that the coping never disappears into the slope.
const boxes=surfaces.filter(f=>f.kind==='basin')
export const rim=.223
export function centre(f,top){
  const x=(f.left+f.right)/2,z=(f.top+f.bottom)/2
  const y=top(x,z)
  return {x,z,w:(f.right-f.left)/2,d:(f.bottom-f.top)/2,angle:0,y,sill:y+.149,water:y+.071}
}

export function basins(top){
  const troughs=boxes.map(f=>centre(f,top))
  function inside(x,z){
    if(x<1493||x>1532.5||z<4785||z>4794.875)return
    return troughs.find(p=>Math.abs(x-p.x)<=p.w&&Math.abs(z-p.z)<=p.d)
  }
  const lip=(p,x,z)=>p.w-Math.abs(x-p.x)<rim||p.d-Math.abs(z-p.z)<rim
  return {
    water(x,z){
      const p=inside(x,z)
      if(p)return lip(p,x,z)?0:p.water
    },
    support(x,z,maxY,y){
      const p=inside(x,z)
      if(!p||!lip(p,x,z))return y
      return p.sill<=maxY?Math.max(y,p.sill):y
    }
  }
}
