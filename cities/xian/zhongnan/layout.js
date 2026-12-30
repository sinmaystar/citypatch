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
  const summit=hypot((x-2917)*1.19,z-30063)
  const cloister=hypot(x-2872,z-30087)
  const saddle=hypot((x-2971)*.88,z-29978)
  const rim=hypot(x-3067,z-29862)
  const dx=x-3139.2,dz=z-29763
  const u=.9822*dx-.1879*dz,v=.1879*dx+.9822*dz
  const cliff=hypot(max(0,abs(u)-10)*(u<0?1.72:1.02),max(0,abs(v+14)-25))
  const crown=max(1683.5-.91*max(0,summit-15),1663.4-.65*max(0,cloister-26),
    1647.1-.48*max(0,saddle-15),1622.9-.54*max(0,rim-5),1644.8-.94*cliff)
  return max(y,blend(crown,y,(min(summit,cloister,saddle,rim,cliff)-72)/60))
}

class Range extends TrailSystem{
  terrain(x,z,y=this.data.grade(x,z)){
    return relief(x,z,this.road(x,z,y))
  }
  land(x,z,y){
    return super.land(x,z,this.terrain(x,z,y))
  }
  terrace(site,u,v,w,d,y,depth){
    const [x,z]=this.point(site,u,v)
    const slab=this.add('terrace',x,z,{angle:site.angle,w,d,y,depth})
    const floor=this.block(slab,0,0,w,d,0,-depth)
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
  approach(area,crest,parking)
  sanctuaries(area,crest)
  courtsAlongSteps(area)
  return data.zhongnan=area
}
