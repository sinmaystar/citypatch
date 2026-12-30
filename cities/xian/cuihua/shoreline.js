import {random,spotSeed} from '../../../src/engine/sampling.js'
import {station} from './trails.js'
import {slab} from './stone.js'
import {brush} from './woods.js'

// Leave the public face of each handrail clear. On the opposite side
// the soil rises quickly. Group low shrubs and exposed blocks where the
// side of the cut would otherwise be bare below the tree crowns.
export function shoreline(area){
  const {data}=area
  for(const sites of area.tiles.values())for(const run of sites){
    if((run.style!=='wood'&&run.style!=='plank')||Math.abs(run.guard)!==1)continue
    const seed=random(spotSeed(run.x*128,run.z*128))
    const k=-run.guard
    for(let u=seed()*5.4;u<run.w;u+=3.37+seed()*5.92){
      const [a,b]=area.point(run,...station(run,u/run.w,k*run.d*.5))
      const reach=.77+seed()*2.4
      const x=a-k*reach*run.s,z=b+k*reach*run.c
      if(!area.clear(x,z,.39)||data.road(x,z,5))continue
      const signed=data.shore.signed(x,z)
      const ground=area.soil(x,z),wet=data.shore.level(x,z)
      if(signed<.3||ground<wet+.11)continue
      const h=.83+seed()*1.68
      brush(area,x,z,'shrub',h)
      if(seed()<.66){
        const p=x+k*.86*run.c,q=z+k*.86*run.s
        if(area.clear(p,q,.27))brush(area,p,q,'shrub',.56+.51*h)
      }
      if(seed()<.53&&ground<wet+1.6)brush(area,a-k*.43*run.s,b+k*.43*run.c,'grass',.67)
      if(seed()<.57)continue
      const width=1.13+seed()*2.64
      const p=x+run.c*1.6,q=z+run.s*1.6
      slab(area,p,q,width,width*.71,run.angle+seed()*.48,{
        low:ground-2.69,top:ground+.57+seed()*1.61,lean:.38,shade:.737,wet})
    }
  }
}
