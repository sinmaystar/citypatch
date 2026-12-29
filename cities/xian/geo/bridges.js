import {closest} from '../../../src/engine/survey/data.js'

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
    if(v.end||v.edges.length<2)v.lift=0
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

export function bridges(data){
  const joints=new Map(),nodes=[],decks=[]
  for(const f of data.ways){
    if(!(f.flags&1)||f.flags&2||f.flags&32)continue
    const stairs=f.type===20,grade=stairs?.139:.061
    const clearance=(stairs?4.95:5.95)*min(4,max(1,f.bot))
    const {pts:p}=f,points=[],starts=new Uint16Array(p.length/2)
    const add=(x,z)=>{
      const v=station(data,x,z,clearance)
      nodes.push(v)
      return v
    }
    let prev
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1],id=vertex(x,z)
      let v=joints.get(id)
      if(v)v.lift=min(v.lift,clearance)
      else joints.set(id,v=add(x,z))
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
    decks.push({f,points,starts})
  }
  for(const f of data.ways){
    if(f.flags&3)continue
    for(let j=0,p=f.pts;j<p.length;j+=2){
      const v=joints.get(vertex(p[j],p[j+1]))
      if(v)v.end=true
    }
  }
  fair(nodes)
  for(const {f,points,starts} of decks){
    const y=Float32Array.from(points,v=>v.y-v.land)
    f.profile={y,starts}
  }
}

export function bridgeLevel(data,f,x,z){
  const q=closest(f,x,z)
  if(!q)return data.grade(x,z)+.065
  const {y,starts}=f.profile
  const b=q.i/2,station=starts[b-1]+(starts[b]-starts[b-1])*q.t
  const i=min(floor(station),y.length-2),u=station-i
  const lift=(1-u)*y[i]+u*y[i+1]
  const along=data.grade(q.x,q.z)
  const shoulder=data.grade(x,z)
  return shoulder+(along-shoulder)*min(1,lift*.44)+lift+.065
}
