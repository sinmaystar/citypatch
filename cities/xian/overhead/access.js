import {shuttleAccess,shuttleGate} from './shuttle.js'
import records from './access.json' with {type:'json'}
import {closest} from '../../../src/engine/survey/data.js'
import {approachRoads,position,local} from './survey.js'
import {room,column,slab} from './foundations.js'

const {min,max,hypot,round,ceil,atan2,abs}=Math

export function reserveAccess(data,sites,claimed){
  for(const [id,code,replace,ways,spans,stairs,halls] of [...records,...shuttleAccess(sites)]){
    const q=sites.find(s=>s.id===id)
    q.access={code,ways,spans,stairs,halls}
    for(const index of replace){
      const f=data.buildings[index]
      if(hypot(f.x-q.x,f.z-q.z)>122)throw Error('Detached entrance '+index)
      claimed.add(f)
    }
  }
}

function frame(q,u,v,a,b,d){
  const w=hypot(a-u,b-v)
  const [x,z]=position(q,u,v),[east,south]=position(q,a,b)
  return {x,z,y:q.y,c:(east-x)/w,s:(south-z)/w,w,d,underside:q.underside}
}

function support(data,q,roads,u,v,r){
  const [x,z]=position(q,u,v)
  if(!room(data,roads,x,z,r)||q.posts.some(p=>hypot(p.u-u,p.v-v)<4.8))return false
  column(data,q,u,v,r)
  q.posts.at(-1).cap=true
  return true
}

function rise(data,q,s,ref,code,roads){
  // The street pavilion is 6.54 m long with the game trigger 1.92 m
  // outside the opening. Its existing signs and line selection still work.
  const [x,z]=position(s,-2.63,0),[a,b]=position(s,3.37,0)
  const h=data.surface(a,b,data.land(a,b)+.79)-q.y
  const yaw=atan2(s.c,-s.s)
  if(!q.shuttle)data.overhead.gates.set(code+'-'+ref,{x,z,yaw,rising:true})
  const start=6.29,end=s.w-2.67
  s.ramp={start,end,h,ref}
  if(q.shuttle)shuttleGate(data,q,s,ref)
  for(const side of [1,-1]){
    const v=3.33*side
    const [x,z]=position(s,-.79,v)
    if(!room(data,roads,x,z,.45))continue
    const y=data.land(x,z)-q.y
    slab(data,s,-.79,v,.58,.58,y-.21,y+4.66)
    s.pylon={u:-.79,v,y}
    break
  }
  const steps=ceil((end-start)/1.85)
  for(let j=0;j<steps;j++){
    const p=start+(end-start)*j/steps
    const width=(end-start)/steps
    const bottom=h+(q.underside-h)*j/steps-.27
    const roof=h+3.5+(q.underside-h)*(j+1)/steps
    const span=slab(data,s,p+.5*width,0,width,4.54,bottom,roof)
    span.roofY=(x,z)=>s.y+h+3.5+(q.underside-h)*(local(s,x,z)[0]-start)/(end-start)
  }
  slab(data,s,(end+s.w)*.5,0,s.w-end,4.54,q.underside-.27,q.underside+3.5)
}

export function connect(data,q,roads){
  if(!q.access)return
  const {code,spans,stairs,halls}=q.access
  const links=q.links=[]
  for(const [u,v,a,b,d] of spans){
    const n=max(1,round(hypot(a-u,b-v)/19))
    for(let k=1;k<=n;k++){
      for(const shift of [0,-2.56,2.56,-4.55,4.55,-6.91,6.91,-8.94,8.94]){
        const t=min(1,(k+shift/19)/n)
        if(support(data,q,roads,u+t*(a-u),v+t*(b-v),.64))break
      }
    }
    const s=frame(q,u,v,a,b,d)
    slab(data,s,s.w/2,0,s.w,d,q.underside,q.underside+3.57)
    links.push(s)
  }
  for(const [ref,u,v,a,b] of stairs){
    const s=frame(q,u,v,a,b,4.54)
    rise(data,q,s,ref,code,roads)
    links.push(s)
  }
  for(const [u,v,w,d] of halls){
    for(const side of [-1,1]){
      for(let i=-2;i<=2;i++){
        const x=u+w*.209*i,z=v+side*(d*.5-2.13)
        if(!support(data,q,roads,x,z,.594))support(data,q,roads,x,z-side*2.8,.594)
      }
    }
    const s=frame(q,u-w/2,v,u+w/2,v,d)
    s.hall=true
    slab(data,s,w*.5,0,w,d,q.underside,q.underside+4.63)
    links.push(s)
  }
}

// Some open-data footbridges are centre lines of the enclosed galleries
// above. Retaining the generic ramp as well would send its foot down the
// carriageway and introduce an extra elevated strip inside the stair.
export function coveredPaths(data,sites){
  const taken=new Set()
  for(const q of sites){
    if(!q.access)continue
    const {stairs,spans,halls}=q.access
    const axes=[...spans,...stairs.map(([,u,v,a,b])=>[u,v,a,b,4.6])]
      .map(([u,v,a,b,d])=>({pts:[u,v,a,b],r2:(d/2+1.63)**2}))
    function inside(x,z){
      const [u,v]=local(q,x,z)
      if(abs(u)<q.w/2&&abs(v)<q.d/2+.63)return true
      for(const f of axes)if(closest(f,u,v,f.r2))return true
      return halls.some(([a,b,w,d])=>abs(u-a)<w*.5+1&&abs(v-b)<d*.5+1)
    }
    for(const f of approachRoads(data,q.f,108)){
      if(f.type!==20||!(f.flags&17))continue
      const p=f.pts
      let keep=!inside(p[0],p[1])
      for(let k=2;!keep&&k<p.length;k+=2){
        if(!inside(p[k],p[k+1])||!inside((p[k-2]+p[k])/2,(p[k-1]+p[k+1])/2))keep=true
      }
      if(!keep)taken.add(f)
    }
  }
  return taken
}
