import {installPiers} from './piers.js'
import {courtFrame,dimensions,fixtures} from './courts.js'
import {transformPoint} from './footprint.js'
import {Space} from './space.js'

import {openShelters} from './survey/shelters.js'
import {surveySurface} from './survey/surface.js'
import {quayWater} from './quay.js'
const trunk={palm:.14,'rain-tree':.43,ketapang:.32,evergreen:.24,casuarina:.23,willow:.36}

export function* plantings(plants){
  for(const row of plants){
    for(let i=0;i<(row.count??1);i++){
      const x=row.x+i*(row.dx??0),z=row.z+i*(row.dz??0)
      yield {...row,x,z,yaw:(row.yaw??0)+i*2.39996,scale:(row.scale??1)*(1+.073*Math.sin(i*4.72))}
    }
  }
}

function courts(rows,space){
  const all=rows.map(({id,kind,x,z,width,depth,yaw,name})=>{
    const size=dimensions(kind,width,depth)
    if(!size)throw Error('Court '+id+' is too small for '+kind)
    const court=courtFrame(id,kind,x,z,yaw,size)
    const y=space.land(x,z)+.047
    Object.assign(court,{name,y,floor:y,center:{x,y,z}})
    fixtures(court,(u,v,w,d,top,bot=0)=>{
      const c=court.point(u,v)
      space.block(c.x,c.z,w*.5,d*.5,c.y+bot,c.y+top,'metal',yaw)
    })
    return court
  })
  function at(x,z,pad=0,upTo=Infinity){
    return all.find(q=>{
      const {u,v}=q.local(x,z)
      return upTo>=q.y&&Math.abs(u)<=q.w+pad&&Math.abs(v)<=q.l+pad
    })
  }
  return {all,at}
}

// Positions and fixture masks are consumed by the game AND the pack checks.
// These dimensions are in the furnishing's local, unrotated coordinate frame.
function furniture(space,items){
  const fixtures={
    lantern:[0,0,.09,.09,4.36],bench:[0,0,.92,.32,.84],bollard:[0,0,.115,.115,.63],
    planter:[0,0,.635,.265,.55],jetty:[0,0,.15,.15,.46],awning:[0,0,.12,.12,2.74],
    'cycle-rack':[0,0,.84,.18,.79],kiosk:[0,0,2.05,1.16,2.68],parasol:[0,0,.78,.78,.86],
    dining:[0,0,.86,.69,.8],sign:[0,0,.045,.045,2.14]
  }
  for(const item of items){
    const [x,z,hx,hz,h]=fixtures[item.kind]
    const p=transformPoint({...item,y:0},{x,y:0,z})
    const y=space.land(p.x,p.z)
    space.block(p.x,p.z,hx,hz,y,y+h,'metal',item.yaw)
  }
}

export function districtSpace(plan,survey,surface){
  const map={courts:[],plants:[],furnishings:[],blocks:[],lots:[],stops:[],
    ...plan,...(surface??(survey?surveySurface(plan,survey):quayWater(plan)))}
  const space=new Space(map)
  map.courts=courts(map.courts,space)
  if(survey){survey.courts=map.courts;openShelters(survey)}
  else map.ground=(x,z,upTo)=>map.courts.at(x,z,0,upTo)?.y??map.land(x,z)
  for(const b of map.blocks)space.block(b.x,b.z,b.width*.5,b.depth*.5,0,b.height,'stone',b.yaw)
  for(const p of plantings(map.plants)){
    const radius=trunk[p.kind]*p.scale
    const y=map.land(p.x,p.z)
    if(radius)space.block(p.x,p.z,radius,radius,y,y+5*p.scale,'wood')
  }
  furniture(space,map.furnishings)
  map.piers=installPiers(space,map.piers??[])
  return space
}
