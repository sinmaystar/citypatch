const {min,max}=Math
export const CAR=23.11,DECK=1.132
export const DOORS=[-8.517,-2.839,2.839,8.517]
export const centre=line=>(line.count-1)*.5
export const clamp=(n,a,b)=>min(b,max(a,n))
export const color=line=>'#'+line.color.toString(16).padStart(6,'0')
export const railPoint=(f,u,v,h=0)=>[f.x+f.rx*u+f.fx*v,f.y+h,f.z+f.rz*u+f.fz*v]
export const across=(f,p)=>(p.x-f.x)*f.rx+(p.z-f.z)*f.rz
export const along=(f,p)=>(p.x-f.x)*f.fx+(p.z-f.z)*f.fz

export function directionService(q,dir,circular=false){
  const {route}=q
  if(route.loopEnd&&circular)return dir>0?route.loopPositive:route.loopNegative
  return dir>0?route.positive:route.negative
}

export function departures(q,dir){
  const candidates=[directionService(q,dir)]
  if(q.route.loopEnd)candidates.push(directionService(q,dir,true))
  return candidates.filter(service=>service.byCode.get(q.code)?.next)
}

export function departingService(q,dir,circular){
  const found=departures(q,dir)
  return found.find(service=>service.loop===Boolean(circular))??found[0]
}

export function connected(q,dir,circular=false){
  return directionService(q,dir,circular).byCode.get(q.code)?.next
}

// A grade-separated station can pass directly under a second one. Only a
// matching concourse or a walkable platform can offer a ride. Index once
// per installed network, independent of the city's surface collision data.
function approaches(stations){
  const gates=[],decks=[]
  for(const q of stations){
    if(!q.inner&&!q.sub)decks.push(q)
    for(const gate of q.inner?[q.entrance]:q.gates){
      if(gate.shared&&!q.inner)continue
      const primary=gate.x===q.entrance.x&&gate.z===q.entrance.z
      gates.push({code:q.code,gate,primary})
    }
  }
  return {
    entry(p,radius=6.1){
      let nearest,d2=radius*radius
      for(const item of gates){
        const g=item.gate
        if(Math.abs(g.y-p.y)>3.1)continue
        const d=(g.x-p.x)**2+(g.z-p.z)**2
        if(d<d2||(d===d2&&item.primary&&!nearest?.primary)){nearest=item;d2=d}
      }
      if(nearest)return {code:nearest.code,gate:nearest.gate.ref}
    },
    platform(p){
      for(const q of decks){
        if(Math.abs(q.y-p.y)>.62||Math.abs(along(q,p))>q.halfLength)continue
        const x=Math.abs(across(q,p))
        if(q.side?x>q.edge&&x<q.deck:x<q.edge)return q.code
      }
    }
  }
}

export function networkOf({lines},{branches={},exits={}}){
  const routes=lines.map(source=>{
    const {id,tunnels,stations,sample}=source
    const branch=branches[id]
    const route={...source,
      at:(d,side=0,out={})=>sample(d,side,out),
      tunnel:d=>tunnels.some(([lo,hi])=>lo<=d&&d<=hi),
      firstLoop:branch?stations.findIndex(q=>q.code===branch.firstLoop):Infinity,
      lastBranch:branch?stations.findIndex(q=>q.code===branch.lastBranch):stations.length-1}
    if(source.loopEnd&&(!branch||route.firstLoop<0||route.lastBranch<route.firstLoop))
      throw new Error('rail.config.branches.'+id+' must name the first loop station and last branch station')
    if(source.loopEnd&&Math.abs(stations[route.firstLoop].d-source.loopStart)>.05)
      throw new Error('rail.config.branches.'+id+'.firstLoop does not meet the mapped loop at '+source.loopStart+' m')
    route.stations=stations.map(q=>{
      const terminals=exits[q.code]?.map(ref=>{
        const gate=q.gates.find(p=>p.ref===ref)
        if(!gate)throw new Error('rail.config.exits.'+q.code+' names unknown gate '+ref)
        return gate
      })
      return {...q,route,terminals}
    })
    return route
  })
  const stations=routes.flatMap(route=>route.stations)
  const codes=new Map(stations.map(q=>[q.code,q]))
  for(const q of stations)q.other=codes.get(q.transfer)
  for(const id of Object.keys(branches))if(!routes.some(route=>route.id===id&&route.loopEnd))
    throw new Error('rail.config.branches.'+id+' names a line without a loop')
  for(const code of Object.keys(exits))if(!codes.has(code))
    throw new Error('rail.config.exits.'+code+' names an unknown station')
  return {lines:routes,stations,codes,...approaches(stations)}
}
