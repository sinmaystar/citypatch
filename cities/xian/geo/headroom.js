import {closest,key} from '../../../src/engine/survey/data.js'

const {abs,max,floor,hypot}=Math
const height=6.08

function joined(f,g,x,z){
  const a=f.pts,b=g.pts
  for(let i=0;i<a.length;i+=2){
    if(abs(a[i]-x)>17||abs(a[i+1]-z)>17)continue
    for(let k=0;k<b.length;k+=2)if(a[i]===b[k]&&a[i+1]===b[k+1])return true
  }
  return false
}

// A short connector can separate a bridge endpoint and its first turn
// (e.g. Hanguang Gate). The edges overlap, but both lanes meet at grade.
function turn(point,road,others){
  if(!point.end||road.t>0&&road.t<1)return false
  for(const link of others){
    if(link.flags&3||link.type>19||link.gate)continue
    const p=link.pts
    const at=(i,v)=>p[i]===v.x&&p[i+1]===v.z
    const j=p.length-2
    if(at(0,point)&&at(j,road)||at(j,point)&&at(0,road))return true
  }
  return false
}

function crosses(f,point,dx,dz,others,road){
  const {x,z}=point
  for(const g of others){
    if(g.type>18||g.flags&3||g.gate||g===f)continue
    const r=g.h*.5+2.82
    if(x<g.left-r||x>g.right+r||z<g.top-r||z>g.bottom+r)continue
    if(!closest(g,x,z,r*r,false,road))continue
    const q=g.pts,i=road.i,u=q[i]-q[i-2],v=q[i+1]-q[i-1]
    const length=hypot(u,v)
    if(abs(dx*v-dz*u)<.435*length)continue
    if(abs((x-road.x)*u+(z-road.z)*v)>2.85*length)continue
    if(joined(f,g,x,z)||turn(point,road,others))continue
    return true
  }
  return false
}

// The bridge tag commonly ends at the abutment. Dropping the entire
// deck to grade in this short span leaves trucks taller than the bridge.
// Extend the ramp out along the connected, surveyed approach instead.
export function headroom(data,decks,extend){
  const queue=[],near={}
  for(const {f,points} of decks){
    if(f.type>20||f.gate||f.flags&16)continue
    for(let j=0;j<points.length;j++){
      const v=points[j]
      if(v.rise)continue
      const a=points[max(0,j-1)],b=points[j+1]??v
      const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
      if(d<.01)continue
      const others=data.lines.get(key(floor(v.x/64),floor(v.z/64)))
      if(!others||!crosses(f,v,dx/d,dz/d,others,near))continue
      v.rise=height
      v.foot=f.type===20
      queue.push(v)
    }
  }
  for(let i=0;i<queue.length;i++){
    const v=queue[i]
    if(v.end&&!v.extended){
      v.extended=true
      const list=data.lines.get(key(floor(v.x/64),floor(v.z/64)))
      if(list)for(const g of list){
        if(g.flags&3||g.type>20||g.arc||g.gate||(g.type===20)!==v.foot)continue
        for(let k=0;k<g.pts.length;k+=2){
          if(g.pts[k]===v.x&&g.pts[k+1]===v.z){extend(g);break}
        }
      }
    }
    for(const {node:w,limit} of v.edges){
      const h=v.rise-limit
      if(h<=(w.rise??0)+.0001)continue
      w.rise=h
      w.foot=v.foot
      queue.push(w)
    }
  }
}
