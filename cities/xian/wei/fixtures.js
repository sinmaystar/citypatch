import {lamp} from '../chanba/parks.js'
import {freeOfWalls,clearOfRoads} from '../streets/verge.js'

const {PI,atan2}=Math
function marker(park,plaque,x,z,angle){
  const site=park.add('marker',x,z,{plaque,angle,y:park.data.land(x,z)+.114})
  park.block(site,0,0,.313,.313,2.386)
  park.block(site,0,0,1.62,.174,2.09,1.49)
  park.plot(site,1.95,.74,null)
}

export function fixtures(park,points){
  const free=(x,z,r)=>!park.reserve(x,z,r)&&freeOfWalls(park.data,x,z,r)&&clearOfRoads(park.data,x,z,r)
  let next=16
  let signs=98
  for(const p of points){
    const angle=atan2(-p.dx,p.dz)
    if(p.l>=next){
      const x=p.x+p.dx*6.05,z=p.z+p.dz*6.05
      if(free(x,z,.28)){
        lamp(park,x,z,PI+angle,5.83)
        next=p.l+23
      }
    }
    if(p.l>=signs&&next-p.l>7&&next-p.l<20){
      const x=p.x+p.dx*6.87,z=p.z+p.dz*6.87
      if(free(x,z,.97)){
        marker(park,'greenway',x,z,PI*.5+angle-.23)
        signs=p.l+335
      }
    }
  }
  marker(park,'timber',-4014.73,-16102.45,-2.037)
  marker(park,'timber',-4414.6,-16001.65,2.66)
  marker(park,'landing',-4091.65,-15975.15,2.92)
  marker(park,'landing',-4138.9,-15917.87,2.51)
}
