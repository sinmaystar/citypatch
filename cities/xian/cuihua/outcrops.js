import {random} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'
import {debris} from './collapse.js'

export function outcrops(area){
  // Split blades of rock and the pronounced cantilever above the lake
  // are seen along the path turning north below the southern crest.
  area.plot({x:5471,z:31007,angle:-.34},67,39)
  for(let i=0;i<4;i++){
    slab(area,5451.56+i*.293,31013.63+i*.275,1.64+.213*i,.39,-1.01,{
      low:1371.58,top:1378.77-.22*i,lean:.68,tilt:.27,dip:.061,rake:-.148,pad:-.084})
  }
  slab(area,5452.84,31014.17,2.22,2.97,-.83,{low:1370.5,top:1376.12,lean:-.38})
  slab(area,5459.8,30978.9,17.4,24.8,-.41,{low:1351,top:1401,lean:-4.84})
  slab(area,5469.3,30981.5,13.8,14.9,.34,{low:1348,top:1386.3,lean:3.48,rake:-.07,dip:.01})
  slab(area,5474.8,30984.4,12.7,12,.18,{low:1376,top:1388.1,lean:2.19,rake:-.14,dip:.021})
  debris(area,5460.3,30986.6,38,20,.51,13.21,26)
  const seed=random(3995724828)
  for(let i=0;i<67;i++){
    const x=5444.3+seed()*41,z=30980.4+seed()*25.5
    if(!area.clear(x,z,1.91))continue
    brush(area,x,z,seed()<.79?'scholar':'pine',7.9+7.07*seed())
  }
}
