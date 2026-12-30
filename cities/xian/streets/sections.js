import {key} from '../../../src/engine/survey/data.js'
import {isFrontage} from '../geo/avenues.js'

const {min,max,abs,floor}=Math

// Work in cross-section coordinates. The station increases southward on
// North and South Streets and eastward on East and West Streets. Keep
// the frame right-handed when rotating it, including the lane order.
function nearby(data,{from,to,nose=from,left,right,across}){
  const ways=new Set()
  for(let j=floor(nose/64);j<=floor(to/64);j++){
    for(let i=floor(left/64);i<=floor(right/64);i++){
      const id=across?key(j,-1-i):key(i,j)
      for(const f of data.lines.get(id)??[])ways.add(f)
    }
  }
  return ways
}

// Opposite sides of a divided road bend at different stations. Intersect
// both edges with the same cross section rather than pairing up nodes.
export function survey(data,axis){
  const {from,to,nose=from,left,right,across,centreOnly,name}=axis
  const main=new Set(),tracks=[[],[],[],[]],junctions=[]
  for(const f of nearby(data,axis)){
    if(f.flags&3||f.type>20||f.arc)continue
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const u=across?-p[i-1]:p[i-2],v=across?p[i-2]:p[i-1]
      const endU=across?-p[i+1]:p[i],endV=across?p[i]:p[i+1]
      const du=endU-u,dv=endV-v,low=min(v,endV),high=max(v,endV)
      if(low>to||high<nose||max(u,endU)<left||min(u,endU)>right)continue
      if(abs(dv)<abs(du)*.86){
        const end=min(right,max(u,endU)),start=max(left,min(u,endU))
        const a=v+dv*(start-u)/du,b=v+dv*(end-u)/du
        const clearance=f.h/2+(f.type<19?2.25:1.36)
        junctions.push([min(a,b)-clearance,max(a,b)+clearance])
        continue
      }
      if(!(f.flags&4)||abs(du)>.35*abs(dv)||!dv)continue
      if(f.type!==17&&f.type!==18)continue
      if(across&&f.type===18&&!isFrontage(f))continue
      if(f.type===17){
        if(name&&name!==f.name)continue
        main.add(f)
      }
      const col=f.type===17?(dv>0?1:2):(dv>0?0:3)
      const slope=du/dv,half=f.h*.5*Math.hypot(1,slope)
      tracks[col].push({low,high,u,v,slope,half})
    }
  }
  function section(at){
    const edges=tracks.map(way=>{
      const l=way.find(p=>p.low<=at&&at<=p.high)
      if(!l)return
      const u=l.u+(at-l.v)*l.slope
      return [u-l.half,u+l.half]
    })
    if(!edges[1]||!edges[2])return
    return edges.slice(0,3).map((edge,i)=>{
      if(!edge||!edges[i+1]||centreOnly&&i!==1)return null
      const a=edge[1],b=edges[i+1][0],u=(a+b)*.5
      const x=across?at:u,z=across?-u:at
      return {x,z,width:b-a,y:data.grade(x,z)+.068,across}
    })
  }
  return {main,section,junctions,axis}
}
