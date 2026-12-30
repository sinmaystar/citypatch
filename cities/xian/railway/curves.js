import {fair} from './fairing.js'
import names from '../overhead/lines.json' with {type:'json'}

const {abs,hypot,atan2,sin,cos,min,max,ceil,sqrt}=Math

function graph(rails){
  const nodes=new Map(),records=new Map()
  for(const f of rails){
    if(f.rapid==null||f.name!==names[f.rapid])continue
    const p=f.pts,path=[]
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1],id=x+z*1048576
      if(!nodes.has(id))nodes.set(id,{x,z,via:[]})
      const a=path.at(-1),b=nodes.get(id)
      if(a===b)continue
      if(a){
        const d=hypot(x-a.x,z-a.z)
        // Sub-metre duplicates occur on either side of way joins.
        if(d<.51&&i<p.length-2)continue
        let prev=a
        const n=ceil(d/(f.rapid?82:39))
        for(let k=1;k<n;k++){
          const mid={x:a.x+(x-a.x)*k/n,z:a.z+(z-a.z)*k/n,via:[prev]}
          prev.via.push(mid)
          path.push(mid)
          prev=mid
        }
        prev.via.push(b);b.via.push(prev)
      }
      path.push(b)
    }
    records.set(f,path)
  }
  return records
}

// Estimate a tangent from the two chords, weighting by chord length.
// A long straight adjoining a short curve must not swing across the
// other track. Limit its lateral excursion before sampling the arc.
function direction(a,b,c,s,d){
  if(a.via.length!==2)return [c,s]
  const other=a.via[0]===b?a.via[1]:a.via[0]
  const x=a.x-other.x,z=a.z-other.z,h=hypot(x,z)
  const turn=atan2(c*z-s*x,c*x+s*z)
  if(abs(turn)>1.24)return [c,s]
  const cap=min(.471,13/max(d,h))
  const v=max(-cap,min(cap,turn*d/(d+h)))
  return [c*cos(v)-s*sin(v),s*cos(v)+c*sin(v)]
}

function segment(a,b,out,metro){
  const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
  const c=dx/len,s=dz/len
  const [x,z]=direction(a,b,c,s,len)
  const [u,v]=direction(b,a,-c,-s,len)
  const bend=max(abs(c*z-s*x),abs(c*v-s*u))*len
  const n=max(1,min(ceil(len/(metro?2.15:.932)),ceil(sqrt(bend*14))))
  for(let j=1;j<n;j++){
    const t=j/n,h=t*(1-t)*len,k=t*t*(3-2*t)
    out.push(a.x+dx*k+h*((1-t)*x+t*u),a.z+dz*k+h*((1-t)*z+t*v))
  }
  out.push(b.x,b.z)
}

// Retain survey vertices at joins, crossings and switches. Rendered
// rails, train wheels and the collision surface follow these same arcs.
function sample(rails,round){
  const paths=graph(rails)
  if(round)fair(paths,rails)
  for(const [f,path] of paths){
    if(path.length<2)continue
    const out=[path[0].x,path[0].z]
    for(let i=1;i<path.length;i++)segment(path[i-1],path[i],out,f.rapid!==0)
    const p=f.pts=Float32Array.from(out)
    for(let j=0;j<p.length;j+=2){
      f.left=min(f.left,p[j]);f.right=max(f.right,p[j])
      f.top=min(f.top,p[j+1]);f.bottom=max(f.bottom,p[j+1])
    }
  }
}

export function curveTracks(rails){
  sample(rails,false)
  sample(rails,true)
}
