import {closest,index,key} from '../../../src/engine/survey/data.js'
import {kerbSection} from '../../../src/engine/survey/kerbs.js'
import {throat} from '../xiaozhai/islands.js'
import {apron,range} from '../geo/roundabout.js'

const {ceil,floor,max,min,abs,hypot}=Math
const bin=(x,z)=>key(floor(x/64),floor(z/64))
const vertex=(x,z)=>x+1048576*z

// One bit per kerb and one for markings through the centre of a junction.
// A feeder road opens only its own side of the through road.
export const leftGap=1,rightGap=2,unpainted=4

function intersects(data,f,x,z,ux,uz,margin,centre){
  const q={}
  for(const other of data.lines.get(bin(x,z))??[]){
    if(other===f||other.type>19||other.flags&3||other.arc)continue
    if(centre&&other.type>f.type)continue
    const r=other.h*.5+margin
    if(x<other.left-r||x>other.right+r||z<other.top-r||z>other.bottom+r)continue
    if(!closest(other,x,z,r*r,false,q))continue
    const p=other.pts,k=q.i
    const dx=p[k]-p[k-2],dz=p[k+1]-p[k-1]
    const crossing=abs(dx*uz-dz*ux)/hypot(dx,dz)
    if(crossing<.22){
      if(q.t===0||q.t===1||q.d2>(other.h*.5-.14)**2)continue
      if(centre)continue
    }
    if(q.d2<=(other.h*.5+.18+margin*crossing)**2)return true
  }
  return false
}

function sections(data,f,i){
  const {pts:p}=f,x=p[i-2],z=p[i-1]
  const dx=p[i]-x,dz=p[i+1]-z,d=hypot(dx,dz)
  const n=ceil(d/kerbSection),length=d/n,ux=dx/d,uz=dz/d
  const result=new Uint8Array(n)
  const w=f.h*.5+.13,pad=.5*length+.12
  const l=-uz*w,r=ux*w
  for(let j=0;j<n;j++){
    const a=x+dx*(j+.5)/n,b=z+dz*(j+.5)/n
    if(throat(a,b)||data.overhead?.onPlaza(a,b,.48)||abs(a+61.5)<100&&abs(b)<100&&(range(a,b)<82||apron(a,b,1.9))){
      result[j]=7
      continue
    }
    const left=data.avenue?.noInnerKerb(f,a,b)||intersects(data,f,a-l,b-r,ux,uz,pad,false)||data.crossings?.at(a-l,b-r,pad,1.35)
    const right=data.avenue?.merge(f,a)||intersects(data,f,a+l,b+r,ux,uz,pad,false)||data.crossings?.at(a+l,b+r,pad,1.35)
    const middle=intersects(data,f,a,b,ux,uz,pad,true)
    result[j]=(left?leftGap:0)|(right?rightGap:0)|(middle?unpainted:0)
  }
  return result
}

export function junctions(data){
  const gaps=new WeakMap(),rails=new Map(),signals=new Set(),zebras=new Set()
  for(const f of data.ways)if(f.type===22&&!(f.flags&2))index(rails,f,.5*f.h)
  for(const p of data.points){
    if(p.type===25)signals.add(vertex(p.x,p.z))
    if(p.type===26)zebras.add(vertex(p.x,p.z))
  }
  function cuts(f,i){
    let rows=gaps.get(f)
    if(!rows)gaps.set(f,rows=[])
    return rows[i/2]??=sections(data,f,i)
  }
  function open(f,i,t,side){
    const a=cuts(f,i)
    return a[min(a.length-1,floor(t*a.length))]&(side<0?leftGap:rightGap)
  }
  function ways({x,z}){
    const set=new Set()
    for(let j=z/64;j<z/64+4;j++)for(let i=x/64;i<x/64+4;i++){
      const id=key(i,j)
      for(const list of [data.lines.get(id),rails.get(id)])if(list){
        for(const f of list)if(!f.arc)set.add(f)
      }
    }
    return set
  }
  const signal=(x,z)=>signals.has(vertex(x,z))
  const crossing=(x,z)=>zebras.has(vertex(x,z))
  const trackIn=(i,j)=>rails.get(key(i,j))?.some(f=>f.rapid==null&&!f.arc)
  function tracks(x,z,width=512){
    const set=new Set()
    for(let j=z/64;j<(z+width)/64;j++)for(let i=x/64;i<(x+width)/64;i++){
      const list=rails.get(key(i,j))
      if(list)for(const f of list)if(f.rapid==null&&!f.arc)set.add(f)
    }
    return set
  }
  return {cuts,open,ways,signal,crossing,trackIn,tracks}
}

// Select each short road section by its own position, independent of the
// way's centroid or the resident level on either side of a tile boundary.
export function spans(tile,f,callback,size=256){
  const {pts:p}=f
  let offset=0
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const d=hypot(dx,dz)
    if(d<.03)continue
    if(max(x,p[i])>=tile.x&&min(x,p[i])<tile.x+size&&max(z,p[i+1])>=tile.z&&min(z,p[i+1])<tile.z+size){
      const n=ceil(d/kerbSection),step=d/n
      let first=-1,last
      for(let j=0;j<n;j+=4){
        const k=min(j+4,n),t=(j+k)*.5/n,a=x+dx*t,b=z+dz*t
        if(a<tile.x||a>=tile.x+size||b<tile.z||b>=tile.z+size)continue
        if(first<0)first=j
        last=k
      }
      if(first>=0)callback({x,z,ux:dx/d,uz:dz/d,d,offset,i,n,step,first,last})
    }
    offset+=d
  }
}
