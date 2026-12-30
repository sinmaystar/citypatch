import {closest} from '../../../src/engine/survey/data.js'
import {onApproach} from '../metro/layout.js'
import {freeOfWalls} from '../streets/verge.js'
import {position} from './survey.js'

const {abs,cos,sin,PI,round,max,min}=Math

export function slab(data,q,u,v,w,d,lo,hi){
  const x=w*.5,z=d*.5
  const corners=[...position(q,u-x,v-z),...position(q,u+x,v-z),
    ...position(q,u+x,v+z),...position(q,u-x,v+z)]
  return data.obstacle(corners,q.y,hi,lo)
}

export function room(data,roads,x,z,r){
  if(onApproach(x,z,r)||!freeOfWalls(data,x,z,r+.21))return false
  for(const f of roads){
    if(f.type>20)continue
    const clear=f.h*.5+r+(f.type===20?.23:.46)
    if(x<f.left-clear||x>f.right+clear||z<f.top-clear||z>f.bottom+clear)continue
    if(closest(f,x,z,clear*clear))return false
  }
  return true
}

export function column(data,site,u,v,r){
  const ring=[],[x,z]=position(site,u,v)
  for(let k=0;k<10;k++){
    const a=k*PI*.2
    ring.push(x+r*cos(a),z+r*sin(a))
  }
  const foot=min(data.grade(x,z),data.land(x,z))-site.y-.32
  data.obstacle(ring,site.y+foot,site.underside-foot)
  site.posts.push({u,v,r,foot})
}

// A narrow central reservation can carry a single branching pier. Where a
// carriageway runs on the centreline, span it between two outside columns.
export function bents(data,site,roads){
  const {w,d}=site,small=site.line===0
  const n=max(2,round(w/(small?15.7:19.8)))
  const r=small?.66:.85
  const reach=d*.5-1.23
  site.posts=[]
  site.beams=[]
  for(let k=0;k<n;k++){
    const station=(k+.5-n*.5)*w/n
    let best=Infinity,found
    for(const shift of [0,-2.2,2.2,-4.13,4.13]){
      const u=station+shift
      const picks=[]
      for(const side of [-1,1]){
        let score=Infinity,at
        for(let i=1.69;i<reach+8.2;i+=.64){
          const cost=abs(i-reach*.6)+max(0,i-reach)*.65
          if(cost>=score||!room(data,roads,...position(site,u,i*side),r))continue
          at=i*side;score=cost
        }
        if(at!=null)picks.push(at)
      }
      if(picks.length<2){
        for(let i=0;i<=2;i+=.5){
          const at=picks[0]>0?-i:i
          if(room(data,roads,...position(site,u,at),r)){
            if(!picks.length||abs(picks[0]-at)<d*.29)picks.length=0
            picks.push(at)
            break
          }
        }
      }
      if(!picks.length)continue
      const cost=abs(shift)*2+(picks.length<2?7:0)+picks.reduce((s,v)=>s+abs(abs(v)-reach*.6),0)
      if(cost<best){found={u,picks};best=cost}
    }
    if(!found)continue
    const {u,picks}=found
    const lo=min(-reach,...picks.map(v=>v-r-.16)),hi=max(reach,...picks.map(v=>v+r+.16))
    site.beams.push({u,lo,hi})
    for(const v of picks)column(data,site,u,v,r)
    slab(data,site,u,(lo+hi)*.5,2.26,hi-lo,site.underside-.96,site.underside)
  }
}

export function islands(data,site,roads){
  const {w,d}=site
  const lanes=max(3,round(w/5.59)),pitch=(w-1.54)/lanes
  const deep=min(5.7,d*.26)
  site.posts=[]
  site.booths=[]
  site.lanes=[]
  for(let i=0;i<=lanes;i++){
    const u=(i-lanes*.5)*pitch
    if(i<lanes)site.lanes.push(u+pitch*.5)
    let block=false
    for(let v=-deep-1;v<=deep+1;v+=1.29){
      if(!room(data,roads,...position(site,u,v),.95)){block=true;break}
    }
    if(block)continue
    const [x,z]=position(site,u,0)
    const lo=data.grade(x,z)-site.y-.22
    const sill=lo+.48
    const service=i>0&&i<lanes
    if(!i||i===lanes||i%2===0||site.posts.length<2){
      for(const v of [-deep,deep])column(data,site,u,v,.425)
    }
    slab(data,site,u,0,1.42,deep*2+2.75,lo,sill)
    if(service)slab(data,site,u,0,1.39,2.84,sill,sill+2.64)
    site.booths.push({u,sill,service,deep})
  }
  // On a short, skewed flyover the two abutments may be the only clear
  // sites. Keep the supports off the ramps even if a longer beam is needed.
  for(const side of [-1,1]){
    if(site.posts.some(p=>p.u*side>w*.19))continue
    for(let s=0;s<11;s+=.64){
      const u=(w*.5-.71+s)*side
      const ok=[-deep,deep].every(v=>room(data,roads,...position(site,u,v),.45))
      if(!ok)continue
      for(const v of [-deep,deep])column(data,site,u,v,.445)
      break
    }
  }
}
