import {SurveyStreets} from '../../../src/engine/survey/streets.js'
import {RoadGuidance} from '../../../src/engine/navigation.js'
import {forbiddenTurn,installTurns,turnPrefixes} from '../streets/turns.js'
import {connectedOutgoing,installConnections} from '../streets/links.js'
import {walkTo,hillside,jewelAccess} from '../world/footpath.js'
import {roadside,lowerBound} from '../travel/guidance.js'
const {hypot}=Math

export class Streets extends SurveyStreets{
 constructor(sg){
   super(sg,{walk:(a,b)=>walkTo(sg,a,b)})
   installTurns(sg,this)
 }
 *junctions(){
   // Keep precomputed joint indices, including reserved covered link portals.
   for(const f of this.sg.ways){
     if(!this.accepts(f)&&f.name!=='T4 Underpass'&&f.name!=='T1 Boulevard')continue
     const a=f.pts
     yield [a[0],a[1]]
     yield [a.at(-2),a.at(-1)]
   }
 }
 nearby(p,origin,limit){return roadside(this,p,origin,limit)}
 access(p,origin){return access(this,p,origin)}
 history(){return turnPrefixes(this.sg,this)}
 outgoing(vehicle,edge){return connectedOutgoing(vehicle,edge)}
 forbidden(vehicle,from,to){return forbiddenTurn(vehicle,from,to)}
 lowerBound(goals){return lowerBound(this,goals)}
 route(p,q,options){
   installConnections(this.sg,this)
   return super.route(p,q,options)
 }
}
export function singaporeGuidance(sg,graph){
 return new RoadGuidance({
   valid:goal=>sg.cover(goal.x,goal.z)||sg.surface(goal.x,goal.z)>sg.water(goal.x,goal.z)+.13,
   walk:(origin,goal)=>walkTo(sg,origin,goal),
   roads:()=>graph??new Streets(sg)
 })
}
function access(graph,p,origin){
 const terminal=jewelAccess(graph,p,origin)
 if(terminal)return terminal
 const [near]=roadside(graph,p,origin)
 if(near)return near
 // First try a roadside with a verifiable walk, e.g. the paths through
 // East Coast Park and Hindhede Drive. Do not strand a passenger beside
 // an expressway because its centreline happens to be closest.
 const list=roadside(graph,p,origin,67)
 const used=[]
 let best=Infinity,point
 for(const a of list){
   if(a.f.type===16||a.cost>list[0].cost*1.84+75||used.length>=26)continue
   if(used.some(b=>hypot(b.x-a.x,b.z-a.z)<24))continue
   used.push(a)
   const walk=hillside(graph.sg,a,p,origin)??(origin?walkTo(graph.sg,p,a):walkTo(graph.sg,a,p))
   if(!walk)continue
   const score=walk.length+3*(walk.length-walk.surveyed)+a.cost*.37
   if(score<best){point=a;best=score;a.walk=walk}
 }
 return point??list.find(q=>q.f.type>16)
}
