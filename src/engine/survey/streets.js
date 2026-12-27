import {closest,key as tileKey} from './data.js'

const {hypot,abs,min,max,floor}=Math
const key=(x,z)=>x*8+z*8388608
const rate=[1,.91,.77,.6]
export const motorPace=edge=>rate[edge.f.type-16]
const motorWay=f=>f.type<=19&&!(f.flags&2)
const footWay=f=>f.type>=17&&f.type<=20&&!(f.flags&2)
const emptyHistory={root:{path:[]},step:p=>p,identity:(_state,edge)=>edge}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Survey polylines preserve the sampled vertices. Connect only shared samples
// and endpoints; crossing lines without a common sample stay separate.
export class SurveyStreets{
 constructor(sg,{walking=false,walk}={}){
  this.sg=sg
  this.walking=walking
  this.walk=walk
  this.joints=new Map()
  this.spans=new WeakMap()
  this.accepts=walking?footWay:motorWay
  const paths=sg.ways.filter(this.accepts)
  let signature=2166136261
  for(const [x,z] of this.junctions(paths)){
    const k=key(x,z)
    if(this.joints.has(k))continue
    this.joints.set(k,{x,z,index:this.joints.size,next:[]})
    signature=Math.imul(signature^x*8,16777619)
    signature=Math.imul(signature^z*8,16777619)
  }
  this.signature=signature
  for(const f of paths){
   const a=f.pts,list=[]
   let index=0,node=this.joints.get(key(a[0],a[1])),s=0
   for(let i=2;i<a.length;i+=2){
    s+=hypot(a[i]-a[i-2],a[i+1]-a[i-1])
    const end=this.joints.get(key(a[i],a[i+1]))
    if(!end||s<.05)continue
    const forward={f,start:node,end,length:s,first:index,last:i,step:2}
    const reverse=!walking&&f.flags&4?null:{f,start:end,end:node,length:s,first:i,last:index,step:-2}
    node.next.push(forward)
    if(reverse)end.next.push(reverse)
    list.push({forward,reverse})
    node=end;index=i;s=0
   }
   this.spans.set(f,list)
  }
 }
 *junctions(paths){
  const vertices=new Map()
  for(const f of paths){
    const a=f.pts
    for(let i=0;i<a.length;i+=2){
      const x=a[i],z=a[i+1],k=key(x,z)
      const seen=vertices.get(k)
      const endpoint=i===0||i===a.length-2
      if(seen===true)continue
      if(endpoint||seen&&seen!==f){
        vertices.set(k,true)
        yield [x,z]
      }else vertices.set(k,f)
    }
  }
 }
 nearest(p,radius=160){
  const road=this.sg.road(p.x,p.z,radius)
  if(!road)return null
  const list=this.spans.get(road.f)
  const pair=list?.find(b=>b.forward.last>=road.i)
  if(!pair)return null
  return {...road,...pair}
 }
 nearby(p,origin,limit){
  const sg=this.sg,radius=this.walking?48:110,{x,z}=p
  const seen=new Set(),found=[]
  for(let i=floor((x-radius)/64);i<=floor((x+radius)/64);i++)
  for(let j=floor((z-radius)/64);j<=floor((z+radius)/64);j++){
    for(const f of sg.lines.get(tileKey(i,j))??[]){
      if(!this.accepts(f)||seen.has(f))continue
      seen.add(f)
      const hit=closest(f,x,z,radius*radius)
      if(!hit)continue
      const pair=this.spans.get(f)?.find(item=>item.forward.last>=hit.i)
      if(!pair)continue
      const y=sg.roadY(f,hit.x,hit.z)
      const grade=origin&&Number.isFinite(p.y)?min(18,abs(y-p.y)):(f.flags&1)?5:0
      found.push({...hit,...pair,cost:Math.sqrt(hit.d2)+grade*2+(this.walking&&f.type!==20?5:0)})
    }
  }
  return found.sort((a,b)=>a.cost-b.cost).slice(0,limit)
 }
 access(p,origin){return this.nearby(p,origin,1)[0]}
 history(){return emptyHistory}
 outgoing(_vehicle,edge){return edge.end.next}
 forbidden(){return false}
 pace(edge){
  return this.walking?(edge.f.type===20?1:.86):motorPace(edge)
 }
 lowerBound(goals){
  return p=>{
    let minimum=Infinity
    for(const edge of goals)minimum=min(minimum,gap(p,edge.finish)+edge.bias)
    return minimum
  }
 }
 route(p,q,options={}){
  const origin=options.approach?null:this.access(p,true)
  const destination=this.access(q,false)
  if(!destination||!options.approach&&!origin)return null
  const initial=origin?[origin]:[]
  let route=this.search(initial,[destination],options)
  if(!route){
    const from=origin?this.nearby(p,true,8):[]
    route=this.search(from,this.nearby(q,false,8),options)
  }
  if(!route||route.length<=.01)return null
  const first=route.edges[0]?.begin,last=route.edges.at(-1)?.finish
  if(this.walking)return walkLeg(route,p,q)
  if(first)route.entry=first.walk??this.walk?.(p,first)
  if(last)route.exit=last.walk??this.walk?.(last,q)
  route.start=first;route.stop=last
  return route
 }
 search(starts,ends,options={}){
  if(!ends.length||(!starts.length&&!options.approach))return null
  const {sg}=this,history=this.history()
  const vehicle={sg,graph:this,kind:options.kind??'car',path:[]}
  const goals=[],destinations=new Map(),origins=[]
  const cost=(prev,edge)=>edge.length/this.pace(edge)+(prev&&prev.f.name!==edge.f.name?8:0)
  const bias=(pt,pts)=>5*((pt.cost??0)-(pts[0].cost??0))
  // Partial edges retain the original directed edge for restriction
  // lookup. A forbidden turn into the last 2 m is still forbidden.
  for(const b of ends)for(const e of [b.forward,b.reverse])if(e){
    const part={...e,basis:e,finish:b,last:e.step>0?b.i-2:b.i,bias:bias(b,ends)}
    part.length=distance(part)
    goals.push(part)
    destinations.set(e,part)
  }
  const heap=[],known=new Map(),bound=this.lowerBound(goals)
  let best=Infinity,solution=null
  function offer(prev,finish,t){
    if(t>=best)return
    best=t;solution={prev,finish}
  }
  for(const a of starts)for(const e of [a.forward,a.reverse])if(e){
    const biasA=bias(a,starts)
    const part={...e,basis:e,begin:a,first:e.step>0?a.i:a.i-2}
    const target=destinations.get(e)
    if(target){
      const b=target.finish
      if(e.step*(a.i+2*a.t-b.i-2*b.t)<=0){
        const direct={...part,finish:b,last:target.last}
        direct.length=distance(direct)
        offer(null,direct,biasA+cost(null,direct)+target.bias)
      }
    }
    part.length=distance(part)
    origins.push([part,biasA])
  }
  if(options.approach){
    // The taxi has already committed to the incoming edge. Its plan
    // must continue from that end, not a second snap to the next lane.
    let state=history.root
    for(const row of options.before??[])state=history.step(state,row.e)
    const e=options.approach
    queue(null,e,0,history.step(state,e))
  }else for(const [edge,s] of origins)queue(null,edge,s+cost(null,edge),history.step(history.root,edge))
  let visited=0
  while(heap.length&&visited<155000){
    const top=heap[0]
    if(top.score>=best)break
    const last=heap.pop()
    if(heap.length){
      let i=0
      for(;2*i+1<heap.length;){
        let k=2*i+1
        if(k+1<heap.length&&heap[k+1].score<heap[k].score)k++
        if(heap[k].score>=last.score)break
        heap[i]=heap[k];i=k
      }
      heap[i]=last
    }
    if(known.get(top.key)!==top)continue
    visited++
    const current=top.edge,choices=this.outgoing(vehicle,current)
    vehicle.path=top.state.path
    for(const e of choices){
       if(e.f===current.f&&e.step!==current.step)continue
       if(this.forbidden(vehicle,current,e))continue
       const end=destinations.get(e.basis??e)
       if(end){
          if(!e.entry)offer(top,end,top.t+cost(current,end)+end.bias)
          else if(e.step*(end.last-e.first)>=0){
            const v={...end,start:e.start,first:e.first,entry:true,connection:e}
            v.length=distance(v)
            if(v.length<e.length+.01)offer(top,v,top.t+cost(current,v)+v.bias)
          }
       }
       const t=top.t+cost(current,e)
       if(t<best)queue(top,e,t,history.step(top.state,e))
    }
  }
  this.visited=visited
  if(!solution)return null
  const result=[solution.finish]
  for(let k=solution.prev;k;k=k.prev)if(k.edge!==options.approach||k.prev)result.push(k.edge)
  return summary(result.reverse())
  function queue(prev,edge,t,state){
    const key=history.identity(state,edge)
    if((known.get(key)?.t??Infinity)<=t)return
    const score=t+bound(edge.end)
    if(score>=best)return
    const item={key,edge,prev,state,t,score}
    known.set(key,item)
    let i=heap.length
    while(i>0){
      const parent=(i-1)>>1
      if(heap[parent].score<=item.score)break
      heap[i]=heap[parent];i=parent
    }
    heap[i]=item
  }
 }

}
function path(edge){
 const a=edge.f.pts,p=[]
 if(edge.begin)p.push(edge.begin.x,edge.begin.z)
 if(edge.entry&&!edge.begin)p.push(edge.start.x,edge.start.z)
 for(let i=edge.first+(edge.entry&&!edge.begin?edge.step:0);edge.step>0?i<=edge.last:i>=edge.last;i+=edge.step)p.push(a[i],a[i+1])
 if(edge.finish)p.push(edge.finish.x,edge.finish.z)
 return p
}
function distance(e){
 const p=path(e)
 let s=0
 for(let i=2;i<p.length;i+=2)s+=hypot(p[i]-p[i-2],p[i+1]-p[i-1])
 return s
}
function summary(edges){
 const pts=[],names=[],distance=[]
 let length=0
 for(const edge of edges){
  const a=path(edge)
  for(let j=0;j<a.length;j+=2){
   const x=a[j],z=a[j+1]
   const d=pts.length?hypot(x-pts.at(-2),z-pts.at(-1)):0
   if(pts.length&&d<.01)continue
   pts.push(x,z);names.push(edge.f.name);distance.push(length+=d)
  }
 }
 return {pts,names,distance,length,edges}
}
// Off-network access is displayed as a dotted bearing. It contributes to
// total distance but cannot be mistaken for a surveyed pavement.
function walkLeg(route,origin,goal){
 const {pts,distance,names,length}=route
 const kinds=names.map(()=>1)
 const first=gap(origin,{x:pts[0],z:pts[1]})
 const last=gap(goal,{x:pts.at(-2),z:pts.at(-1)})
 if(first>.01){
   pts.unshift(origin.x,origin.z)
   for(let i=0;i<distance.length;i++)distance[i]+=first
   distance.unshift(0);names.unshift('');kinds.unshift(0)
   kinds[1]=0
 }
 if(last>.01){
   pts.push(goal.x,goal.z)
   distance.push(distance.at(-1)+last)
   names.push('');kinds.push(0)
 }
 if(length<.48*gap(origin,goal)||distance.at(-1)>2.6*gap(origin,goal)+160)return null
 return {...route,foot:true,kinds,length:distance.at(-1)}
}
