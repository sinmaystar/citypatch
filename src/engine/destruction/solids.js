import {V,clamp} from '../math.js'
import {intersectsHull} from '../footprint.js'
import {closest,contains,pushPrism,tracePrism} from '../survey/data.js'
import {anyCell,cell,cellKey,traceCells} from './grid.js'
import {fitBounds,localPoint,projectSolid,riseAt} from './rigid.js'
export {riseAt}

const {abs,cos,sin,min,max,sqrt}=Math

export function closestBoxPoint(p,box,out){
 const c=Math.cos(box.yaw),s=Math.sin(box.yaw),x=p.x-box.x,z=p.z-box.z
 const u=clamp(c*x+s*z,-box.w*.5,box.w*.5)
 const v=clamp(-s*x+c*z,-box.d*.5,box.d*.5)
 return out.set(box.x+c*u-s*v,clamp(p.y,box.y,box.top),box.z+s*u+c*v)
}

function prism(owner,solid){
  const {x,z,w,d,yaw=0}=solid
  const c=cos(yaw),s=sin(yaw)
  let pts=solid.pts
  if(!pts){
    const dx=c*w/2,dz=s*w/2,ex=-s*d/2,ez=c*d/2
    pts=[x-dx-ex,z-dz-ez,x+dx-ex,z+dz-ez,x+dx+ex,z+dz+ez,x-dx+ex,z-dz+ez]
  }
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,minY=Infinity,maxY=-Infinity
  for(let i=0;i<pts.length;i+=2){
    left=min(left,pts[i]);right=max(right,pts[i])
    top=min(top,pts[i+1]);bottom=max(bottom,pts[i+1])
    const rise=riseAt(solid,pts[i],pts[i+1])
    minY=min(minY,solid.y+rise);maxY=max(maxY,solid.top+rise)
  }
  return {owner,solid,pts,left,right,top,bottom,minY,maxY,c,s,x,z,hx:w/2,hz:d/2}
}

// A split slab may be concave. In hull space each edge has three
// separating axes against the vehicle rectangle, including its own normal.
function slabIntersects(f,x,z,w,l,c,s){
  if(contains(f,x,z))return true
  const a=f.pts
  const dx=a[a.length-2]-x,dz=a[a.length-1]-z
  let u=c*dx+s*dz,v=c*dz-s*dx
  for(let i=0;i<a.length;i+=2){
    const dx=a[i]-x,dz=a[i+1]-z
    const p=c*dx+s*dz,q=c*dz-s*dx
    if(min(p,u)<w&&max(p,u)>-w&&min(q,v)<l&&max(q,v)>-l&&
      abs(u*q-v*p)<w*abs(q-v)+l*abs(p-u))return true
    u=p;v=q
  }
  return false
}

// A tile can retire its meshes while these prisms still obstruct a long shot.
// Keep moving fragments out of the survey index used by the city generators.
export function destructionSolids(data){
  const owners=new Map(),bins=new Map()
  const footprints=new WeakMap()
  let barriers=0,ignored=null

  function cells(f,add,left=cell(f.left-.01),right=cell(f.right+.01),top=cell(f.top-.01),bottom=cell(f.bottom+.01)){
    for(let i=left;i<=right;i++)
    for(let j=top;j<=bottom;j++){
      const id=cellKey(i,j),bin=bins.get(id)
      if(add){
        if(bin)bin.add(f)
        else bins.set(id,new Set([f]))
      }else{
        bin.delete(f)
        if(!bin.size)bins.delete(id)
      }
    }
  }
  function set(owner,solids,bodies){
    const previous=owners.get(owner)
    if(previous)for(const f of previous){
      if(!f.solid.traceOnly)barriers--
      cells(f,false)
    }
    const next=solids.map(solid=>prism(owner,solid))
    if(bodies)for(const body of bodies){
      if(body.landed)continue
      for(const solid of body.pieces){
        const f={owner,body,solid,local:prism(owner,solid)}
        fitBounds(f)
        next.push(f)
      }
    }
    if(!next.length){owners.delete(owner);return}
    owners.set(owner,next)
    for(const f of next){
      if(!f.solid.traceOnly)barriers++
      cells(f,true)
    }
  }
  // Most pieces stay in their existing bins while falling. Only update
  // membership when the bounds cross a cell edge or a piece lands.
  function refit(owner){
    const parts=owners.get(owner)
    if(!parts)return
    footprints.delete(parts)
    let n=0
    for(const f of parts){
      if(f.body){
        if(f.body.landed){
          if(!f.solid.traceOnly)barriers--
          cells(f,false)
          continue
        }
        const l=cell(f.left-.01),r=cell(f.right+.01),t=cell(f.top-.01),b=cell(f.bottom+.01)
        fitBounds(f)
        if(l!==cell(f.left-.01)||r!==cell(f.right+.01)||t!==cell(f.top-.01)||b!==cell(f.bottom+.01)){
          cells(f,false,l,r,t,b)
          cells(f,true)
        }
      }
      parts[n++]=f
    }
    parts.length=n
    if(!n)owners.delete(owner)
  }
  function hull(f,low,high){
    if(!f.body)return f
    if(f.hull?.low!==low||f.hull.high!==high){
      const section=projectSolid(f,low,high)
      f.hull={low,high,shape:section&&prism(f.owner,section)}
    }
    return f.hull.shape
  }
  // The pilot samples many overlapping cells. A new set of pieces
  // invalidates its envelope without doing any work for streets on foot.
  function footprint(owner){
    const pieces=owners.get(owner)
    if(!pieces)return
    let bounds=footprints.get(pieces)
    if(!bounds){
      let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,base=Infinity,roof=-Infinity
      for(const piece of pieces){
        left=min(left,piece.left);right=max(right,piece.right)
        top=min(top,piece.top);bottom=max(bottom,piece.bottom)
        base=min(base,piece.minY);roof=max(roof,piece.maxY)
      }
      bounds={left,right,top,bottom,base,height:roof-base}
      footprints.set(pieces,bounds)
    }
    return {...bounds}
  }
  const at=(x,z)=>bins.get(cellKey(cell(x),cell(z)))
  const localOrigin=V(),localDirection=V()
  function tracePiece(f,o,d,len){
    if(f.local){
      const {pose}=f.body
      o=localPoint(pose,o.x,o.y,o.z,localOrigin)
      d=localPoint(pose,d.x,d.y,d.z,localDirection,true)
      f=f.local
    }
    const b=f.solid
    if(b.riseX===undefined)return tracePrism(f,o,d,len,b.y,b.top)
    // Shear both the ray and slab parallel to Y. Range along the
    // original ray stays in metres, including hits on the thin edges.
    const origin={x:o.x,z:o.z,y:o.y-riseAt(b,o.x,o.z)}
    const direction={x:d.x,z:d.z,y:d.y-b.riseX*d.x-b.riseZ*d.z}
    return tracePrism(f,origin,direction,len,b.y,b.top)
  }
  const vertical=V(),up=V(0,1,0),down=V(0,-1,0)
  function faceHeight(f,x,z,upper){
    if(!f.local){
      if(!contains(f,x,z))return upper?-Infinity:Infinity
      return (upper?f.solid.top:f.solid.y)+riseAt(f.solid,x,z)
    }
    const start=upper?f.maxY+.03:f.minY-.03
    const range=f.maxY-f.minY+.06
    const dist=tracePiece(f,vertical.set(x,start,z),upper?down:up,range)
    if(dist>=range)return upper?-Infinity:Infinity
    return upper?start-dist:start+dist
  }
  function ground(x,z,limit,y){
    const here=at(x,z)
    if(here)for(const f of here){
      if(f.solid.traceOnly||f.maxY<=y||f.minY>limit||x<f.left||x>f.right||z<f.top||z>f.bottom)continue
      const top=faceHeight(f,x,z,true)
      if(top>y&&top<=limit)y=top
    }
    return y
  }
  function soffit(x,z,y,limit){
    const here=at(x,z)
    if(here)for(const f of here){
      if(f.solid.traceOnly||f.minY>=limit||f.maxY<y+1.51||x<f.left||x>f.right||z<f.top||z>f.bottom)continue
      const bottom=faceHeight(f,x,z,false)
      if(bottom>=y+1.51&&bottom<limit)limit=bottom
    }
    return limit
  }
  function inside(x,z){
    const here=at(x,z)
    if(!here)return null
    // City surfaces can build bus stops by calling inside(). Only the
    // underlying road and terrain are needed for a street-level footprint.
    let grade
    for(const part of here){
      if(x<part.left||x>part.right||z<part.top||z>part.bottom)continue
      if(part.solid.traceOnly)continue
      grade??=data.roadSurface(x,z,Infinity,data.land(x,z))
      if(part.minY>=grade+1.8||part.maxY<=grade+.35)continue
      const f=hull(part,grade+.35,grade+1.8)
      if(!f||!contains(f,x,z))continue
      const s=f.solid
      const rise=riseAt(s,x,z)
      if(s.y+rise<grade+1.8&&s.top+rise>grade+.35)
        return {...f,baseY:s.y+rise,h:s.top-s.y,bot:0}
    }
    return null
  }
  function push(pos,y,r,h,step){
    const {x,z}=pos,edge={}
    let hit=false
    for(let i=cell(x-r);i<=cell(x+r);i++)
    for(let j=cell(z-r);j<=cell(z+r);j++){
      const bin=bins.get(cellKey(i,j))
      if(!bin)continue
      for(const part of bin){
        if(part.solid.traceOnly||part.maxY<=y+step||part.minY>=y+h)continue
        if(part.left>pos.x+r||part.right<pos.x-r||part.top>pos.z+r||part.bottom<pos.z-r)continue
        const f=hull(part,y+step,y+h)
        if(!f)continue
        const s=f.solid
        if(s.riseX!==undefined){
          const rise=riseAt(s,pos.x,pos.z)
          if(s.top+rise<=y+step||s.y+rise>=y+h)continue
        }
        if(pushPrism(f,pos,r,edge))hit=true
      }
    }
    return hit
  }
  function blocking(bin){
    for(const part of bin)if(!part.solid.traceOnly)return true
    return false
  }
  function barriersIn(left,top,right,bottom){
    return barriers>0&&anyCell(bins,blocking,left,top,right,bottom)
  }
  function blocksHull({x,y,z},w,l,c,s,dx,dz,step,height){
    for(let i=cell(x-dx);i<=cell(x+dx);i++)
    for(let j=cell(z-dz);j<=cell(z+dz);j++){
      const bin=bins.get(cellKey(i,j))
      if(!bin)continue
      for(const part of bin){
        if(part.solid.traceOnly||part.maxY<=y+step||part.minY>=y+height)continue
        if(part.left>x+dx||part.right<x-dx||part.top>z+dz||part.bottom<z-dz)continue
        const f=hull(part,y+step,y+height)
        if(!f)continue
        const b=f.solid
        if(b.riseX!==undefined){
          const rise=riseAt(b,x,z)
          const span=abs(b.riseX*c+b.riseZ*s)*w+abs(b.riseZ*c-b.riseX*s)*l
          if(b.top+rise+span<=y+step||b.y+rise-span>=y+height)continue
        }
        if(b.pts?slabIntersects(f,x,z,w,l,c,s):intersectsHull(f,x,z,w,l,c,s))return true
      }
    }
    return false
  }
  // In a collapsed block a bin can contain hundreds of short fragments.
  // Reject pieces outside the part of this shot that crosses the bin.
  function traceBin(bin,o,d,len,entry,exit){
    const x=o.x+entry*d.x,y=o.y+entry*d.y,z=o.z+entry*d.z
    const u=o.x+exit*d.x,v=o.y+exit*d.y,w=o.z+exit*d.z
    const left=min(x,u)-1e-6,right=max(x,u)+1e-6
    const top=min(z,w)-1e-6,bottom=max(z,w)+1e-6
    const low=min(y,v)-1e-6,high=max(y,v)+1e-6
    for(const f of bin){
      if(f.owner===ignored)continue
      if(f.minY>high||f.maxY<low||f.left>right||f.right<left||f.top>bottom||f.bottom<top)continue
      len=tracePiece(f,o,d,len)
    }
    return len
  }
  function trace(o,d,len){
    return traceCells(bins,o,d,len,traceBin)
  }
  function contact(p){
    const here=at(p.x,p.z)
    if(!here)return
    let cut=.006,hit,rotation
    const edge={}
    for(const part of here){
      if(p.x<part.left-cut||p.x>part.right+cut||p.z<part.top-cut||p.z>part.bottom+cut)continue
      const f=part.local??part,pose=part.body?.pose
      const {x,y,z}=pose?localPoint(pose,p.x,p.y,p.z,localOrigin):p
      const {solid,owner}=f
      const local=y-riseAt(solid,x,z)
      if(local>solid.top+cut||local<solid.y-cut)continue
      const low=abs(local-solid.y),high=abs(local-solid.top)
      if(min(low,high)<cut&&contains(f,x,z)){
        cut=min(low,high)
        const normal=V(-(solid.riseX??0),1,-(solid.riseZ??0)).normalize()
        hit={solid,owner,normal:low<high?normal.negate():normal}
        rotation=pose
      }
      if(!closest(f,x,z,cut*cut,true,edge))continue
      cut=sqrt(edge.d2)
      const a=f.pts,k=edge.i,j=k?k-2:a.length-2
      const normal=V(a[k+1]-a[j+1],0,a[j]-a[k]).normalize()
      if(contains(f,edge.x+.001*normal.x,edge.z+.001*normal.z))normal.negate()
      hit={solid,owner,normal}
      rotation=pose
    }
    if(rotation)hit.normal.transformDirection(rotation)
    return hit
  }
  function without(owner,fn){
    const previous=ignored
    ignored=owner
    try{return fn()}finally{ignored=previous}
  }
  return {set,refit,footprint,ground,soffit,inside,push,blocksHull,trace,contact,barriersIn,without,get hasBarriers(){return barriers>0}}
}
