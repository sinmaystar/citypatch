import {closest,key} from '../../../src/engine/survey/data.js'
import annex from './platforms.json' with {type:'json'}
import lines from './lines.json' with {type:'json'}
import sites from './sites.json' with {type:'json'}

const {abs,floor,hypot,min,max}=Math

export function position({x,z,c,s},u,v){
  return [x+u*c-v*s,z+u*s+v*c]
}
export function local({x,z,c,s},east,south){
  return [(east-x)*c+(south-z)*s,(south-z)*c-(east-x)*s]
}

// The long axis follows the platform at a stop and crosses traffic at a
// toll. Side stairs and the short end splays do not set the orientation.
export function rectangle(f){
  const p=f.pts
  let best=Infinity,box
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=hypot(dx,dz)
    if(len<1)continue
    let c=dx/len,s=dz/len
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(let k=0;k<p.length;k+=2){
      const u=p[k]*c+p[k+1]*s,v=p[k+1]*c-p[k]*s
      left=min(left,u);right=max(right,u)
      top=min(top,v);bottom=max(bottom,v)
    }
    const width=right-left,depth=bottom-top
    if(width*depth>=best)continue
    best=width*depth
    const x=(left+right)*.5*c-(top+bottom)*.5*s
    const z=(left+right)*.5*s+(top+bottom)*.5*c
    if(width<depth){
      const t=s
      s=c;c=-t
    }
    if(abs(c)>abs(s)?c<0:s<0){c=-c;s=-s}
    box={x,z,c,s,w:max(width,depth),d:min(width,depth)}
  }
  return box
}

function pointStop(data,[x,z]){
  let h
  for(const f of data.ways){
    if(f.type!==22||f.name!==lines[0])continue
    const hit=closest(f,x,z,h?.d2??26**2)
    if(hit)h=hit
  }
  if(!h)throw Error('Unconnected SkyShuttle stop')
  const {i,f:{pts:p}}=h
  const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=hypot(dx,dz)
  const q={x,z,c:dx/len,s:dz/len}
  // Median size of the island stops on the same guideway.
  return [...position(q,-19.85,-6.55),...position(q,19.85,-6.55),
    ...position(q,19.85,6.55),...position(q,-19.85,6.55)]
}

function envelope(pts){
  const xs=[],zs=[]
  for(let i=0;i<pts.length;i+=2){xs.push(pts[i]);zs.push(pts[i+1])}
  const left=min(...xs),right=max(...xs),top=min(...zs),bottom=max(...zs)
  return {pts,left,right,top,bottom,x:(left+right)/2,z:(top+bottom)/2}
}

export function surveyOverhead(data){
  const plan=[]
  for(const [id,x,z,line,name] of sites){
    const f=data.buildings[id]
    if(f.pts[0]!==x||f.pts[1]!==z)throw Error('Misregistered overhead site '+id)
    const box=rectangle(f)
    // The surveyed Zhangba exit plaza is 90 cm deeper than it is wide.
    // Its lanes run east/west under the short edge of the roof.
    if(id===134179){
      const {w,d,c,s}=box
      Object.assign(box,{w:d,d:w,c:-s,s:c})
    }
    plan.push({...box,f,id,line,name})
  }
  const byId=new Map(plan.map(q=>[q.id,q]))
  for(const [id,line,name,ring,platform] of annex){
    let q=byId.get(id)
    if(!q){
      const f=id>0?data.buildings[id]:envelope(ring.length===2?pointStop(data,ring):ring)
      q={...rectangle(f),f,id,line,name}
      plan.push(q)
    }
    q.survey=platform
  }
  for(const q of plan)if(q.line>=0)q.route=lines[q.line]
  return plan
}

export function approachRoads(data,f,pad=14){
  const roads=new Set()
  for(let i=floor((f.left-pad)/64);i<=floor((f.right+pad)/64);i++)
  for(let j=floor((f.top-pad)/64);j<=floor((f.bottom+pad)/64);j++){
    for(const r of data.lines.get(key(i,j))??[])roads.add(r)
  }
  return [...roads]
}

export function nearestRail(data,site,rails,u){
  const [x,z]=position(site,u,0)
  let distance=(site.d*.5+3)**2,q
  for(const r of rails){
    const hit=closest(r,x,z,distance)
    if(hit){distance=hit.d2;q=hit}
  }
  if(!q)return
  return {v:local(site,q.x,q.z)[1],y:data.roadY(q.f,q.x,q.z),rail:q.f}
}
