import {ceiling} from '../canopy/horizon.js'
import {key} from '../../../src/engine/survey/data.js'

const {abs,floor,hypot,min,max,ceil}=Math
const compact=[344,478,782,1250,1800]
const normal=[414,748,1390,2180,3640]

function level(d,ranges,last){
  for(let i=0;i<ranges.length;i++){
    // Retain the previous level for a band wider than a typical camera
    // orbit. Steering back and forth on a seam must not rebuild a tile.
    const shift=last==null?0:last>=2-i?32:-26
    if(d<ranges[i]+shift)return 2-i
  }
  return -3
}

export function plan(data,loaded,p,lightweight){
  const height=max(0,p.y-data.land(p.x,p.z))
  const high=height>440
  const view=high?(lightweight?4400:6750):lightweight?2240:3850
  const ranges=high?[0,0,1060,1600,view]:lightweight?compact:normal
  const wanted=new Map(),jobs=[]
  function add(key,x,z,level,d,tile){
    wanted.set(key,level)
    if(loaded.get(key)?.level===level)return
    jobs.push({key,x,z,level,tile,priority:d})
  }
  const cx=floor(p.x/256),cz=floor(p.z/256),n=ceil(view/256)+1
  for(let j=cz-n;j<=cz+n;j++)for(let i=cx-n;i<=cx+n;i++){
    const x=i*256,z=j*256
    const dx=x+128-p.x,dz=z+128-p.z
    const d=hypot(dx,dz)
    if(d>view+32)continue
    const id=key(i,j),prev=loaded.get(id)?.level
    const band=level(hypot(d,min(600,height*.74)),ranges,prev)
    if(band< -2)continue
    const detail=data.anchors.has(id)
    if(!detail&&(band===-2||height>ceiling&&band===-1))continue
    if(loaded.get(id)?.level===band)wanted.set(id,band)
    else add(id,x,z,band,d+25,data.tile(x,z))
  }
  const size=512,radius=lightweight?(high?14:6):(high?20:12)
  const {west,east,north,south}=data.bounds
  const i0=floor(p.x/size),j0=floor(p.z/size)
  for(let j=j0-radius;j<=j0+radius;j++)for(let i=i0-radius;i<=i0+radius;i++){
    const x=i*size,z=j*size
    if(x+size<west||x>=east||z+size<north||z>=south)continue
    // Distance to the edge prevents the ground becoming coarse at the
    // corner of the player's own tile, even at low camera height.
    const d=hypot(max(0,abs(p.x-x-256)-256),max(0,abs(p.z-z-256)-256))
    if(d>radius*size)continue
    let detail=!high&&d<172&&(data.shore.nearby(x,z)||z>21200)?4:lightweight?d<216&&!high?8:d<609?16:d<1220?32:64:
      d<900&&!high?8:d<2024?16:d<3820?32:64
    // A 64 m terrain chord can bury a track by 13 cm on the west fan.
    if(detail>16&&d<3020&&data.stations?.yards.some(y=>y.intersects(x,z)))detail=16
    add('ground'+key(i,j),x,z,detail,d)
  }
  if(height<110&&data.junctions?.trackIn){
    const u=floor(p.x/64),v=floor(p.z/64)
    for(let j=v-2;j<=v+2;j++)for(let i=u-2;i<=u+2;i++){
      if(!data.junctions.trackIn(i,j))continue
      const id='ties'+key(i,j),x=i*64,z=j*64
      const d=hypot(max(0,abs(p.x-x-32)-32),max(0,abs(p.z-z-32)-32),height)
      if(d<(loaded.has(id)?87:65))add(id,x,z,2,d+43)
    }
  }
  if(data.joy){
    const key='joy'
    const d=hypot(max(1239-p.x,p.x-1409,0),max(4656-p.z,p.z-4871,0),max(0,p.y-447))
    if(d<(loaded.has(key)?132:97)){
      const shell=data.tile(1324,4776)
      // Finish the exterior before exposing the glass and indoor fittings.
      const shellJob=jobs.find(job=>job.key===shell.id)
      add(key,1324,4776,2,(shellJob?.priority??d)+3)
    }
  }
  jobs.sort((a,b)=>b.priority-a.priority)
  return {jobs,wanted}
}
