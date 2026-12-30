import {closest,index} from '../../../src/engine/survey/data.js'
import {passages} from '../railway/passages.js'
import {crossings} from '../railway/crossings.js'
import {restoreRoadbeds} from './roadbeds.js'
import {headroom} from './headroom.js'
import {guideways} from '../railway/pairs.js'
import {gradeTracks} from '../overhead/profile.js'

const {hypot,min,max,floor,ceil}=Math
const vertex=(x,z)=>x+1048576*z
const station=(data,x,z,lift)=>({x,z,land:data.grade(x,z),lift,edges:[]})

function connect(a,b,grade){
  const d=hypot(b.x-a.x,b.z-a.z)
  if(d<.01)return
  const limit=grade*d
  a.edges.push({node:b,limit})
  b.edges.push({node:a,limit})
}

function fair(nodes){
  // A bridge way may be split several times. Only a tie to grade or an
  // actual end starts a ramp. Shared nodes carry the same height even if
  // the neighbouring ways disagree about their layer.
  const queue=[]
  for(const v of nodes){
    if(v.end||v.edges.length<2&&!v.door&&!v.rapid)v.lift=0
    v.y=v.land+v.lift
    if(!v.lift)queue.push(v)
  }
  for(let k=0;k<queue.length;k++){
    const v=queue[k]
    for(const {node:w,limit} of v.edges){
      const next=max(w.land,v.y+limit)
      if(w.y>next+.0001){
        w.y=next
        queue.push(w)
      }
    }
  }
  for(let pass=0;pass<4;pass++){
    for(const v of nodes){
      if(v.edges.length<2||!v.lift)continue
      let sum=0,weight=0
      for(const {node,limit} of v.edges){
        sum+=node.y/limit
        weight+=1/limit
      }
      v.next=max(v.land,.37*v.y+.63*sum/weight)
    }
    for(const v of nodes)if(v.next!=null)v.y=v.next
  }
}

export function railIndex(data){
  const rails=new Map()
  for(const f of data.ways)if(f.type===22&&!(f.flags&2))index(rails,f,f.h*.5+17)
  if(data.overhead)passages(data,rails)
  return rails
}

export function computeProfiles(data,rails){
  const surface=new Map(),railway=new Map(),nodes=[],decks=[]
  function deck(f,ramp){
    const foot=f.type===20,rapid=f.rapid!=null
    const joints=f.type===22?railway:surface
    const railGrade=f.rapid===0?.048:.035
    const grade=rapid?railGrade:f.type===22?.032:foot?f.flags&16?.564:.193:.061
    const clearance=ramp?0:6.08*min(4,max(1,f.bot))
    const {pts:p}=f,points=[],starts=new Uint16Array(p.length/2)
    const add=(x,z)=>{
      const v=station(data,x,z,clearance)
      if(ramp&&!rapid)v.end=true
      if(rapid)v.rapid=true
      nodes.push(v)
      return v
    }
    let prev
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1],id=vertex(x,z)
      let v=joints.get(id)
      if(v){
        if(!ramp)v.lift=min(v.lift,clearance)
        if(rapid)v.rapid=true
      }
      else joints.set(id,v=add(x,z))
      if(foot){
        // The east spur ends at the second floor of SEG, not a street ramp.
        if(x===-25.5&&z===4031)v.door=true
        const links=v.links??=[]
        links.push({f,i})
      }
      if(i){
        const a=p[i-2],b=p[i-1],n=ceil(hypot(x-a,z-b)/8)
        for(let j=1;j<n;j++){
          const u=add(a+(x-a)*j/n,b+(z-b)*j/n)
          connect(prev,u,grade)
          points.push(u)
          prev=u
        }
        connect(prev,v,grade)
      }
      starts[i/2]=points.length
      points.push(v)
      prev=v
    }
    decks.push({f,points,starts,ramp})
  }
  for(const f of data.ways){
    if(f.flags&1&&!(f.flags&34)&&!data.overhead?.covered.has(f))deck(f,false)
  }
  for(const f of data.ways){
    if(f.rapid!=null||f.aboveBore){
      if(!(f.flags&3))deck(f,true)
      continue
    }
    const portal=f.type===22&&(f.flags&2)
    const joints=f.type===22?railway:surface
    if(f.flags&3&&!portal||f.type===20&&data.overhead?.covered.has(f))continue
    for(let j=0,p=f.pts;j<p.length;j+=2){
      const v=joints.get(vertex(p[j],p[j+1]))
      if(v&&(!portal||v.rapid))v.end=true
    }
  }
  fair(nodes)
  if(data.overhead)gradeTracks(data,decks,rails)
  const ramps=new Set(decks.filter(d=>d.ramp).map(d=>d.f))
  headroom(data,decks,rails,f=>{
    if(ramps.has(f))return
    ramps.add(f);deck(f,true)
  },({f,points,starts,ramp})=>{
    const y=Float32Array.from(points,v=>max((v.y??v.land)-v.land,v.rise??0))
    f.profile={y,starts,ramp}
    if(f.type===20)landings(f,points,starts)
  })
}

export function bridges(data,bytes){
  const rails=railIndex(data)
  if(bytes)restoreRoadbeds(data,bytes)
  else computeProfiles(data,rails)
  if(data.overhead){
    crossings(data,rails)
    guideways(data,rails)
  }
  return rails
}

function landings(f,points,starts){
  for(let i=0;i<starts.length;i++){
    const {links}=points[starts[i]]
    if(links.length<2)continue
    const arms=[]
    for(const {f:g,i:k} of links){
      const p=g.pts
      for(const j of [k-2,k+2]){
        if(j<0||j>=p.length)continue
        const dx=p[j]-p[k],dz=p[j+1]-p[k+1],d=hypot(dx,dz)
        if(d>.01)arms.push({dx:dx/d,dz:dz/d,width:g.h*.5,f:g,i:k})
      }
    }
    if(arms.length<2||arms.length===2&&arms[0].f===arms[1].f)continue
    const joints=f.profile.joints??=new Map()
    joints.set(i,{x:f.pts[2*i],z:f.pts[2*i+1],arms})
  }
}

// A fork has one floor, even inside the end caps of several paths. The
// step through its centre continues into the closest outgoing stair.
function landing(f,q,x,z){
  const joints=f.profile.joints
  if(!joints||q.d2<1e-8)return q
  let nearest=q
  for(let j=q.i/2-1;j<=q.i/2;j++){
    const hub=joints.get(j)
    if(!hub||(x-hub.x)**2+(z-hub.z)**2>7.84)continue
    for(const {f:g,i} of hub.arms){
      if(g===f)continue
      const other=closest(g,x,z,nearest.d2)
      if(other&&(other.i===i||other.i===i+2))nearest=other
    }
  }
  return nearest
}

export function bridgeLevel(data,f,x,z){
  const hit=closest(f,x,z)
  if(!hit)return data.grade(x,z)+.065
  const q=landing(f,hit,x,z)
  const {y,starts}=q.f.profile
  const b=q.i/2,station=starts[b-1]+(starts[b]-starts[b-1])*q.t
  const i=min(floor(station),y.length-2),u=station-i
  const lift=(1-u)*y[i]+u*y[i+1]
  const along=data.grade(q.x,q.z)
  const shoulder=data.grade(x,z)
  return shoulder+(along-shoulder)*min(1,lift*.44)+lift+.065
}
