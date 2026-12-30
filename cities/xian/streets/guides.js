import {closest,key} from '../../../src/engine/survey/data.js'
import {laneCount} from '../transit/signals.js'
import {marketLane} from '../transit/market.js'
import {busSites,labelOffset} from './bus-paint.js'
import {school,turnLane,pitch} from './stencils.js'
import {marks,firstRow,secondRow,zebraReach} from './arrows.js'

const {abs,floor,hypot,round}=Math
const {bar,through,left,right,first,repeat,stripe,midblock}=marks
const forwards=[2],twoWay=[2,-2]

// A divided junction can have several signal nodes. Follow the through
// arm across the median to find exits from the far carriageway as well.
function exits(data,q){
  const {ux,uz}=q
  let turns=0
  const nodes=[[q.x,q.z]]
  for(const [x,z] of nodes){
    const local=data.lines.get(key(floor(x/64),floor(z/64)))
    for(const f of local??[]){
      if(f.type>18||f.h<=3||f.flags&3||f.arc||f.gate||marketLane(f))continue
      const p=f.pts
      for(let i=0;i<p.length;i+=2){
        if(p[i]!==x||p[i+1]!==z)continue
        for(const step of f.flags&4?forwards:twoWay){
          const j=i+step
          if(j<0||j>=p.length)continue
          const a=p[j],b=p[j+1],dx=a-x,dz=b-z,d=hypot(dx,dz)
          if(!d)continue
          const along=ux*dx+uz*dz
          if(along>.82*d){
            const span=hypot(a-q.x,b-q.z)
            if(span>=31)turns|=through
            else if(!nodes.some(([u,v])=>u===a&&v===b))nodes.push([a,b])
          }else if(along>-.51*d)turns|=ux*dz>uz*dx?right:left
        }
      }
    }
  }
  return turns
}

// Match the same cumulative metres as spans(), even if a survey vertex
// divides a single arrow or the road runs in the reverse direction.
function location(f,x,z,limit){
  const hit=closest(f,x,z,limit)
  if(!hit)return
  const p=f.pts
  let station=0,length=0
  for(let i=2;i<p.length;i+=2){
    const d=hypot(p[i]-p[i-2],p[i+1]-p[i-1])
    if(i===hit.i)station=length+hit.t*d
    length+=d
  }
  return {station,length,i:hit.i}
}

function stop(data,q,add){
  if(!q.crossing&&!(q.overpass&&q.span>=q.stop+.43))return
  const {x,z,ux,uz,f}=q
  const hit=location(f,x-ux*q.stop,z-uz*q.stop)
  if(!hit)return
  const {station,i,length}=hit,p=f.pts
  const dir=(p[i]-p[i-2])*ux+(p[i+1]-p[i-1])*uz>0?1:-1
  const room=dir>0?station:length-station
  const pocket=turnLane(q,room)
  const diagonal=abs(x-school.x)<1&&abs(z-school.z)<1
  let turns=room>=10.5&&f.h/laneCount(f)>=2.55?exits(data,q):0
  if(pocket&&!pocket.left)turns&=~left
  add(f).push({station,dir,room,stop:q.stop,code:bar|turns,entry:q.overpass?q:null,
    diagonal,bays:pocket?.bays??0})
}

function crossing(c,owned,add){
  for(const {from,to,f} of c.surfaces){
    if(!owned.has(f)||marketLane(f))continue
    // A signal leaves 2.4 m between the bar and the crossing street.
    // Keep the near edge on the landing and trim the hidden far edge.
    const r=.5*(from+to),trim=c.depth>1.5?0:.4
    const hit=location(f,c.x-r*c.uz-c.ux*trim,c.z+r*c.ux-c.uz*trim)
    if(hit)add(f).push({station:hit.station,dir:0,extended:f!==c.surfaces[0].f,
      code:c.depth>1.5?midblock:stripe})
  }
}

export function guides(data,tile,owned){
  const ways=new Map()
  if(!data.crossings)return ways
  function add(f){
    if(!ways.has(f))ways.set(f,[])
    return ways.get(f)
  }
  // Include approaches from adjacent tiles, even when the road spans
  // a streaming seam, the median or a second crossing on the same way.
  const {x,z}=tile,reach=128+80
  for(let a=x-256;a<=x+256;a+=256)for(let b=z-256;b<=z+256;b+=256){
    const {lights,crossings}=data.crossings.get(data.tile(a,b))
    for(const q of lights){
      if(!owned.has(q.f)||abs(q.x-x-128)>reach||abs(q.z-z-128)>reach||marketLane(q.f))continue
      stop(data,q,add)
    }
    for(const c of crossings){
      if(abs(c.x-x-128)<=reach&&abs(c.z-z-128)<=reach)crossing(c,owned,add)
    }
  }
  for(const [f,all] of ways){
    // Opposing mapped pins can each project the same zebra across the
    // median. Keep a single set of stripes clear of the nearer stop.
    const rows=all.filter(q=>q.dir||!all.some(r=>!r.dir&&r!==q&&(
      q.extended&&!r.extended&&r.code===q.code&&abs(r.station-q.station)<3||
      q.code===midblock&&r.code===stripe&&abs(r.station-q.station)<5)))
    ways.set(f,rows)
    for(const q of rows){
      if(q.code<=bar||!q.dir)continue
      // At Bianjiacun the surveyed zebra runs between bays one and two.
      if(q.bays&&rows.some(r=>r.code===midblock&&abs(q.station-r.station-10)<.4))q.bays=-q.bays
      const free=d=>q.room>=d+3.5&&!rows.some(r=>r!==q&&abs(q.station-q.dir*d-r.station)<5)
      if(free(firstRow))q.code|=first
      if(free(secondRow))q.code|=repeat
    }
  }
  for(const site of busSites){
    if(abs(site.x-x-128)>reach||abs(site.z-z-128)>reach)continue
    for(const f of owned){
      if(f.type!==18||(f.flags&7)!==4||f.h<6||laneCount(f)!==2)continue
      const hit=location(f,site.x,site.z,.25)
      if(!hit||(f.pts[hit.i+1]-f.pts[hit.i-1])*site.dir<=0)continue
      add(f).push({station:hit.station,bus:site.red?-labelOffset:labelOffset,shared:site.shared})
    }
  }
  return ways
}

// Four signed shorts per asphalt vertex. Centimetres to the two stop
// bars and the nearest zebra interpolate on the original graded triangles.
// One-way approaches use the reverse slot for a bay count, negative
// where the queue spans a second zebra. On a service lane a large
// offset distinguishes a bus label from a count. Its sign selects the
// red borders. The last word selects the junction stencils.
export function section(rows,a,b){
  const m=(a+b)*.5
  let forward,reverse,walk,service
  for(const q of rows){
    const d=q.station-m
    if(q.bus){
      // The Nanshaomen stop is 60.25 m beyond the inscription.
      if(abs(d)<28||q.shared&&d<0&&d> -64)service=q
    }else if(!q.dir){
      if(abs(d)<=zebraReach&&(!walk||abs(d)<abs(walk.station-m)))walk=q
    }else if(q.dir*d>=-q.stop-1.6&&q.dir*d<=Math.max(35,abs(q.bays)*pitch+6)){
      if(q.dir>0){
        if(!forward||d<forward.station-m)forward=q
      }else if(!reverse||d>reverse.station-m)reverse=q
    }
  }
  if(!forward&&!reverse&&!walk&&!service)return
  const diagonal=forward?.diagonal||reverse?.diagonal
  const code=(forward?.code??0)|((reverse?.code??0)<<6)|(walk?.code??0)
  return {forward,reverse,walk,service,code:diagonal?code|school.flag:code}
}

export function writeGuide(out,q,along){
  if(!q){
    out.push(0,0,0,0)
    return
  }
  const {forward,reverse,walk,service,code}=q
  out.push(forward?round(100*(forward.station-along)):0,
    reverse?round(100*(along-reverse.station)):
      service?service.bus+round(100*(along-service.station)):forward?.bays??0,
    walk?round(100*(walk.station-along)):0,code)
}
