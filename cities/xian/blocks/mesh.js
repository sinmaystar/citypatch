import * as T from 'three'
import {limitBatch} from '../render/ranges.js'
import {surveyBounds} from '../../../src/models/structures/buffer.js'
import {PAINT} from './glass.js'

const {round,sqrt}=Math
const {toHalfFloat}=T.DataUtils

// u is metres to the right as seen from the street. d points out of the
// building. Keep surveyed world positions at full precision near tile edges.
export function point(edge,u,y,d){
  const {x,z,c,s}=edge
  return [x+c*u-s*d,y,z+s*u+c*d]
}

export class Shell{
  pos=[];normal=[];coat=[];uv=[];indices=[]

  vertex(x,y,z,nx,ny,nz,kind,color,u,v){
    this.pos.push(x,y,z)
    this.normal.push(round(nx*127),round(ny*127),round(nz*127))
    this.uv.push(toHalfFloat(u),toHalfFloat(v))
    this.coat.push(color>>16,color>>8&255,color&255,kind)
  }
  index(i,flip=false){
    if(flip)this.indices.push(i,i+2,i+1,i,i+3,i+2)
    else this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  face(a,b,c,d,kind,color,u=1,v=1,flip=false){
    const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2]
    const bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
    const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
    const inv=(flip?-1:1)/(sqrt(x*x+y*y+z*z)||1)
    const i=this.pos.length/3
    const add=(p,u,v)=>this.vertex(p[0],p[1],p[2],x*inv,y*inv,z*inv,kind,color,u,v)
    add(a,0,0);add(b,u,0);add(c,d?u:u*.5,v)
    if(d){add(d,0,v);this.index(i,flip)}
    else if(flip)this.indices.push(i,i+2,i+1)
    else this.indices.push(i,i+1,i+2)
  }
  panel(edge,a,b,y,h,d,kind,color,u=1,v=1,u0=0,v0=0){
    const {c,s}=edge
    const x=edge.x-s*d,z=edge.z+c*d
    const i=this.pos.length/3
    this.vertex(x+a*c,y,z+a*s,-s,0,c,kind,color,u0,v0)
    this.vertex(x+b*c,y,z+b*s,-s,0,c,kind,color,u,v0)
    this.vertex(x+b*c,h,z+b*s,-s,0,c,kind,color,u,v)
    this.vertex(x+a*c,h,z+a*s,-s,0,c,kind,color,u0,v)
    this.index(i)
  }
  // Encode the two sides of each sign as exact integers. A half-float
  // cannot distinguish the right margin from the next slot at city scale.
  sign(edge,a,b,y,h,d,kind,color,slot){
    this.panel(edge,a,b,y,h,d,kind,color,slot*2+1,1,slot*2)
  }
  // A ledge between two depths. The inner face is the wall. End caps
  // are optional for cornices running around the perimeter.
  band(edge,a,b,y,h,d,e,color,ends=false,kind=PAINT){
    this.panel(edge,a,b,y,h,e,kind,color)
    const l=point(edge,a,y,d),r=point(edge,b,y,d)
    const u=point(edge,a,h,d),v=point(edge,b,h,d)
    const p=point(edge,a,y,e),q=point(edge,b,y,e)
    const s=point(edge,a,h,e),t=point(edge,b,h,e)
    this.face(l,r,q,p,PAINT,color)
    this.face(s,t,v,u,PAINT,color)
    if(ends){
      this.face(l,p,s,u,PAINT,color)
      this.face(q,r,v,t,PAINT,color)
    }
  }
  box(edge,a,b,y,h,d,e,color,kind=PAINT){
    this.band(edge,a,b,y,h,d,e,color,true,kind)
    this.face(point(edge,b,y,d),point(edge,a,y,d),point(edge,a,h,d),point(edge,b,h,d),PAINT,color)
  }
  put(root,material,level){
    if(!this.indices.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('normal',new T.Int8BufferAttribute(this.normal,3,true))
    geo.setAttribute('coat',new T.Uint8BufferAttribute(this.coat,4))
    geo.setAttribute('uv',new T.Float16BufferAttribute(this.uv,2))
    geo.setIndex(this.indices)
    surveyBounds(geo)
    const mesh=new T.Mesh(geo,material)
    mesh.name='Xi’an neighbourhoods'
    mesh.castShadow=level>=0
    mesh.receiveShadow=level>0
    root.add(mesh)
    return limitBatch(mesh)
  }
}
