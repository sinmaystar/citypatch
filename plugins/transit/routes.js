import {t as msg} from './messages.js'
import {Sailing,vessel} from './sailing.js'

function requireRoute(ok,line,error){
  if(!ok)throw Error('Transit '+line.id+' · '+error)
}

// Paths are closed fairways, split into legs by exact control point indices.
// The boarding anchor is a separate point on the shore. Never place a walker
// at the centre of the ship or infer its elevation from the deck mesh.
export function shippingPlan(routes, moorings=[]){
  if(!routes?.some(route=>route.stops?.length))throw Error('Transit needs a route with at least two piers')
  const lines=[],objects=[],destinations=[],ids=new Set()
  for(const route of routes){
    const {path,stops,name,id,craft,speed=7.5,boats=1,dwell=14,acceleration,fleet}=route
    const passenger=stops.length>0
    requireRoute(!fleet||fleet.length===boats,route,'fleet length must equal boats')
    requireRoute(!ids.has(id),route,'duplicate route')
    ids.add(id)
    let span=0
    for(const [i,p] of path.entries()){
      const next=path[(i+1)%path.length]
      const length=Math.hypot(p[0]-next[0],p[1]-next[1])
      requireRoute(length>=1,route,'overlapping channel points at '+i)
      span+=length
    }
    if(passenger){
      requireRoute(dwell>=6,route,'allow at least six seconds for boarding')
      requireRoute(span<=48000,route,'path longer than 48 km')
      requireRoute(stops.length>=2&&stops[0].at===0,route,'start the loop at a pier')
    }
    const points=[...path],used=new Set()
    for(const [index,stop] of stops.entries()){
      const {x,z,at}=stop
      requireRoute(!used.has(stop.id),route,'duplicate pier '+stop.id)
      used.add(stop.id)
      requireRoute(at<path.length&&(!index||at>stops[index-1].at),route,'invalid stop index '+at)
      const [bx,bz]=path[at],distance=Math.hypot(bx-x,bz-z)
      requireRoute(distance>=2&&distance<=22,route,'move berth closer to shore at '+stop.id)
      const yaw=Math.atan2(bx-x,z-bz)
      points[at]={...stop,index,ax:x,az:z,bx,bz,yaw:stop.yaw??yaw,near:stop.near??4.3}
      const next=stops[(index+1)%stops.length]
      destinations.push({x,z,yaw,pitch:stop.pitch??-.058,name:stop.atlasName??stop.name,en:stop.en,raw:stop.raw,
        id:'pier-'+id+'-'+stop.id,label:msg('boardingNotice',{line:name,pier:next.name})})
    }
    const line=new Sailing(name,craft,points,boats,speed,dwell,acceleration)
    requireRoute(Number.isFinite(line.duration)&&line.duration>dwell*stops.length,route,'invalid sailing time')
    line.id=id
    line.paint=route.paint
    lines.push(line)
    for(let i=0;i<boats;i++){
      const [kind,scale]=fleet?.[i]??[craft,1]
      const v=vessel(objects.length,kind,scale)
      v.line=line
      v.phase=i*line.duration/boats
      line.frame(v)
      objects.push(v)
    }
  }
  for(const [kind,x,z,yaw,scale] of moorings){
    const v=vessel(objects.length,kind,scale)
    const fx=Math.sin(yaw),fz=-Math.cos(yaw)
    Object.assign(v,{x,z,yaw,fx,fz,rx:-fz,rz:fx})
    objects.push(v)
  }
  return {lines,objects,destinations}
}

export function checkFairway(plan,space){
  const {land,water}=space.map
  for(const line of plan.lines){
    const hull=plan.objects.find(v=>v.line===line)
    for(let i=0;i<line.table.length;i+=5){
      const x=line.table[i+1],z=line.table[i+2],fx=line.table[i+3],fz=line.table[i+4]
      requireRoute(Number.isFinite(fx+fz),line,'invalid heading')
      // Check both sides at bow, amidships and stern, including the overhang
      // while turning. A clear centreline alone can cut a corner on land.
      for(const side of [-1,1])for(const length of [-.5,-.25,0,.25,.5]){
        const u=x+fz*hull.width*.5*side+fx*hull.length*length
        const v=z-fx*hull.width*.5*side+fz*hull.length*length
        requireRoute(land(u,v)<water(u,v)-.08,line,'channel reaches land at '+[u.toFixed(1),v.toFixed(1)])
      }
    }
  }
}
