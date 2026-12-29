import {freeOfWalls,clearOfRoads,reserved} from '../streets/verge.js'
import {platforms,landing,installLanding,location} from '../kerbside/layout.js'
import {key} from '../../../src/engine/survey/data.js'

const {floor,min,max,cos,sin,atan2,round,hypot,abs}=Math

function setBack(places){
  const cells=new Map()
  for(const [x,z,r] of places){
    if(!Number.isFinite(x+z+r))continue
    const gap=max(6,r)
    for(let i=floor((x-gap)/64);i<=floor((x+gap)/64);i++)
    for(let j=floor((z-gap)/64);j<=floor((z+gap)/64);j++){
      const id=key(i,j)
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push({x,z,gap})
    }
  }
  return (x,z)=>cells.get(key(floor(x/64),floor(z/64)))?.some(p=>(p.x-x)**2+(p.z-z)**2<p.gap**2)
}

function buildable(data,stop,occupied){
  const {kind,y}=stop
  const longitudinal=kind===2?[-2.94,-2.05,-1,0,1,2.05,2.94]:kind?[-.61,0,.61]:[0]
  const across=kind===2?[-1.33,-.35,.62]:[0]
  for(const v of across)for(const u of longitudinal){
    const [x,z]=location(stop,u,v)
    if(abs(data.land(x,z)-y)>.146||occupied(x,z)||reserved(data,x,z)||
      data.crossings.at(x,z,.5,.8)||data.shore.signed(x,z)<1.8||
      !freeOfWalls(data,x,z,.87)||!clearOfRoads(data,x,z,kind===2?.52:.68))return false
  }
  // Leave a continuous waiting and through-walking strip before the sign.
  for(const v of kind===2?[-1.82,-1.02]:[-.81]){
    const [x,z]=location(stop,0,v)
    if(!freeOfWalls(data,x,z,.62)||abs(data.land(x,z)-y)>.168)return false
  }
  return true
}

// The survey point may be on the bus lane itself. Keep the observed side
// of the road and test progressively smaller footprints beside that kerb.
export function placePlatforms(data,places){
  const source=platforms(data)
  const occupied=setBack(places)
  const placements=[]
  for(let index=0;index<source.length;index++){
    const [mx,mz,name,shelter,lines]=source[index]
    const x=mx/8,z=mz/8
    if(occupied(x,z))continue
    const near=data.road(x,z,25)
    if(!near||near.f.flags&3||near.f.type<17||near.f.type>19||near.f.h<3.2)continue
    let dx=cos(near.yaw),dz=sin(near.yaw)
    if((x-near.x)*dx+(z-near.z)*dz<0){dx=-dx;dz=-dz}
    const angle=round(4096*atan2(dx,-dz))
    const covered=shelter>0||shelter===0&&name&&(lines||near.f.h>=11)
    search: for(let kind=covered?2:name?1:0;kind>=0;kind--){
      const r=near.f.h/2+(kind===2?2.34:1.38)
      for(const slide of [0,-2.1,2.1,-4.25,4.25]){
        const a=round((near.x+dx*r-dz*slide)*16),b=round((near.z+dz*r+dx*slide)*16)
        if(hypot(a/16-x,b/16-z)>min(17,near.f.h*.5+8))continue
        const item=[index,a,b,angle,kind]
        const p=landing(data,source,item)
        if(!buildable(data,p,occupied))continue
        installLanding(data,p)
        placements.push(item)
        break search
      }
    }
  }
  return placements
}
