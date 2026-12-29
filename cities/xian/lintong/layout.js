import {opening} from './ropeway.js'
import {claimsHill,Ridge} from './ridge.js'
import {claimsResort} from './resort.js'
import {Spring,atSpring} from './spring.js'
import {District} from '../tang/layout.js'
import {blend} from '../geo/grade.js'
import {buildMuseum,excavation} from './museum.js'

const {sin,cos,floor,min,max}=Math

// Identify just the surveyed sheds. Keep the other museum buildings and
// their address entries, including the halls outside the visitor circuit.
export function claimsLintong({pts:[x,z]}){
  return claimsResort(x,z)||claimsHill(x,z)||x===30308.25&&z===-13789.75||x===30515&&z===-13737
}

class Lintong extends District{
  reserve(x,z,r){
    return super.reserve(x,z,r)||opening(x,z)
  }
  land(x,z,y){
    if(atSpring(x,z))return this.spring.land(x,z,y)
    if(x>24400&&x<25000&&z> -11460&&z< -10200)return this.ridge.floor(x,z,y)
    return excavation(this,x,z,y)
  }
  water(x,z){
    if(atSpring(x,z))return this.spring.water(x,z)
    return undefined
  }
  visitors(site,u,v,a,b,height,spacing=2.6,indoor=true){
    const from=this.point(site,u,v),to=this.point(site,a,b)
    this.paths.push({from,to,height,spacing,kind:'temple',overlook:indoor,
      indoor,open:8,close:indoor?18:20})
  }
  piece(kind,site,u,v,w,d,angle=0,y=site.y){
    const [x,z]=this.point(site,u,v)
    return this.add(kind,x,z,{w,d,y,angle:site.angle+angle})
  }
  deck(site,u,v,w,d,y){
    const [x,z]=this.point(site,u,v)
    const base={x,z,y,angle:site.angle}
    this.plot(base,w,d,()=>y)
    const slab=this.block(base,0,0,w,d,0,-8)
    slab.platform=true
    return slab
  }
  // Local +Z runs downhill. The top tread meets the upper landing exactly.
  steps(site,u,v,width,n,run,rise,angle,y){
    const d=n*run,stair=this.piece('stair',site,u,v,width,d,angle,y)
    Object.assign(stair,{n,run,rise})
    const c=cos(stair.angle),s=sin(stair.angle)
    const top=(x,z)=>y-rise*min(n-1,max(0,floor((d/2+(z-stair.z)*c-(x-stair.x)*s)/run)))
    this.plot(stair,width,d,top)
    const base=this.block(stair,0,0,width,d,0,-8)
    base.roofY=top
    base.platform=base.noLens=true
    return stair
  }
  // Guarded excavations stay off the public route even during a jump.
  // The camera can see over the physical rail, including in follow mode.
  rail(site,u,v,w,d,deck){
    const guard=this.block(site,u,v,w,d,deck+2.05,-8)
    guard.noLens=true
    return guard
  }
  approach(site,u,v,w,d,height){
    const [x,z]=this.point(site,u,v)
    this.plot({x,z,angle:site.angle},w,d,height)
  }
  gradeAround(site,u,v,w,d,falloff){
    const {x,z,angle}=site
    const c=cos(angle),s=sin(angle)
    return (a,b)=>{
      const dx=(a-x)*c+(b-z)*s-u,dz=(b-z)*c-(a-x)*s-v
      const t=max(Math.abs(dx)-w/2,Math.abs(dz)-d/2)
      return blend(site.y,this.data.grade(a,b)+.13,t/falloff)
    }
  }
}

export function installLintong(data){
  if(data.lintong)return data.lintong
  const district=new Lintong(data)
  buildMuseum(district)
  district.spring=new Spring(district)
  district.ridge=new Ridge(district)
  return data.lintong=district
}
