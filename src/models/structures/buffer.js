import * as T from 'three'

// The survey tiles have unpacked xyz triples. Keep the same area weights,
// winding, Float32 accumulation and degenerate faces as BufferGeometry.
// The usual attribute dispatch is expensive for a whole streamed district.
export function surveyNormals(g){
 const p=g.attributes.position
 if(!g.index||p.normalized||p.itemSize!==3||p.isInterleavedBufferAttribute||g.attributes.normal){
    g.computeVertexNormals()
    return
 }
 const v=p.array,n=new Float32Array(v.length),index=g.index.array
 for(let t=0;t<index.length;t+=3){
   const a=3*index[t],b=3*index[t+1],c=3*index[t+2]
   const abx=v[a]-v[b],aby=v[a+1]-v[b+1],abz=v[a+2]-v[b+2]
   const cbx=v[c]-v[b],cby=v[c+1]-v[b+1],cbz=v[c+2]-v[b+2]
   const x=cby*abz-cbz*aby,y=cbz*abx-cbx*abz,z=cbx*aby-cby*abx
   n[a]+=x;n[a+1]+=y;n[a+2]+=z
   n[b]+=x;n[b+1]+=y;n[b+2]+=z
   n[c]+=x;n[c+1]+=y;n[c+2]+=z
 }
 for(let i=0;i<n.length;i+=3){
   const x=n[i],y=n[i+1],z=n[i+2],scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
   n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale
 }
 g.setAttribute('normal',new T.BufferAttribute(n,3))
}

// Mesh bounds can be computed directly in integer centimetres for heritage
// buildings. Keep the tight radius instead of the box diagonal. At airport
// scale a looser sphere would pull whole concourses into the shadow pass.
export function surveyBounds(g){
 const p=g.attributes.position
 if(!p||p.normalized||p.itemSize!==3||p.isInterleavedBufferAttribute||g.morphAttributes.position){
   g.computeBoundingBox();g.computeBoundingSphere()
   return
 }
 const v=p.array
 let x0=Infinity,y0=x0,z0=x0,x1=-Infinity,y1=x1,z1=x1
 for(let i=0;i<v.length;i+=3){
   const x=v[i],y=v[i+1],z=v[i+2]
   x0=Math.min(x,x0);y0=Math.min(y,y0);z0=Math.min(z,z0)
   x1=Math.max(x,x1);y1=Math.max(y,y1);z1=Math.max(z,z1)
 }
 const box=g.boundingBox??=new T.Box3(),sphere=g.boundingSphere??=new T.Sphere()
 box.min.set(x0,y0,z0);box.max.set(x1,y1,z1)
 const center=box.getCenter(sphere.center)
 let radius=0
 for(let i=0;i<v.length;i+=3){
    const x=v[i]-center.x,y=v[i+1]-center.y,z=v[i+2]-center.z
    radius=Math.max(radius,x*x+y*y+z*z)
 }
 sphere.radius=Math.sqrt(radius)
}
