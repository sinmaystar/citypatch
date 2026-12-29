// Node pack checks and the local planner share the actual movement hulls.
// Keep this module free of browser globals, filesystem access and network I/O.
import {Footprint,installSolids,transformPoint} from '../src/engine/footprint.js'
import {roadBlocked,dismountPoint} from '../src/engine/hulls.js'
import {V} from '../src/engine/math.js'
import {Space} from '../src/engine/space.js'
import {districtSpace} from '../src/engine/district.js'

function requireClear(condition,message){
  if(!condition)throw Error(message)
}
const tidy=x=>Math.round(x*1e5)/1e5

const origin={x:0,y:0,z:0,yaw:0}
export function checkRoute({solids,zones,route},placement=origin,neighbours=[],installed) {
  const flat=()=>placement.y
  const world=installed??new Space({land:flat,surface:flat,ground:flat,water:()=>-10,
    bounds:{west:-100000,north:-100000,east:100000,south:100000}})
  if(!installed)installSolids(world,placement,solids)
  for(const other of neighbours)installSolids(world,other,other.geometry.solids)
  const inside=p=>zones.some(v=>p.y>=v.y-.1&&p.y+1.7<v.y+v.height&&
    new Footprint(v.x,v.z,v.width/2,v.depth/2,v.y,v.y+v.height,v.yaw).covers(p.x,p.z))
  requireClear(!inside(route[0]) && inside(route.at(-1)),'CITYPATCH_PATH must enter a CITYPATCH_ZONE from outside')
  const points=route.map(p=>transformPoint(placement,p))
  const cursor={...points[0]}
  for(const [i,goal] of points.entries()){
    const start={...cursor}
    const length=Math.hypot(goal.x-start.x,goal.z-start.z)
    requireClear(length<220&&Math.abs(goal.y-placement.y)<.28,'Ground-floor route out of range')
    const n=Math.max(1,Math.ceil(length/.055))
    for(let s=0;s<=n;s++){
      const x=start.x+(goal.x-start.x)*s/n, z=start.z+(goal.z-start.z)*s/n
      if(world.move(cursor,x-cursor.x,z-cursor.z,.36,1.79,.18) || Math.hypot(cursor.x-x,cursor.z-z)>.001)
        throw new Error('Blocked doorway or furniture on CITYPATCH_PATH_'+String(i).padStart(2,'0')+' at '+[x,z].map(tidy))
    }
  }
}

export function checkLayout(map,sites,district=true,survey,custom,approaches=[]){
  const wallOwners=new Map()
  let space
  if(district||survey){
    for(const site of sites){
      const {west,east,north,south}=survey?.bounds??map.bounds
      requireClear(site.x>west&&site.x<east&&site.z>north&&site.z<south,'Outside district bounds: '+site.id)
    }
    space=custom?.createSpace?.(map,approaches)??(custom?new Space(custom):districtSpace(map,survey))
    for(const args of map.volumes??[])space.block(...args)
    const ground=(x,z)=>space.ground(x,z,space.height(x,z)+.28)
    for(const site of sites){
      if(district)requireClear(Math.abs(site.y)<=.06,'District ground is at Y = 0')
      else requireClear(Math.abs(site.y-ground(site.x,site.z))<=.2,'Align '+site.id+' to surveyed ground at y = '+tidy(ground(site.x,site.z)))
      const before=space.boxes.length
      installSolids(space,site,site.geometry.solids)
      for(const wall of space.boxes.slice(before))wallOwners.set(wall,site.id)
    }
    for(const v of map.vehicles){
      const {spec}=v
      requireClear(spec,'Missing collision model for '+v.kind)
      const y=spec.waterborne?space.map.water(v.x,v.z):v.y??ground(v.x,v.z)
      space.vehicles.push({kind:v.kind,spec,yaw:v.yaw,p:V(v.x,y,v.z)})
    }
    const entries=[map.spawn,...space.map.stops??map.stops??[],...space.map.piers??map.piers??[],...space.map.courts?.all.map(q=>q.spawn)??[]]
    for(const item of entries){
      const p={x:item.x,y:item.y??ground(item.x,item.z),z:item.z}
      requireClear(!space.move(p,0,0,.36,1.79,.18),'Obstructed arrival at '+(item.name||[item.x,item.z]))
    }
  }
  for(const site of sites){
    if(site.kind!=='home')continue
    checkRoute(site.geometry,site,space?[]:sites.filter(other=>other!==site),space)
    const start=transformPoint(site,site.geometry.route[0])
    requireClear(Number.isFinite(start.x+start.z),'Invalid route for '+site.id)
  }
  if(space){
    checkWalls(space,wallOwners)
    for(const ride of space.vehicles){
      const label=ride.kind+' at '+[ride.p.x,ride.p.z]
      requireClear(!roadBlocked(space,ride,.18,ride.spec?.height??1.5),'Obstructed parking for '+label)
      if(ride.spec.waterborne){
        const {x,z}=ride.p
        requireClear(space.land(x,z)<space.map.water(x,z)-.08,'No open water for '+label)
      }else requireClear(dismountPoint(space,ride),'No safe exit for '+label)
    }
  }
  return space
}

// A clear doorway alone can hide buildings intersecting along a side wall.
// Test the authored solids, never decorative roof bounds. Shared faces are OK.
function checkWalls(space,owners){
  for(const cell of space.cells.values()){
    for(const wall of cell){
      if(!owners.has(wall))continue
      const owner=owners.get(wall)
      const f=wall.rotated??new Footprint(
        (wall.min.x+wall.max.x)/2,(wall.min.z+wall.max.z)/2,
        (wall.max.x-wall.min.x)/2,(wall.max.z-wall.min.z)/2,wall.min.y,wall.max.y,0)
      for(const other of cell){
        const adjacent=owners.get(other)
        if(owner===adjacent||!other.intersectsBox(wall))continue
        if(other.max.y<=wall.min.y+.005||other.min.y>=wall.max.y-.005)continue
        const part=other.rotated
        const x=part?.x??(other.min.x+other.max.x)/2,z=part?.z??(other.min.z+other.max.z)/2
        const hx=part?.hx??(other.max.x-other.min.x)/2,hz=part?.hz??(other.max.z-other.min.z)/2
        if(f.intersects(x,z,Math.max(0,hx-.005),Math.max(0,hz-.005),part?.c??1,part?.s??0)){
          throw Error('Overlapping solids: '+owner+' / '+(adjacent||'map')+' at '+[x,z].map(tidy))
        }
      }
    }
  }
}
