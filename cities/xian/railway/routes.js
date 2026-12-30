import names from '../overhead/lines.json' with {type:'json'}
import {local} from '../overhead/survey.js'

const {abs,hypot,ceil}=Math

// There are two connected components per alignment, plus a second
// above-ground section of Line 5. The west end of Line 5 includes
// two short spurs. Follow the longer branch through each turnout.
function graph(tracks,name){
  const nodes=new Map()
  function vertex(x,z,f){
    const key=x+1048576*z
    if(!nodes.has(key))nodes.set(key,{x,z,arms:[],f})
    return nodes.get(key)
  }
  for(const f of tracks){
    if(f.rapid==null||!f.profile||f.name!==name)continue
    const p=f.pts
    let a=vertex(p[0],p[1],f)
    for(let i=2;i<p.length;i+=2){
      const b=vertex(p[i],p[i+1],f)
      if(b===a)continue
      a.arms.push({to:b,f})
      b.arms.push({to:a,f})
      a=b
    }
  }
  return nodes.values()
}

function farthest(root,seen){
  const row={node:root,d:0},queue=[row]
  seen.add(root)
  let tip=row
  for(const q of queue){
    const {node}=q
    for(const {to,f} of node.arms){
      if(seen.has(to))continue
      const d=q.d+hypot(to.x-node.x,to.z-node.z)
      seen.add(to)
      const next={node:to,d,prev:q,f}
      queue.push(next)
      if(d>tip.d)tip=next
    }
  }
  return tip
}

function trace(data,start,seen){
  const end=farthest(start,seen)
  const points=[]
  let q=farthest(end.node,new Set()),d=0
  while(q.prev){
    const {node,prev,f}=q,{x,z}=node
    const dx=prev.node.x-x,dz=prev.node.z-z
    const length=hypot(dx,dz),n=ceil(length/5.8)
    for(let i=0;i<n;i++){
      const a=x+dx*i/n,b=z+dz*i/n
      points.push({x:a,z:b,y:data.roadY(f,a,b),d:d+length*i/n})
    }
    q=prev
    d+=length
  }
  const {x,z,f}=q.node
  points.push({x,z,y:data.roadY(f,x,z),d})
  return points
}

function platform(station,points){
  let nearest
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    if(abs(a.x-station.x)>84||abs(a.z-station.z)>84)continue
    const [u,v]=local(station,a.x,a.z),[x,z]=local(station,b.x,b.z)
    const t=(station.halt-u)/(x-u)
    if(!(t>=0&&t<=1))continue
    const side=v+t*(z-v)
    for(const center of station.center){
      const error=abs(side-center)
      if(error>.26||nearest&&nearest.error<=error)continue
      const right=(x>u)===(center===station.center[1])
      nearest={station,d:a.d+t*(b.d-a.d),right,error}
    }
  }
  return nearest
}

function reverse(points){
  const total=points.at(-1).d
  points.reverse()
  for(const p of points)p.d=total-p.d
}

function route(data,points,line){
  const a=points[0],b=points.at(-1)
  const forward=line===0?b.z>a.z:line===3||line===10?b.z<a.z:b.x>a.x
  const stops=[]
  for(const station of data.overhead.sites){
    if(station.line!==line)continue
    const q=platform(station,points)
    if(q)stops.push(q)
  }
  if(!stops.length)return
  const distance=b.d
  const right=stops.filter(q=>q.right).length>stops.length*.5
  if(!right){
    reverse(points)
    for(const q of stops)q.d=distance-q.d
  }
  stops.sort((a,b)=>a.d-b.d)
  return {points,line,outbound:forward===right,stops,distance,eastern:line===5&&a.x>0}
}

export function routes(data,tracks=data.ways){
  const list=[]
  for(const [id,name] of Object.entries(names)){
    const seen=new Set()
    for(const node of graph(tracks,name)){
      if(seen.has(node))continue
      const run=route(data,trace(data,node,seen),Number(id))
      if(run)list.push(run)
    }
  }
  return list
}

export function point(run,s,out={}){
  const {points}=run
  let lo=0,hi=points.length-1
  while(hi>lo+1){
    const i=(lo+hi)>>1
    if(points[i].d<s)lo=i
    else hi=i
  }
  const a=points[lo],b=points[hi],t=(s-a.d)/(b.d-a.d)
  out.x=a.x+(b.x-a.x)*t
  out.y=a.y+(b.y-a.y)*t
  out.z=a.z+(b.z-a.z)*t
  if(run.line===0)out.cant=(a.cant??0)*(1-t)+(b.cant??0)*t
  return out
}
