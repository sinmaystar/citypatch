import {Group,Vector4} from 'three'
import {metroTraffic} from '../railway/fleet.js'
import {service} from './path.js'
import {trainPaint} from './paint.js'
import {coach,pose} from './model.js'

function station(scene,data,u,track){
  const run=service(data,track)
  const {site,coaches}=run
  const direction={value:1}
  const group=new Group()
  group.visible=false
  let meshes,previous
  return (t,p)=>{
    const distance=(p.x-site.x)**2+(p.z-site.z)**2+(p.y-site.grade)**2
    if(distance>(group.visible?2250:2000)**2){
      if(group.visible)run.clear()
      group.visible=false
      return
    }
    if(!meshes){
      const paint=trainPaint(u,direction)
      meshes=coaches.map(car=>coach(group,paint,car))
      scene.add(group)
    }
    run.advance(group.visible?t-previous:0,p)
    previous=t
    group.visible=true
    const a=run.sample(run.at-run.half+2),b=run.sample(run.at),c=run.sample(run.at+run.half-2)
    u.xaRear.value.set(a.x,a.z,b.x,b.z)
    u.xaNose.value.set(b.x,b.z,c.x,c.z)
    direction.value=+run.east
    for(let i=0;i<meshes.length;i++)pose(meshes[i],coaches[i])
  }
}

export function railTraffic(scene,data,u){
  // Both station visibility discs are disjoint. Share two short line
  // segments for the moving shadow and extinguish them outside the yard.
  u.xaRear={value:new Vector4()}
  u.xaNose={value:new Vector4()}
  const metro=metroTraffic(scene,data,u)
  const routes=data.stations.tracks.map(track=>station(scene,data,u,track))
  return (t,p)=>{
    u.xaRear.value.setScalar(80000)
    u.xaNose.value.setScalar(80000)
    for(const route of routes)route(t,p)
    metro(t,p)
  }
}
