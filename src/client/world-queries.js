import {Vector3} from 'three'
import {dismountPoint,roadBlocked} from '../engine/hulls.js'
import {key,wallsAt} from '../engine/survey/data.js'
import {xyz} from './avatar.js'

const vector=value=>new Vector3().copy(value)
const registration=new WeakMap()
let nextCollider=0

function validateVehiclePose(position,yaw,speed){
  if(!position||![position.x,position.y,position.z,yaw,speed].every(Number.isFinite))
    throw TypeError('Vehicle pose and speed must be finite')
}

function vehicleShape(spec){
  if(!spec)throw TypeError('Vehicle requires a spec')
  const {width,length,height,waterborne=false,sections,impactRetention}=spec
  if(![width,length,height].every(n=>Number.isFinite(n)&&n>0))throw TypeError('Expected positive vehicle dimensions')
  if(typeof waterborne!=='boolean')throw TypeError('Vehicle waterborne must be a boolean')
  if(impactRetention!==undefined&&!(Number.isFinite(impactRetention)&&impactRetention>=0&&impactRetention<=1))
    throw TypeError('Vehicle impactRetention must be between zero and one')
  let rows
  if(sections!==undefined){
    if(!Array.isArray(sections)||!sections.length)throw TypeError('Expected hull sections')
    rows=Array.from(sections,row=>{
      if(!Array.isArray(row)||row.length!==4)throw TypeError('Invalid compound hull section')
      const [radius,nose,tail,top]=row
      if(![radius,nose,tail,top].every(Number.isFinite)||radius<=0||nose>=tail||top<=0)
        throw TypeError('Invalid compound hull section')
      return [...row]
    })
  }
  return {width,length,height,waterborne,...rows&&{sections:rows},...impactRetention!==undefined&&{impactRetention}}
}

function vehicleObservation({id,kind,p,yaw,speed,spec,collider}){
  const {sections}=spec
  return {type:'vehicle',id,kind,position:xyz(p),yaw,speed,...spec,
    ...sections&&{sections:sections.map(row=>[...row])},...collider!==undefined&&{collider}}
}

function registeredCollider(vehicles,position,owner){
  for(const v of vehicles){
    const record=registration.get(v)
    if(v.p===position&&record&&record.owner===owner)return record.id
  }
}

export function terrainTools({space,map},bounds){
  const site=map.data??map
  const ground=(x,z,y=Infinity)=>space.ground(x,z,y)
  return Object.freeze({
    bounds:Object.freeze({...map.bounds??map.data?.bounds??bounds}),
    ground,land:(x,z)=>space.land(x,z),
    height:(x,z,y)=>space.height(x,z,y),
    surface:(x,z,y)=>map.surface(x,z,y),
    shelter:(x,z,y)=>space.map.underpass?.(x,z,y)?1:space.map.coveredDrive?.({x,y,z})??0,
    underpass:(x,z,y)=>!!space.map.underpass?.(x,z,y),
    flooded:(x,z,y)=>!space.map.underpass?.(x,z,y)&&(map.water?.(x,z)??-Infinity)+.1>y,
    cover:(x,z)=>map.cover?.(x,z)??map.data?.cover?.(x,z)??0,
    footprints(x,z,radius=0){
      const found=new Set()
      if(!site.walls||!Number.isFinite(x+z+radius))return []
      for(let i=Math.floor((x-radius)/64);i<=Math.floor((x+radius)/64);i++)
      for(let j=Math.floor((z-radius)/64);j<=Math.floor((z+radius)/64);j++){
        for(const f of wallsAt(site,key(i,j))??[])found.add(f)
      }
      const result=[]
      for(const f of found){
        if(site.destruction?.structures.hides(f)){
          const remaining=site.destruction.solids.footprint(site.destruction.structures.owner(f))
          if(remaining)result.push(remaining)
        }else result.push({left:f.left,right:f.right,top:f.top,bottom:f.bottom,height:f.h,base:site.base(f)})
      }
      return result
    },
    push:(...args)=>map.push?.(...args)??false,
    soffit:(x,z,y)=>site.soffit?.(x,z,y)??Infinity,
    occluded:(x,y,z)=>map.occluded?.(x,y,z)??false,
    inside(x,z){
      const wall=site.inside?.(x,z)
      if(wall)return {h:wall.h,base:site.base?.(wall)??space.land(x,z)}
    },
    base:wall=>wall.base,
    clear(x,z,r=.36){
      return !space.move({x,y:ground(x,z,space.land(x,z)+.28),z},0,0,r,1.79,.18)
    },
    blocked(from,to){
      const start=vector(from),ray=vector(to).sub(start)
      const distance=ray.length()
      return space.trace(start,ray.normalize(),distance)<distance
    }
  })
}

export function physicsTools(g,focus,cleanup){
  const {space}=g
  const owned=new Set()
  const world=g.damage
  cleanup(()=>{if(owned.size)space.removeBlocks(owned)})
  return Object.freeze({
    damage:world&&Object.freeze({
      trace:world.trace,strike:world.strike,alert:world.alert,ram:world.ram,blast:world.blast,
      register(owner){
        const remove=world.register(owner)
        cleanup(remove)
        return remove
      }
    }),
    block(...args){
      const box=space.block(...args)
      owned.add(box)
      return Object.freeze({
        setRoof(fn){box.roof=fn},
        setEnabled(on){box.disabled=!on}
      })
    },
    impact:point=>space.impact(vector(point)),
    move:(...args)=>space.move(...args),
    trace:(from,dir,...args)=>space.trace(vector(from),vector(dir),...args),
    bystanders(x,z,r){
      const result=[]
      for(const layer of g.map.bystanders??[]){
        for(const person of layer){
          if(person.dead||person.responding||person.visible===false||(person.occupancy??1)<=.001)continue
          if((person.x-x)**2+(person.z-z)**2<=r*r)result.push(xyz(person))
        }
      }
      return result
    },
    clearance:(from,dir,...args)=>space.cameraClearance(vector(from),vector(dir),...args),
    hullBlocked({position,yaw=0,collider,...body},{step=.2,height=body.height}={}){
      validateVehiclePose(position,yaw,0)
      const spec=vehicleShape(body)
      // Caller-local IDs may coincide. Only the registration identified
      // when the driver published this pose is excluded from the sweep.
      const vehicles=space.vehicles.filter(v=>!!v.spec.waterborne===spec.waterborne&&
        (collider===undefined||registration.get(v)?.id!==collider))
      return roadBlocked({map:space.map,cells:space.cells,vehicles},{p:position,yaw,spec},step,height)
    },
    contact({id,kind,position,yaw=0,speed=0,spec,impact},dt){
      validateVehiclePose(position,yaw,speed)
      const shape=vehicleShape(spec)
      const collider=registeredCollider(g.vehicles,position,focus)
      const body=vehicleObservation({id,kind,p:position,yaw,speed,spec:shape,collider})
      if(impact){
        validateVehiclePose(impact.position,yaw,impact.speed)
        body.impact={position:xyz(impact.position),speed:impact.speed}
      }
      return g.plugins.contact(focus,body,dt)
    }
  })
}

export function waterTools({map,space,vehicles,canFloat}){
  return Object.freeze({
    canFloat,
    level:(x,z)=>map.water(x,z),
    bed:(x,z)=>map.seaFloor?map.seaFloor(x,z):space.land(x,z)-map.water(x,z),
    depth:(x,z)=>Math.max(0,map.seaFloor?-map.seaFloor(x,z):map.water(x,z)-space.land(x,z)),
    wave:(x,z,t)=>map.wave?.(x,z,t)??0,
    vessels(x,z,r){
      return vehicles.filter(v=>v.spec.waterborne&&Math.hypot(v.p.x-x,v.p.z-z)<r).map(v=>xyz(v.p))
    }
  })
}

export function roadTools(map,lots){
  return Object.freeze({
    paths(x,z,radius){
      const lines=(map.data??map).lines
      if(!lines||!(radius>0)||!Number.isFinite(radius))return []
      const found=new Set()
      for(let i=Math.floor((x-radius)/64);i<=Math.floor((x+radius)/64);i++)
      for(let j=Math.floor((z-radius)/64);j<=Math.floor((z+radius)/64);j++){
        for(const f of lines.get(key(i,j))??[]){
          if(f.type>20||x<f.left-radius||x>f.right+radius||z<f.top-radius||z>f.bottom+radius)continue
          found.add(f)
        }
      }
      return [...found].map(f=>({type:f.type,width:f.h,points:f.pts.slice()}))
    },
    nearest(x,z,radius=35,{paths=true}={}){
      const q=(map.data??map).road?.(x,z,radius,paths)
      if(q)return {x:q.x,z:q.z,yaw:q.yaw,width:q.f.h,flags:q.f.flags,id:q.f.osm,
        name:q.f.name??'',distance:q.d}
    },
    surfaces:lots.filter(q=>['asphalt','street','cycleway'].includes(q.kind))
  })
}

export function vehicleTools(g,placements,cleanup,focus){
  const {vehicles,space}=g
  const live=new Set()
  cleanup(()=>{for(const remove of live)remove()})
  return Object.freeze({
    placements,
    add({id,kind,position,yaw=0,spec,speed=0}){
      validateVehiclePose(position,yaw,speed)
      const body={id,kind,p:position,yaw,spec:vehicleShape(spec),speed}
      registration.set(body,{id:nextCollider++,owner:focus})
      vehicles.push(body)
      function remove(){
        live.delete(remove)
        const index=vehicles.indexOf(body)
        if(index>=0)vehicles.splice(index,1)
      }
      live.add(remove)
      return Object.freeze({
        update(next){
          if(next.position)body.p=next.position
          if(next.yaw!=null)body.yaw=next.yaw
          if(next.speed!=null)body.speed=next.speed
        },
        blocked:(step,h)=>roadBlocked(space,body,step,h),
        dismount:()=>dismountPoint(space,body),
        remove
      })
    },
    nearby(x,z,r){
      return vehicles.filter(v=>Math.hypot(v.p.x-x,v.p.z-z)<=r)
        .map(v=>vehicleObservation({...v,collider:registration.get(v)?.id}))
        .concat(g.plugins?.bodies(focus,x,z,r)??[])
    }
  })
}
