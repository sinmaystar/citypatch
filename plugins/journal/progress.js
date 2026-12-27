function positive(value){
  return Number.isFinite(value)&&value>0
}

const tests={
  positive,
  'positive-item':value=>Array.isArray(value)&&value.some(positive),
  nonempty:value=>value!=null&&typeof value==='object'&&Object.keys(value).length>0,
  includes:(value,entry)=>Array.isArray(value)&&value.includes(entry)
}

export function readProgress(ctx,walks){
  const state={distances:{},heights:{},postmarks:{},...ctx.save.read()}
  const distanceGoals=new Map(),heightGoals=new Map()
  for(const walk of walks){
    for(const {progress:{type,mode,metres}} of walk.stops){
      if(type==='record')continue
      const goals=type==='distance'?distanceGoals:heightGoals
      if(!goals.has(mode))goals.set(mode,[])
      goals.get(mode).push(metres)
    }
  }
  let dirty=false
  function persist(){dirty=!ctx.save.write(state)}
  function flush(){if(dirty)persist()}
  function crossed(goals,before,after){return goals.some(metres=>before<metres&&after>=metres)}

  ctx.events.on('travel.distance',payload=>{
    const {mode,metres}=payload??{}
    const goals=distanceGoals.get(mode)
    if(!goals||!positive(metres))return
    const before=state.distances[mode]??0
    const cap=Math.max(...goals)
    const after=before+metres
    if(before>=cap)return
    state.distances[mode]=after+1e-8>=cap?cap:after
    dirty=true
    if(crossed(goals,before,state.distances[mode])||Math.floor(before/50)!==Math.floor(state.distances[mode]/50))persist()
  })
  ctx.events.on('travel.ride',ride=>{if(distanceGoals.has(ride?.mode))flush()})
  ctx.events.on('travel.height',payload=>{
    const {mode,altitude}=payload??{}
    const goals=heightGoals.get(mode)
    if(!goals||!positive(altitude))return
    const before=state.heights[mode]??0
    if(crossed(goals,before,altitude)){
      state.heights[mode]=altitude
      persist()
    }
  })
  function review(walk,shared=new Map()){
    const earned=new Set(state.postmarks[walk.id]??[])
    const earn=stop=>{
      const {type,topic,mode,metres,paths,test,value}=stop.progress
      if(!shared.has(topic))shared.set(topic,ctx.events.query(topic,{summary:true}))
      const record=shared.get(topic)
      let stamped
      if(type==='distance')stamped=(state.distances[mode]??0)>=metres
      else if(type==='height')stamped=(state.heights[mode]??0)>=metres
      else stamped=paths.some(path=>tests[test](path.reduce((node,key)=>node&&Object.hasOwn(node,key)?node[key]:undefined,record),value))
      return {stop,done:earned.has(stop.key)||stamped,available:record!=null}
    }
    const rows=walk.stops.map(earn)
    const count=rows.filter(row=>row.done).length
    const active=state.trip?.id===walk.id
    const needsStamp=row=>row.available&&!row.done
    const next=(active?rows.find(row=>row.stop.key===state.trip.focus&&needsStamp(row)):undefined)??rows.find(needsStamp)
    return {walk,rows,count,active,next,sealed:count===rows.length}
  }

  return {state,persist,flush,review}
}
