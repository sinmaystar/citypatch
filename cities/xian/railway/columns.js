import {key,closest} from '../../../src/engine/survey/data.js'
import {onApproach} from '../metro/layout.js'
import {freeOfWalls,clearOfRoads} from '../streets/verge.js'
import {bankShuttle} from './cant.js'
import {routes,point} from './routes.js'
import {railPortals} from './portals.js'
import {baSpan,clearOpening,riverBeams} from './bahe.js'
import {depth} from './pairs.js'

const {abs,hypot,ceil,floor,atan2,cos,sin,min,max,PI}=Math
const shifts=[0,-2.7,2.7,-5.2,5.2,-8.1,8.1]
const median=Array.from({length:19},(_,k)=>ceil(k*.5)*.54*(k%2?1:-1))
const edges=[]
for(let t=5.06;t<26.5;t+=.65)edges.push(t)
const radius=frame=>frame.rapid===0?.656:frame.river?1.498:.818

// Intersect a normal to the outbound alignment with the return track.
// The chainages diverge at tight curves. Do not assume equal lengths.
function cross(run,back,d,separate){
  const a=point(run,d),p=point(run,d-2.1),q=point(run,d+2.1)
  const len=hypot(q.x-p.x,q.z-p.z),u=(q.x-p.x)/len,v=(q.z-p.z)/len
  let t=back.distance*(1-d/run.distance)
  for(let i=0;i<3;i++){
    const b=point(back,t)
    t+=(b.x-a.x)*u+(b.z-a.z)*v
  }
  const b=point(back,t),span=hypot(a.x-b.x,a.z-b.z)
  const split=abs(a.y-b.y)>.7||span>14.75
  if(separate&&!split||span<1)return
  const rapid=run.line
  if(split){
    const p=separate?b:a
    return {x:p.x,z:p.z,y:p.y+.008-depth({rapid},p.x,p.z),c:-v,s:u,twin:0,rapid,d,diff:0}
  }
  const x=.5*(a.x+b.x),z=.5*(a.z+b.z)
  const y=min(a.y,b.y)+.008-depth({rapid},x,z)
  return {x,z,y,c:-v,s:u,twin:span,rapid,d,diff:a.y-b.y}
}

function seat(data,rails,frame,r,offset){
  const x=frame.x+frame.c*offset,z=frame.z+frame.s*offset
  if(!clearOfRoads(data,x,z,r+.334))return
  if(!freeOfWalls(data,x,z,r+.413)||onApproach(x,z,r+.4))return
  const y=data.land(x,z)
  if(frame.y<y+1.68)return
  const bin=key(floor(x/64),floor(z/64))
  for(const f of rails.get(bin)??[]){
    const hit=closest(f,x,z,(r+(f.rapid===0?1.38:1.96))**2)
    if(!hit)continue
    const h=data.roadY(f,hit.x,hit.z)
    if(h>y-.18&&h<frame.y-.16)return
  }
  return {x,y,z,r,offset}
}

// One column on the median is preferred. If both tracks are above
// through lanes, try a portal using the first free strip on each side.
function locate(data,rails,frame,portal){
  const r=radius(frame)
  if(!portal){
    for(const v of median){
      const q=seat(data,rails,frame,r,v)
      if(q)return [q]
    }
    return
  }
  const pair=[]
  for(const side of [-1,1]){
    for(const t of edges){
      const q=seat(data,rails,frame,r+.105,side*t)
      if(q){pair.push(q);break}
    }
  }
  if(pair.length<2||pair[1].offset-pair[0].offset>41)return
  return pair
}

function section(run,back,t,separate){
  const frame=cross(run,back,t,separate)
  if(frame?.twin&&baSpan(run,t)){frame.river=true;frame.haunch=1.6}
  return frame
}

// Store offsets by index so the replay uses the solver's exact doubles,
// even after several additions of the 65 cm step on a portal approach.
function choice(d,q){
  if(!q)return null
  const shift=shifts.findIndex(delta=>d+delta===q.d)
  const [a,b]=q.columns
  return b?[shift,edges.indexOf(-a.offset),edges.indexOf(b.offset)]:[shift,median.indexOf(a.offset)]
}

function restore(data,rails,run,back,d,separate,row){
  if(!row||!Number.isFinite(shifts[row[0]]))return
  const q=section(run,back,d+shifts[row[0]],separate)
  if(!q)return
  const offsets=row.length===2?[median[row[1]]]:[-edges[row[1]],edges[row[2]]]
  if(!offsets.every(Number.isFinite))return
  const r=radius(q)+(offsets.length===2?.105:0)
  q.columns=offsets.map(v=>seat(data,rails,q,r,v))
  if(q.columns.every(Boolean))return q
}

function place(data,rails,run,back,d,separate){
  const choices=[]
  for(const delta of shifts){
    const t=d+delta
    if(t<0||t>run.distance)continue
    if(run.stops.some(q=>abs(t-q.d)<q.station.w/2+1.8))continue
    const frame=section(run,back,t,separate)
    if(!frame||frame.y<data.land(frame.x,frame.z)+1.61)continue
    choices.push(frame)
    const pcs=locate(data,rails,frame,false)
    if(pcs){
      frame.columns=pcs
      if(abs(pcs[0].offset)<=.59)return frame
    }
  }
  let best=Infinity,result
  for(const frame of choices){
    const cols=frame.columns??locate(data,rails,frame,true)
    if(!cols)continue
    const score=abs(cols[0].offset)+abs(frame.d-d)*.34+(cols.length>1?cols[1].offset:0)
    if(score<best){
      frame.columns=cols
      best=score
      result=frame
    }
  }
  return result
}

function register(data,tiles,q){
  const {columns,y,twin,rapid}=q
  q.yaw=atan2(q.s,q.c)
  const reach=twin*.5+(rapid===0?1.054:1.554)
  q.a=min(-reach,columns[0].offset-1.038)
  q.b=max(reach,columns.at(-1).offset+1.038)
  const crown=rapid===0?.628+.347*(depth(q,q.x,q.z)-1.39):.628
  q.thick=min(max(crown,.28+(q.b-q.a)*.054),1.735,y-max(...columns.map(p=>p.y))-1.12)
  for(const p of columns){
    const pts=[]
    for(let i=0;i<10;i++){
      const a=i*PI*.2
      pts.push(p.x+p.r*cos(a),p.z+p.r*sin(a))
    }
    data.obstacle(pts,p.y,y-p.y-.14)
  }
  const id=key(floor(q.x/256),floor(q.z/256))
  if(!tiles.has(id))tiles.set(id,[])
  tiles.get(id).push(q)
}

export function railColumns(data,tiles,rails,tracks=data.ways,frames,record){
  const lines=data.railLines=routes(data,tracks)
  bankShuttle(lines,tracks)
  railPortals(data,rails)
  let slot=0
  for(const run of lines){
    if(!run.outbound)continue
    const back=lines.find(q=>q.line===run.line&&!q.outbound&&q.eastern===run.eastern)
    const count=ceil(run.distance/(run.line===0?27.5:31.5))
    const river=[]
    function choose(d,separate){
      if(frames){
        const row=frames[slot++]
        if(row===null)return
        const q=restore(data,rails,run,back,d,separate,row)
        if(q)return q
        frames=undefined
      }
      const q=place(data,rails,run,back,d,separate)
      if(record)record.push(choice(d,q))
      return q
    }
    let previous=-100
    for(let i=0;i<count;i++){
      const d=run.distance*(i+.5)/count
      if(baSpan(run,d)&&clearOpening(d))continue
      const q=choose(d)
      if(!q||q.d<previous+13.6)continue
      register(data,tiles,q)
      if(q.river)river.push(q)
      if(!q.twin){
        const other=choose(d,true)
        if(other)register(data,tiles,other)
      }
      previous=q.d
    }
    if(river.length)riverBeams(data,river,t=>cross(run,back,t))
  }
}
