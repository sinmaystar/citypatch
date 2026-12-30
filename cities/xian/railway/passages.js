import {closest,key,index} from '../../../src/engine/survey/data.js'
import tunnels from './underpasses.json' with {type:'json'}

const {abs,hypot,ceil,floor}=Math
const vertex=(x,z)=>x+1048576*z
const bin=(x,z)=>key(floor(x/64),floor(z/64))
const edges=new Map()
for(const [id,x,z,a,b] of tunnels){
  edges.set(vertex(x,z),{id,end:vertex(a,b)})
  edges.set(vertex(a,b),{id,end:vertex(x,z)})
}

function connected(data,x,z){
  const others=data.lines.get(bin(x,z))
  return others?.some(g=>g.type<20&&!(g.flags&2)&&closest(g,x,z,.31**2))
}

function crossing(data,p,rails){
  const tracks=new Set()
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const d=hypot(dx,dz),n=ceil(d/4)
    for(let j=.5;j<n;j++){
      const a=x+dx*j/n,b=z+dz*j/n
      const block=data.inside(a,b)
      if(block&&block.bot<2)return
      for(const f of rails.get(bin(a,b))??[]){
        if(tracks.has(f))continue
        const q=closest(f,a,b,3.62**2)
        if(!q)continue
        const k=q.i,s=f.pts,u=s[k]-s[k-2],v=s[k+1]-s[k-1]
        if(abs(dx*v-dz*u)>.37*d*hypot(u,v))tracks.add(f)
      }
    }
  }
  return tracks
}

export function passages(data,rails){
  const sites=[]
  for(const f of data.ways){
    if(f.type>19||!(f.flags&2))continue
    const p=f.pts,last=p.length-2
    const record=edges.get(vertex(p[0],p[1]))
    if(!record||record.end!==vertex(p[last],p[last+1]))continue
    if(!connected(data,p[0],p[1])||!connected(data,p[last],p[last+1]))continue
    const tracks=crossing(data,p,rails)
    if(!tracks?.size||[...tracks].some(g=>g.rapid!=null))continue
    const {id}=record
    sites.push({id,f,tracks})
    for(const g of tracks)g.aboveBore=true
    f.bore=id
    f.gate=true
    f.flags&=~2
    index(data.lines,f,f.h*.5+.4)
  }
  data.passages=sites
}
