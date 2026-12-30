import {contains} from '../../../src/engine/survey/data.js'
import {random} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'

const {atan2,hypot,ceil}=Math

// A low retaining course and chain link follow the tip of the north
// point in front of the two willows. Tie its back edge into the path.
export function willowPoint(area,y){
  const ring=[[-10,-5.23],[7.7,-2.86],[5.8,7.21],[-8.75,-1.36]]
  const roots=[[-5.36,-1.43,6.22,1.11],[2.7,3.84,9.28,1.48]]
  const site=area.add('quay',6132,30669,{y:y+.045,ring,roots})
  area.quay=site
  const base=area.data.obstacle(ring.flatMap(p=>area.point(site,...p)),site.y,0)
  base.platform=true
  area.plot(site,20,15,(a,b)=>contains(base,a,b)?site.y:-Infinity)
  const seed=random(30669)
  for(const i of [1,2]){
    const [x,z]=ring[i],[u,v]=ring[i+1]
    const dx=u-x,dz=v-z,angle=atan2(dz,dx),length=hypot(dx,dz)
    const [cx,cz]=area.point(site,(x+u)*.5,(z+v)*.5)
    const chain=area.block({x:cx,z:cz,y:site.y,angle},0,.13,length,.11,.883)
    chain.noLens=true
    const n=ceil(length/.71)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      const [a,b]=area.point(site,x+t*dx,z+t*dz)
      slab(area,a,b,.63+seed()*.42,.48+seed()*.47,angle,{
        low:Math.min(y-2.24,area.soil(a,b)-.71),top:y-.59+seed()*.42,
        check:false,tilt:-.14,lean:.07,shade:.73,wet:y-1.46})
    }
  }
  for(const [u,v,h,width] of roots){
    const [x,z]=area.point(site,u,v)
    area.trees.push({x,z,h,width,kind:'willow',y:y-.034,tint:[.47,.628,.794]})
  }
}
