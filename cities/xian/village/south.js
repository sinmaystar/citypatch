import {tenancy} from './tenancies.js'
import {shopHeight} from './plan.js'

// A thirty-metre frontage along the walk on Keji 2nd Road. Keep the
// survey edge aloft, recess just the occupied ground floor behind it.
export function keji(area,block){
  const {pts}=block
  const i=2,x=pts[2*i],z=pts[2*i+1],dx=pts[2*i+2]-x,dz=pts[2*i+3]-z
  const width=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
  const f={x,z,angle},d=7.936
  // The mapped footbridge has parallel flights of steps, so the
  // shop thresholds connect along the landward side of the rail.
  const [a,b]=area.point(f,width*.5,.64)
  const paving=area.add('walk',a,b,{angle,w:width,d:1.34,grade:area.grade})
  area.plot(paving,width,1.34,area.grade)
  block.shopEdge=i
  const ring=[...pts.slice(0,2*i+2),...area.point(f,0,-d),...area.point(f,width,-d),
    ...pts.slice(2*i+2)]
  area.data.obstacle(ring,block.y,block.h+.34)
  let start=0
  for(const [end,trade] of [[7.04,'flatbread'],[15.38,'hulu'],[22.74,'wheats'],[width,'pickle']]){
    const u=(start+end)*.5
    const floor=area.grade(...area.point(f,u,0))+.071
    const [x,z]=area.point(f,u,-d*.5)
    const s=area.add('south',x,z,{w:end-start,d,angle,n:block.n,street:true,
      y:floor,trade,seed:Math.floor(end*81),h:block.y+block.h-.02-floor,
      lintel:block.y+shopHeight-floor})
    area.plot(s,s.w,d)
    tenancy(area,s)
    start=end
  }
}
