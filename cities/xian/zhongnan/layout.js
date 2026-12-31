import {shengshou} from './shengshou.js'
import {lowerTemples} from './lower.js'
import {northRidge,outerRidge} from './tracks.js'
import {grove} from './zizhulin.js'
import {outcrops} from './outcrops.js'
import {solid} from './structures.js'
import {court} from './parking.js'
import {mountainRoad} from './road.js'
import {TrailSystem} from '../cuihua/trails.js'
import {blend} from '../geo/grade.js'
import {contains} from '../../../src/engine/survey/data.js'
import {approach,traverse} from './ridge.js'
import {courtsAlongSteps} from './courts.js'
import {sanctuaries} from './terraces.js'

const {abs,hypot,max,min}=Math

// A 32 m DEM averages the rock spurs with both flanks. Preserve the
// underlying valleys and long ridges beyond the summit shoulders.
function relief(x,z,y){
  if(z<29400||x<2650||x>3330||z>30230)return y
  const west=hypot(x-2721,(z-30116)*1.13)
  if(west<68)y=max(y,blend(1647.1-.824*max(0,west-12),y,(west-44)/24))
  // Carry the narrow west shoulder beneath the summit stair. Both
  // flanks drop away before the lower trail turns around the spur.
  const a=x-2914.5,b=z-30062.4
  const along=a*.98965+b*.1435,across=b*.98965-a*.1435
  const spine=min(1685,1667.7+.657*max(0,along+39))
  y=max(y,spine-1.56*max(0,abs(across)-3,(along+9)*1.4,(-along-43)*1.72))
  const summit=hypot((x-2917)*1.19,z-30063)
  const cloister=hypot(x-2872,z-30087)
  const saddle=hypot((x-2971)*.88,z-29978)
  const rim=hypot(x-3067,z-29862)
  const dx=x-3139.2,dz=z-29763
  const u=.9822*dx-.1879*dz,v=.1879*dx+.9822*dz
  const cliff=hypot(max(0,abs(u)-10)*(u<0?1.72:1.02),max(0,v-11,(-v-30)*1.47))
  const run=max(0,-v-37)
  const east=1645.7-max(0,v+36,run*.98)-max(0,abs(u-13-run*.75)-5.8)*1.26
  const crown=max(east,1683.5-.91*max(0,summit-15),1663.4-.65*max(0,cloister-26),
    1647.1-.48*max(0,saddle-15),1629.85-.59*max(0,rim-5),1644.8-.94*cliff)
  return max(y,blend(crown,y,(min(summit,cloister,saddle,rim,cliff)-72)/60))
}

class Range extends TrailSystem{
  surface(x,z,upTo,y){
    return super.surface(x,z,upTo,this.lip.surface(x,z,y))
  }
  reserve(x,z,r=0){
    return this.lip.bare(x,z)||super.reserve(x,z,r)
  }
  terrain(x,z,y=this.data.grade(x,z)){
    return relief(x,z,this.road(x,z,y))
  }
  land(x,z,y){
    return super.land(x,z,this.terrain(x,z,y))
  }
  terrace(site,u,v,w,d,y,depth){
    const [x,z]=this.point(site,u,v)
    const slab=this.add('terrace',x,z,{angle:site.angle,w,d,y,depth,foundation:site.foundation})
    const floor=solid(this,slab,0,0,w,d,0,-depth)
    if(floor.bot>0)this.shelter(floor)
    floor.platform=true
    floor.roofY=(a,b)=>contains(floor,a,b)?y:-Infinity
    this.plot(slab,w,d,()=>y)
    this.plot(slab,w+8,d+8)
    return slab
  }
}

export {claimsZhongnan} from './courts.js'

export function installZhongnan(data){
  if(data.zhongnan)return data.zhongnan
  const area=new Range(data)
  const parking=mountainRoad(area)
  court(area,parking)
  const crest=traverse(area)
  const marker=approach(area,crest,parking)
  outerRidge(area,crest)
  shengshou(area)
  lowerTemples(area,northRidge(area))
  sanctuaries(area,crest)
  courtsAlongSteps(area)
  area.landscape(a=>grove(a,marker),outcrops)
  return data.zhongnan=area
}
