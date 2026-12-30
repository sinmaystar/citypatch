import sites from './shuttle.json' with {type:'json'}
import {position} from './survey.js'
import {slab} from './foundations.js'

// Station ID, guideway code, roof polygons replaced, then the end of
// each forecourt in station axes and the direction up to the bridge.
export function shuttleAccess(stations){
  return sites.map(([id,code,replace,...exits])=>{
    const q=stations.find(p=>p.id===id)
    q.shuttle=code
    const spans=[],stairs=[]
    for(const [i,[u,v,k]] of exits.entries()){
      const side=Math.sign(v)
      const mouth=u+4.55*k,landing=mouth+22.5*k
      stairs.push([i?'B':'A',mouth,v,landing,v])
      const edge=side*(q.d/2-.61)
      if(Math.abs(v)>q.d/2+1){
        const cross=landing-1.32*k
        spans.push([cross,edge,cross,v,4.09])
      }
    }
    return [id,code,replace,[],spans,stairs,[]]
  })
}

export function shuttleGate(data,q,s,ref){
  const [x,z]=position(s,-4.55,0)
  const yaw=Math.atan2(s.c,-s.s)
  const y=data.surface(x,z,data.land(x,z)+.68)
  const approach={code:q.shuttle,ref,x,z,y,yaw}
  data.overhead.arrivals.push(approach)
  const h=s.ramp.h
  slab(data,s,3.19,0,6.4,4.77,h+3.06,h+3.79)
  for(const side of [-1,1]){
    slab(data,s,3.14,side*2.19,6.48,.36,h-.64,h+3.1)
    slab(data,s,3.64,side*1.539,5.19,.17,h-.37,h+.98)
  }
  slab(data,s,5.92,0,.788,3.98,h-.21,h+1.54)
  slab(data,s,3.84,0,4.52,.133,h-.48,h+.91)
}
