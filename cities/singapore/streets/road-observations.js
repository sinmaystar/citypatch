import {installConnections,connectedOutgoing} from './links.js'
import {forbiddenTurn} from './turns.js'
import {Streets} from '../transit/roadnet.js'

const freeze=Object.freeze

// Cache by the source record. Road joins and schedules compare the views by
// identity, and a view is made only when a plugin reads the source.
export function observation(project){
 const cache=new WeakMap()
 return source=>{
   if(source==null)return source
   let view=cache.get(source)
   if(!view){view=freeze(project(source));cache.set(source,view)}
   return view
 }
}

export function roadObservations(){
 const nativeWays=new WeakMap(),nativeButtons=new WeakMap()
 const way=observation(f=>{
   const {type,flags,name,h,bot,x,z,left,right,top,bottom,laneKey,kerbShift}=f
   const view={type,flags,name,h,bot,x,z,left,right,top,bottom,laneKey,kerbShift,pts:freeze(Array.from(f.pts))}
   nativeWays.set(view,f)
   return view
 })
 const ways=observation(rows=>rows.map(way))
 const point=observation(({type,x,z,bus})=>({type,x,z,bus:bus&&freeze({
   code:bus.code,name:bus.name,label:bus.label,refs:freeze([...bus.refs])
 })}))
 const stopPoints=observation(rows=>rows.filter(p=>p.type===24).map(point))
 const platforms=observation(rows=>rows.map(q=>freeze({
   f:way(q.f),pt:point(q.pt),x:q.x,y:q.y,z:q.z,ux:q.ux,uz:q.uz,depth:q.depth,
   [-1]:freeze([...q[-1]]),[1]:freeze([...q[1]])
 })))
 const button=observation(p=>{
   const {x,y,z,side}=p,view={x,y,z,side}
   nativeButtons.set(view,p)
   return view
 })
 const signals=observation(rows=>rows.map(q=>{
   const {x,y,z,ux,uz,phase,width,depth,stop,stopLine,oneWay,partition,mark}=q
   return freeze({x,y,z,ux,uz,phase,width,depth,stop,stopLine,oneWay,partition,mark,
     f:way(q.f),chain:freeze(Array.from(q.chain,way)),primary:button(q.primary),secondary:button(q.secondary)})
 }))
 function sourceWay(view){
   const f=nativeWays.get(view)
   if(!f)throw new TypeError('Expected a way from this street network')
   return f
 }
 return {way,ways,point,stopPoints,platforms,signals,sourceWay,buttonSource:view=>nativeButtons.get(view)}
}

export function roadTopology(survey,{way,sourceWay}){
 const graph=new Streets(survey),nativeEdges=new WeakMap()
 installConnections(survey,graph)
 const edges=observation(rows=>rows.map(edge))
 const node=observation(n=>({x:n.x,z:n.z,get next(){return edges(n.next)}}))
 const edge=observation(e=>{
   const {length,first,last,step,entry}=e
   const view={f:way(e.f),start:node(e.start),end:node(e.end),length,first,last,step,entry}
   nativeEdges.set(view,e)
   return view
 })
 const spans=observation(rows=>rows.map(({forward,reverse})=>freeze({forward:edge(forward),reverse:edge(reverse)})))
 function sourceEdge(view){
   const e=nativeEdges.get(view)
   if(!e)throw new TypeError('Expected an edge from this street network')
   return e
 }
 const state={graph,sg:survey}
 const basis=e=>e.basis??e
 const history=rows=>rows.map(({e})=>({e:sourceEdge(e)}))
 return freeze({
   spans:view=>view==null?undefined:spans(graph.spans.get(sourceWay(view))),
   outgoing:view=>edges(connectedOutgoing(state,sourceEdge(view))),
   linked:view=>!!graph.branchLinks?.has(basis(sourceEdge(view))),
   marked:view=>!!graph.turns?.has(basis(sourceEdge(view))),
   restricted(rows,kind,from,to){
     const e=sourceEdge(from)
     if(!graph.turns?.has(basis(e)))return false
     return forbiddenTurn({...state,path:history(rows),kind},e,sourceEdge(to))
   },
   route(from,to,{approach,before=[],kind}={}){
     const point=({x,y,z})=>({x,y,z})
     const route=graph.route(point(from),point(to),{approach:approach&&sourceEdge(approach),before:history(before),kind})
     if(!route)return route
     // Taxi paths extend beyond the snapped stop. Return the full edges,
     // including patched entries that join a surveyed span midway.
     return freeze({pts:freeze(route.pts),edges:freeze(route.edges.map(e=>edge(e.connection??basis(e))))})
   }
 })
}
