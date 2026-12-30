import {closest,key} from '../../../src/engine/survey/data.js'

const {abs,max,floor,hypot}=Math
const height=6.08

function joined(f,g,x,z){
  const a=f.pts,b=g.pts
  for(let i=0;i<a.length;i+=2){
    if(abs(a[i]-x)>17||abs(a[i+1]-z)>17)continue
    for(let k=0;k<b.length;k+=2)if(a[i]===b[k]&&a[i+1]===b[k+1])return true
  }
  return false
}

// A short connector can separate a bridge endpoint and its first turn
// (e.g. Hanguang Gate). The edges overlap, but both lanes meet at grade.
function turn(point,road,others){
  if(!point.end||road.t>0&&road.t<1)return false
  for(const link of others){
    if(link.flags&3||link.type>19||link.gate)continue
    const p=link.pts
    const at=(i,v)=>p[i]===v.x&&p[i+1]===v.z
    const j=p.length-2
    if(at(0,point)&&at(j,road)||at(j,point)&&at(0,road))return true
  }
  return false
}

function clearance(data,f,point,dx,dz,others,road){
  const {x,z}=point,rail=f.type===22
  let rise=0
  for(const g of others){
    if(g.flags&2||g===f)continue
    if(g.bore?!rail:g.type>18||g.gate)continue
    if(rail&&!(f.flags&1)&&!g.bore)continue
    if(g.flags&1&&(!rail||f.bot<=g.bot))continue
    const r=g.h*.5+(rail?5.79:2.82)
    if(x<g.left-r||x>g.right+r||z<g.top-r||z>g.bottom+r)continue
    if(!closest(g,x,z,r*r,false,road))continue
    const q=g.pts,i=road.i,u=q[i]-q[i-2],v=q[i+1]-q[i-1]
    const length=hypot(u,v)
    if(abs(dx*v-dz*u)<(rail?.284:.435)*length)continue
    if(abs((x-road.x)*u+(z-road.z)*v)>(rail?5.25:2.85)*length)continue
    if(rail){
      const y=g.flags&1?data.grade(road.x,road.z)+height*g.bot:data.roadY(g,road.x,road.z)
      rise=max(rise,height+1.05+y-point.land)
    }else if(!joined(f,g,x,z)&&!turn(point,road,others))return height
  }
  return rise
}

// A road can itself pass over an elevated railway. At Qujiang the line
// curves back under the same span. Hold the upper layer between crossings
// so the approach grade never creates a dip over the middle of the lake.
function railDeck(data,rails,f,points,queue){
  if(!(f.flags&1)||f.type>19)return
  let first=points.length,last=-1,level=0
  const near={}
  for(let i=0;i<points.length;i++){
    const {x,z}=points[i]
    const others=rails.get(key(floor(x/64),floor(z/64)))
    if(!others)continue
    for(const g of others){
      if(g.bot>=f.bot&&g.rapid==null)continue
      const reach=(g.h+f.h)*.5+3.41
      if(!closest(g,x,z,reach*reach,false,near))continue
      const a=points[max(0,i-1)],b=points[i+1]??points[i],q=g.pts
      const u=q[near.i]-q[near.i-2],v=q[near.i+1]-q[near.i-1]
      const dx=b.x-a.x,dz=b.z-a.z
      if(abs(dx*v-dz*u)<.34*hypot(dx,dz)*hypot(u,v))continue
      const lift=data.roadY(g,near.x,near.z)-points[i].land
      if(g.bot>=f.bot&&lift>f.bot*height-3.6)continue
      first=Math.min(first,i)
      last=i
      level=max(level,lift+6.91)
    }
  }
  for(let i=first;i<=last;i++){
    const v=points[i]
    if(v.rise>=level)continue
    v.rise=level
    v.foot=false
    queue.push(v)
  }
}

// The bridge tag commonly ends at the abutment. Dropping the entire
// deck to grade in this short span leaves trucks taller than the bridge.
// Extend the ramp out along the connected, surveyed approach instead.
export function headroom(data,decks,rails,extend,finish){
  for(const rail of [true,false]){
    lift(data,decks,extend,rails,rail)
    for(const deck of decks)if((deck.f.type===22)===rail)finish(deck)
  }
  // Some short underpasses begin on the ramp of a highway bridge.
  // Fit the upper rail to the finished road at these two-level junctions.
  if(data.passages?.some(p=>p.f.profile)){
    lift(data,decks,extend,rails,true,true)
    for(const deck of decks)if(deck.f.type===22&&deck.f.rapid==null)finish(deck)
  }
}

function lift(data,decks,extend,rails,rail,adjust=false){
  const queue=[],near={}
  for(const {f,points,ramp} of decks){
    if((f.type===22)!==rail||f.rapid!=null||f.type===21||f.gate||f.flags&16)continue
    if(rail&&ramp&&!f.aboveBore)continue
    railDeck(data,rails,f,points,queue)
    for(let j=0;j<points.length;j++){
      const v=points[j]
      if(v.rise&&!adjust)continue
      const a=points[max(0,j-1)],b=points[j+1]??v
      const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
      if(d<.01)continue
      const others=data.lines.get(key(floor(v.x/64),floor(v.z/64)))
      if(!others)continue
      const rise=clearance(data,f,v,dx/d,dz/d,others,near)
      if(rise<=(v.rise??0))continue
      v.rise=rise
      v.foot=f.type===20
      queue.push(v)
    }
  }
  for(let i=0;i<queue.length;i++){
    const v=queue[i]
    if(v.end&&!v.extended){
      v.extended=true
      const list=(rail?rails:data.lines).get(key(floor(v.x/64),floor(v.z/64)))
      if(list)for(const g of list){
        if(g.flags&3||g.rapid!=null||g.arc||g.gate&&!g.bore)continue
        if(!rail&&(g.type>20||(g.type===20)!==v.foot))continue
        for(let k=0;k<g.pts.length;k+=2){
          if(g.pts[k]===v.x&&g.pts[k+1]===v.z){extend(g);break}
        }
      }
    }
    for(const {node:w,limit} of v.edges){
      const h=v.rise-limit
      if(h<=(w.rise??0)+.0001)continue
      w.rise=h
      w.foot=v.foot
      queue.push(w)
    }
  }
}
