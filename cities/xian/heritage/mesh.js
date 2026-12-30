import * as T from 'three'
import {limitBatch} from '../render/ranges.js'
import {face} from './layout.js'
import {architecturalDepth} from '../render/caster.js'

// All work on one vector tile shares an indexed mesh. Vertices are local to
// a facade until the last write, so a metre means the same on every side.
export class Masonry{
 constructor(level){
  this.level=level
  this.used=0
  this.bands=[]
  this.allocate(1024)
 }
 allocate(points){
  const attrs=new Float32Array(points*5),finish=new Uint8Array(points*8)
  if(this.attrs){
   attrs.set(this.attrs)
   finish.set(this.finish)
  }
  if(this.normals){
   const normals=new Int8Array(points*3)
   normals.set(this.normals)
   this.normals=normals
  }
  this.attrs=attrs
  this.finish=finish
 }
 facade(site,i=0){
  return new Facade(this,face(site,i))
 }
 mesh(material){
  const count=this.used
  const a=new T.InterleavedBuffer(this.attrs.slice(0,count*5),5)
  const b=new T.InterleavedBuffer(this.finish.slice(0,count*8),8)
  let size=count*1.5
  for(const {n,rows} of this.bands)size+=(rows-1)*n*6-rows*(n+1)*1.5
  const ix=count>65535?new Uint32Array(size):new Uint16Array(size)
  let j=0
  const p=a.array
  function face(u,v,w,t){
   ix[j++]=u;ix[j++]=v;ix[j++]=w
   // The fourth point of a fan cap repeats its centre.
   const k=u*5,l=t*5
   if(p[k]===p[l]&&p[k+1]===p[l+1]&&p[k+2]===p[l+2])return
   ix[j++]=u;ix[j++]=w;ix[j++]=t
  }
  let i=0
  for(const {start,n,rows,axial} of this.bands){
   for(;i<start;i+=4)face(i,i+1,i+2,i+3)
   for(let k=1;k<rows;k++){
    for(let h=0;h<n;h++){
     const lo=i+h,hi=lo+n+1
     if(axial)face(lo,hi,hi+1,lo+1)
     else face(lo,lo+1,hi+1,hi)
    }
    i+=n+1
   }
   i+=n+1
  }
  for(;i<count;i+=4)face(i,i+1,i+2,i+3)
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(ix.subarray(0,j),1))
  if(this.normals)g.setAttribute('normal',new T.BufferAttribute(this.normals.slice(0,count*3),3,true))
  g.setAttribute('position',new T.InterleavedBufferAttribute(a,3,0))
  g.setAttribute('uv',new T.InterleavedBufferAttribute(a,2,3))
  g.setAttribute('pigment',new T.InterleavedBufferAttribute(b,4,0,true))
  g.setAttribute('inlay',new T.InterleavedBufferAttribute(b,4,4,false))
  const mesh=new T.Mesh(g,material)
  mesh.name='Xi’an heritage'
  mesh.customDepthMaterial=architecturalDepth
  mesh.castShadow=mesh.receiveShadow=this.level>=0
  return limitBatch(mesh)
 }
}

const unit=[0,0,1,1]
class Facade{
 constructor(batch,frame){
  this.batch=batch
  this.frame=frame
  this.level=batch.level
 }
 // On a moulding, consecutive rings share the same point normals.
 // Repeat the seam once to preserve UV derivatives across the last face.
 ring(p,points,normals,row,axial){
  const {site,c,s}=this.frame,b=this.batch,n=points.length
  // Other finishes can paint edges using the absolute 0–1 face UV.
  if(p.layer!==0&&p.layer!==3){
   if(row){
    const {vertices:v,directions:d}=this.previous
    for(let i=0;i<n;i++){
     const j=(i+1)%n
     if(axial)this.quad(p,v[i],points[i],points[j],v[j],unit,null,[d[i],normals[i],normals[j],d[j]])
     else this.quad(p,v[i],v[j],points[j],points[i],unit,null,[d[i],d[j],normals[j],normals[i]])
    }
   }
   this.previous={vertices:points,directions:normals}
   return
  }
  if(!row)b.bands.push({start:b.used,n,rows:0,axial})
  b.bands[b.bands.length-1].rows++
  const end=b.used+n+1
  if(end*5>b.attrs.length)b.allocate(end*2)
  b.normals??=new Int8Array(b.attrs.length/5*3)
  const {attrs,finish}=b
  let j=b.used*5,k=b.used*8,t=b.used*3
  for(let i=0;i<=n;i++){
   const h=i===n?0:i,v=points[h],normal=normals[h]
   attrs[j++]=site.x+c*v[0]-s*v[2]
   attrs[j++]=site.y+v[1]
   attrs[j++]=site.z+s*v[0]+c*v[2]
   attrs[j++]=axial?row:i
   attrs[j++]=axial?i:row
   finish[k++]=p.rgb>>16
   finish[k++]=p.rgb>>8
   finish[k++]=p.rgb
   finish[k++]=255
   finish[k++]=p.layer
   finish[k++]=p.light
   finish[k++]=p.gloss
   finish[k++]=p.lamp+(site.id==='bell'?128:0)
   b.normals[t++]=(c*normal[0]-s*normal[2])*127
   b.normals[t++]=normal[1]*127
   b.normals[t++]=(s*normal[0]+c*normal[2])*127
  }
  b.used=end
 }
 quad(p,a,b,c,d,uv=unit,shade,normals){
  const batch=this.batch
  const {site,c:cos,s:sin}=this.frame
  if((batch.used+4)*5>batch.attrs.length)batch.allocate(batch.used*2)
  const {attrs,finish}=batch
  let j=batch.used*5,k=batch.used*8
  for(let i=0;i<4;i++){
   const pt=i===0?a:i===1?b:i===2?c:d
   attrs[j++]=site.x+cos*pt[0]-sin*pt[2]
   attrs[j++]=site.y+pt[1]
   attrs[j++]=site.z+sin*pt[0]+cos*pt[2]
   attrs[j++]=uv.length===8?uv[i*2]:uv[i===0||i===3?0:2]
   attrs[j++]=uv.length===8?uv[i*2+1]:uv[i<2?1:3]
   finish[k++]=p.rgb>>16
   finish[k++]=p.rgb>>8
   finish[k++]=p.rgb
   finish[k++]=shade?255*shade[i]:255
   finish[k++]=p.layer
   finish[k++]=p.light
   finish[k++]=p.gloss
   finish[k++]=p.lamp+(site.id==='bell'?128:0)
  }
  if(normals){
   batch.normals??=new Int8Array(batch.attrs.length/5*3)
   let i=batch.used*3
   for(const [x,y,z] of normals){
    batch.normals[i++]=(cos*x-sin*z)*127
    batch.normals[i++]=y*127
    batch.normals[i++]=(sin*x+cos*z)*127
   }
  }
  batch.used+=4
 }
 wall(x1,y1,x2,y2,z,p,uv,shade){
  this.quad(p,[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z],uv,shade)
 }
 floor(x1,z1,x2,z2,y,p,uv,shade){
  this.quad(p,[x1,y,z2],[x2,y,z2],[x2,y,z1],[x1,y,z1],uv,shade)
 }
 box(x,y,z,w,h,d,p){
  const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h
  this.wall(l,y,r,t,f,p)
  this.wall(r,y,l,t,b,p)
  this.quad(p,[r,y,f],[r,y,b],[r,t,b],[r,t,f])
  this.quad(p,[l,y,b],[l,y,f],[l,t,f],[l,t,b])
  this.floor(l,b,r,f,t,p)
  this.floor(l,f,r,b,y,p)
 }
 // A polygonal column, turned ornament or ridge. The end radius can differ.
 rod(a,b,r,p,n=6,end=r,caps=true){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const l=Math.sqrt(dx*dx+dy*dy+dz*dz),q=Math.sqrt(dx*dx+dz*dz)
  const u=q?dz/q:1,v=q?-dx/q:0
  const f=dy*v/l,g=(dz*u-dx*v)/l,h=-dy*u/l
  let prev,next
  for(let i=0;i<=n;i++){
   const angle=i*2*Math.PI/n,c=Math.cos(angle),s=Math.sin(angle)
   const x=u*c+f*s,y=g*s,z=v*c+h*s
   const lo=[a[0]+x*r,a[1]+y*r,a[2]+z*r]
   const hi=[b[0]+x*end,b[1]+y*end,b[2]+z*end]
   if(i){
    this.quad(p,prev,lo,hi,next,[(i-1)/n,0,i/n,1])
    if(caps){
     this.quad(p,a,lo,prev,a)
     this.quad(p,b,next,hi,b)
    }
   }
   prev=lo
   next=hi
  }
 }
 // Extrude a rectangular beam along a run in the facade plane.
 beam(x1,y1,x2,y2,v,h,d,p,uv,front=p){
  const f=v+d/2,b=v-d/2
  this.quad(front,[x1,y1,f],[x2,y2,f],[x2,y2+h,f],[x1,y1+h,f],uv)
  this.quad(p,[x1,y1,b],[x2,y2,b],[x2,y2+h,b],[x1,y1+h,b],uv)
  this.quad(p,[x1,y1+h,f],[x2,y2+h,f],[x2,y2+h,b],[x1,y1+h,b])
  this.quad(p,[x1,y1,f],[x2,y2,f],[x2,y2,b],[x1,y1,b])
 }
}
