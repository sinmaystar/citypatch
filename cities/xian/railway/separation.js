import {key} from '../../../src/engine/survey/data.js'
import {local} from '../overhead/survey.js'
import names from '../overhead/lines.json' with {type:'json'}

const {abs,floor,ceil,hypot,min,max}=Math

// The two surveyed tracks have different sampling intervals, especially
// on bends. Resolve the narrow sections on both sides of the pair while
// retaining the centre, platform edges and topology at way joins.
function sections(rails){
  const paths=new Map(),points=new Map(),bins=new Map()
  function node(x,z){
    const id=x+1048576*z
    if(!points.has(id))points.set(id,{x,z,via:[],dx:0,dz:0})
    return points.get(id)
  }
  for(const f of rails){
    if(f.rapid==null||f.name!==names[f.rapid])continue
    const p=f.pts,path=[node(p[0],p[1])]
    for(let i=2;i<p.length;i+=2){
      const start=path.at(-1)
      const dx=p[i]-start.x,dz=p[i+1]-start.z,len=hypot(dx,dz)
      if(len<.01)continue
      start.anchor=true
      const n=ceil(len/(f.rapid?6:3.02))
      for(let j=1;j<=n;j++){
        const a=path.at(-1),b=node(start.x+dx*j/n,start.z+dz*j/n)
        path.push(b)
        a.via.push(b);b.via.push(a)
        const id=key(floor((a.x+b.x)/32),floor((a.z+b.z)/32))
        if(!bins.has(id))bins.set(id,[])
        bins.get(id).push({f,a,b,c:dx/len,s:dz/len,d:len/n})
      }
    }
    path.at(-1).anchor=true
    paths.set(f,path)
  }
  return {paths,bins,points}
}

function weight(f,p){
  if(f.rapid===5&&p.x< -26786)return 0
  let t=1
  for(const q of f.stops??[]){
    const [u,v]=local(q,p.x,p.z)
    if(abs(v)>q.d/2+5)continue
    t=min(t,max(0,(abs(u)-q.w/2-1)/(q.line?28:9)))
  }
  return t*t*(3-2*t)
}

function separate(p,f,bins){
  const target=f.rapid?3.922:3.041
  const i=floor(p.x/16),j=floor(p.z/16)
  let best=target
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
    for(const edge of bins.get(key(u,v))??[]){
      const {a,b,f:g,c,s,d}=edge
      if(g===f||g.rapid!==f.rapid||a===p||b===p)continue
      const x=p.x-a.x,z=p.z-a.z,t=x*c+z*s
      if(t<-.082||t>d+.082)continue
      const side=z*c-x*s,gap=abs(side)
      if(gap<.67||gap>=best)continue
      best=gap
      const push=(target-gap)*.5*Math.sign(side)
      p.dx=-s*push
      p.dz=c*push
    }
  }
}

// Diffuse across way boundaries by distance. Unequal sample counts must
// not produce a new kink at a tile edge.
function spread(points){
  let wave=points.filter(p=>p.dx||p.dz)
  for(let k=0;k<10;k++){
    const next=new Set()
    for(const p of wave){
      if(p.via.length!==2)continue
      const [a,b]=p.via
      const u=hypot(a.x-p.x,a.z-p.z),v=hypot(b.x-p.x,b.z-p.z)
      const t=u/(u+v)
      const x=a.dx+(b.dx-a.dx)*t,z=a.dz+(b.dz-a.dz)*t
      const low=hypot(x,z)<hypot(p.dx,p.dz)
      const mix=low?.135:.572
      p.stepX=p.dx+(x-p.dx)*mix
      p.stepZ=p.dz+(z-p.dz)*mix
      next.add(p);next.add(a);next.add(b)
    }
    for(const p of wave)if(p.stepX!=null){
      p.dx=p.stepX;p.dz=p.stepZ
    }
    wave=[...next]
  }
}

export function separateTracks(rails,ways){
  const {paths,bins,points}=sections(rails)
  for(const [f,path] of paths)for(const p of path)separate(p,f,bins)
  spread([...points.values()])
  for(const [f,path] of paths){
    const out=[]
    for(let i=0;i<path.length;i++){
      const p=path[i]
      if(!p.anchor){
        const a=path[i-1],b=path[i+1]
        if(hypot(a.dx-2*p.dx+b.dx,a.dz-2*p.dz+b.dz)<.0027)continue
      }
      const k=weight(f,p),x=p.x+p.dx*k,z=p.z+p.dz*k
      p.moved=[x,z]
      out.push(x,z)
      f.left=min(f.left,x);f.right=max(f.right,x)
      f.top=min(f.top,z);f.bottom=max(f.bottom,z)
    }
    f.pts=Float32Array.from(out)
  }
  // Maintain the tie to grade where the two tracks meet the tunnel.
  for(const f of ways){
    if(f.type!==22||!(f.flags&2))continue
    const p=f.pts
    for(const i of [0,p.length-2]){
      const joint=points.get(p[i]+p[i+1]*1048576)
      if(joint?.moved)p.set(joint.moved,i)
    }
  }
}
