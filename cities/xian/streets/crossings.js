import {key} from '../../../src/engine/survey/data.js'
import {range} from '../geo/roundabout.js'
import {signalOffset} from '../transit/signals.js'

const {floor,hypot,abs,max,min,atan2}=Math
const local=(data,x,z)=>data.lines.get(key(floor(x/64),floor(z/64)))??[]
const inside=(tile,x,z)=>x>=tile.x&&z>=tile.z&&x<tile.x+256&&z<tile.z+256

// Traffic stops by the front bumper, upstream of the first carriageway.
// At a split road a second signal only marks the far side of the junction.
function setback(data,f,x,z,ux,uz){
  let d=data.junctions.signal(x,z)?4:0
  for(const cross of local(data,x,z)){
    if(cross===f||cross.type>18||cross.type===18&&f.type===18||cross.flags&3||cross.arc)continue
    const p=cross.pts
    for(let i=0;i<p.length;i+=2){
      if(p[i]!==x||p[i+1]!==z)continue
      const j=i?i-2:2,dx=p[j]-x,dz=p[j+1]-z
      if(abs(dx*uz-dz*ux)>.74*hypot(dx,dz))d=max(d,cross.h*.5+2.4)
    }
  }
  return d
}

function second(data,x,z,ux,uz){
  for(const f of local(data,x,z)){
    if(f.type>18||f.flags&3||f.arc)continue
    const p=f.pts
    for(let i=0;i<p.length;i+=2){
      if(x!==p[i]||z!==p[i+1])continue
      for(const dir of f.flags&4?[-2]:[-2,2]){
        for(let j=i+dir;j>=0&&j<p.length;j+=dir){
          const a=x-p[j],b=z-p[j+1],len=hypot(a,b)
          if(!len)continue
          if(len>=31||a*ux+b*uz<.85*len)break
          if(setback(data,f,p[j],p[j+1],ux,uz))return true
        }
      }
    }
  }
  return false
}

export function approaches(data,tile){
  const list=[]
  for(const f of data.junctions.ways(tile)){
    if(f.type>18||f.flags&3||f.arc||f.gate||f.h<=3)continue
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],length=hypot(dx,dz)
      if(length<.03)continue
      for(let k=0;k<(f.flags&4?1:2);k++){
        const x=p[i-2*k],z=p[i-2*k+1]
        if(!inside(tile,x,z)||range(x,z)<86)continue
        const ux=dx/length*(k?-1:1),uz=dz/length*(k?-1:1)
        const stop=setback(data,f,x,z,ux,uz)
        if(!stop||second(data,x,z,ux,uz))continue
        if(list.some(q=>(x-q.x)**2+(z-q.z)**2<32&&q.ux*ux+q.uz*uz>.83))continue
        const yaw=atan2(ux,-uz),phaseOffset=signalOffset(x,z,yaw)
        list.push({x,z,ux,uz,yaw,stop,phaseOffset,f,span:length,
          half:f.h*.5,divided:!!(f.flags&4)})
      }
    }
  }
  return list
}

export function walkways(data,tile,arms){
  const rows=[]
  for(const {type,x,z} of tile.points){
    if(type!==26||range(x,z)<92)continue
    const p=data.road(x,z,1.78)
    if(!p||p.f.type<17||p.f.type>18||p.f.flags&3||p.f.gate||p.f.h<4)continue
    if(arms.some(a=>hypot(a.x-x,a.z-z)<max(a.stop,11)))continue
    if(rows.some(q=>(x-q.x)**2+(z-q.z)**2<min(8,p.f.h*.78)**2))continue
    rows.push({x:p.x,z:p.z,ux:Math.sin(p.yaw),uz:-Math.cos(p.yaw),yaw:p.yaw,
      half:p.f.h*.5,f:p.f,stop:0})
  }
  return rows
}
