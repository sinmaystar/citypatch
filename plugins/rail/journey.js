import {t as msg} from './messages.js'
const {min,hypot}=Math
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)

// The nodes alternate between a concourse and one specific train service.
// A station-only graph would incorrectly route CC1 → CE1 through CC4
// without changing trains. Each edge corresponds to a real input or stop.
function timetable(rail){
 const index=new Map(),edges=[]
 function vertex(k){index.set(k,edges.length);edges.push([])}
 function link(a,b,cost,ride){
   edges[index.get(a)].push({to:index.get(b),cost,ride})
 }
 for(const q of rail.stations)vertex(q)
 for(const q of rail.stations)if(q.other)link(q,q.other,72)
 for(const train of rail.services){
   for(const call of train.trips)vertex(call)
   for(const trip of train.trips){
     const {q,next,wait,leg}=trip
     link(q,trip,27)
     link(trip,q,3)
     if(next)link(trip,train.byCode.get(next.code),wait+leg.length,{q,next,train,trip})
   }
 }
 return {index,edges}
}
function paths(rail,from,entrance){
 const {index,edges}=rail.graph??=timetable(rail)
 const cost=new Float64Array(edges.length).fill(Infinity),via=[],heap=[]
 function add(v,t,prev,ride){
   if(cost[v]<=t)return
   cost[v]=t;via[v]={prev,ride}
   let j=heap.length
   while(j){
     const p=(j-1)>>1
     if(heap[p].t<=t)break
     heap[j]=heap[p];j=p
   }
   heap[j]={v,t}
 }
 for(const q of entrance)add(index.get(q),from===q?0:distance(q.entrance,from)/2.047,-1)
 while(heap.length){
   const {v,t}=heap[0],last=heap.pop()
   if(heap.length){
     let j=0
     for(;;){
       let i=2*j+1
       if(i>=heap.length)break
       if(heap[i+1]?.t<heap[i].t)i++
       if(last.t<=heap[i].t)break
       heap[j]=heap[i];j=i
     }
     heap[j]=last
   }
   if(cost[v]!==t)continue
   for(const e of edges[v])add(e.to,t+e.cost,v,e.ride)
 }
 return {index,cost,via}
}
function nearby(rail,p){
 const {stations}=rail
 if(p.route&&p.index!=null)return [p]
 if(p.code&&rail.codes.has(p.code))return [rail.codes.get(p.code)]
 const walk=stations.map(q=>distance(q.entrance,p))
 const nearest=min(...walk)
 return stations.filter((q,i)=>walk[i]<=nearest+min(380,nearest*.85+9))
}
export function itinerary(rail,start,dest,source){
 const {index,via,cost}=source||paths(rail,start,nearby(rail,start))
 let total=Infinity,end
 for(const q of nearby(rail,dest)){
   const price=cost[index.get(q)]+(dest===q?0:distance(q.entrance,dest)/2.047)
   if(price<total){total=price;end=q}
 }
 if(!end)return
 const steps=[]
 let i=index.get(end)
 for(;;){
   const {ride,prev}=via[i]
   if(prev<0)break
   if(ride)steps.push(ride)
   i=prev
 }
 const legs=[]
 for(const step of steps.reverse()){
    const {q,next,train}=step
    if(legs.at(-1)?.train!==train)legs.push({from:q,train,stops:[q]})
    const last=legs.at(-1)
    last.to=next;last.stops.push(next)
 }
 const first=rail.stations[i]
 return {first,end,dest,total,count:steps.length,steps,legs}
}
export function planner(rail,start){
 const from=paths(rail,start,nearby(rail,start))
 return goal=>itinerary(rail,start,goal,from)
}
const here=q=>({x:q.entrance.x,y:q.entrance.y,z:q.entrance.z,name:msg('stationName',{station:q.zh}),code:q.code})
export class Journey{
  constructor(ctx,rail){
    this.ctx=ctx
    this.rail=rail
  }
  get advice(){return this.plan?.legs[0]}
  trainAt(q){
    return this.plan?.legs.find(leg=>leg.from===q)?.train
  }
  begin(plan,view){
    const {ctx}=this
    this.plan=plan;this.station=null;this.stage='walk'
    if(view)this.update(view)
    else{
      this.goal=here(plan.first)
      ctx.navigation.mark(this.goal)
      ctx.notify(msg('walkToStation',{code:plan.first.code,station:this.goal.name,count:plan.count}))
    }
  }
  drop(){this.plan=this.goal=this.stage=this.station=null}
  update(passenger){
    const {ctx,rail,plan,stage}=this
    if(!plan)return
    if(!passenger){
      if(stage==='ride'){
        const target=plan.dest
        this.drop()
        if(distance(ctx.player,target)>19){
          ctx.navigation.mark(target)
          ctx.notify(msg('continueWalking',{destination:target.name}))
        }else{
          ctx.navigation.clear()
          ctx.notify(msg('arrivedDestination',{destination:target.name}))
        }
      }else{
        const mark=ctx.navigation.waypoint
        if(mark?distance(mark,this.goal)>.15:distance(ctx.player,this.goal)>15)this.drop()
      }
      return
    }
    this.stage='ride'
    if(this.station===passenger.station)return
    const q=this.station=passenger.station
    const at=plan.steps.findIndex(s=>s.q===q)
    let next
    if(at!==-1){
      const idx=plan.legs.findIndex(l=>l.stops.includes(q)&&l.to!==q)
      const legs=plan.legs.slice(idx),leg=legs[0]
      legs[0]={...leg,from:q,stops:leg.stops.slice(leg.stops.indexOf(q))}
      next={...plan,first:q,legs,steps:plan.steps.slice(at),count:plan.count-at}
    }else next=itinerary(rail,q,plan.dest)
    this.plan=next
    if(!next){this.drop();return}
    this.goal=here(this.advice?.to??next.end)
    ctx.navigation.mark(this.goal,{route:false})
  }
  hint(v){
    if(!this.plan)return
    const leg=this.advice,q=v.station
    if(!leg)return v.phase==='aboard'?msg('exitTrainStation'):msg('arrivedExit')
    if(q!==leg.from)return v.phase==='aboard'?msg('alightTransfer',{code:leg.from.code}):msg('transferStation',{code:leg.from.code,line:leg.from.route.name})
    const {train}=leg
    if(v.phase==='aboard'&&v.train.service!==train){
      const stops=v.train.service.byCode
      if(v.train.dir!==train.dir||!stops.has(leg.to.code))return msg('nextChangeDirection')
    }
    if(v.phase!=='aboard'&&v.dir!==train.dir)return msg('changeDirectionVia',{station:leg.stops[1].zh})
    if(v.phase!=='aboard'&&q.route.loopEnd&&!!v.loop!==train.loop)return train.loop?msg('switchToLoop'):msg('switchToBranch')
    const params={station:leg.to.zh,count:leg.stops.length-1}
    const transfer=this.plan.legs[1]
    return transfer?msg('alightToTransfer',{...params,code:transfer.from.code}):msg('alightInStops',params)
  }
}
