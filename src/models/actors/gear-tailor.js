import * as T from 'three'
import {loft} from './rig-surfaces.js'
import {v,pi,piece} from './actors-model.js'

// Sweep a solid flat band. A round wire cross-section cuts through the
// jacket on the inside of a bend, so carry width separately from thickness.
// Axes point across the webbing. Tangent x width points to its good face.
export function web(add,tint,path,width,thick,axis=[1,0,0],thread=null,segments=path.length*2){
 const samples=path.map(a=>v(...a))
 const conform=typeof axis==='function'
 const closed=conform&&samples[0].equals(samples.at(-1))
 if(closed)samples.pop()
 const curve=new T.CatmullRomCurve3(samples,closed)
 const profile=[[-.5,.55,.47],[-.48,.91,.92],[-.4,.93,.83],[-.37,1,1.1],[.37,1,1.1],[.4,.93,.83],[.48,.91,.92],[.5,.55,.47],[.5,-1,.36],[-.5,-1,.36]]
 const points=[],ao=[],ix=[],n=profile.length
 const part=(u,x,d)=>{
   if(closed&&u===1)u=0
   const along=curve.getTangentAt(u),pt=curve.getPointAt(u)
   const dir=conform?axis(pt,along):v(...axis)
   const outside=along.clone().cross(dir).normalize()
   const across=outside.clone().cross(along)
   return pt.addScaledVector(across,x*width).addScaledVector(outside,d*thick*.5)
 }
 for(let i=0;i<=segments;i++)for(let j=0;j<n;j++){
   const [x,d,c]=profile[j],k=i*n+j,next=i*n+(j+1)%n
   points.push(...part(i/segments,x,d).toArray())
   ao.push(c)
   if(i)ix.push(k-n,k,next,next,next-n,k-n)
 }
 if(!closed)for(let j=1;j<n-1;j++){
   const k=n*segments
   ix.push(0,j,j+1,k,k+j+1,k+j)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 g.setIndex(ix);g.computeVertexNormals()
 add(g,tint)
 if(!thread)return
 // The two dashed stitch lines are baked into the parent bone as well.
 const count=Math.ceil(curve.getLength()/.0075),stitches=[]
 for(let i=0;i<count;i++)for(const s of [-.337,.337]){
   const x=.00079/width,d=1+.0019/thick,u=(i+.12)/count,w=(i+.79)/count
   const a=part(u,s-x,d),b=part(w,s-x,d),c=part(w,s+x,d),e=part(u,s+x,d)
   for(const p of [a,b,c,a,c,e])stitches.push(...p.toArray())
 }
 const t=new T.BufferGeometry()
 t.setAttribute('position',new T.Float32BufferAttribute(stitches,3))
 add(t,thread)
}

// Folds gather at the seams and flatten around the outside of the bend.
// Each dart specifies height, slope, amplitude, spread and centre angle.
// Sample extra rings only across sections containing darts.
export function drape(rows,n,phase,darts,round=.96){
 const detailed=[]
 rows.forEach((row,j)=>{
   const a=rows[j-1],b=row
   if(a&&darts.some(([y,s])=>y+Math.abs(s)+.025>b[0]&&y-Math.abs(s)-.025<a[0])){
     const parts=Math.ceil((a[0]-b[0])/.0085)
     const fmt=([y,x,d=x,z=0,c=1,r=0,w=0])=>[y,x,d,z,c,r,w]
     const left=fmt(a),right=fmt(b)
     for(let i=1;i<parts;i++)detailed.push(left.map((l,k)=>T.MathUtils.lerp(l,right[k],i/parts)))
   }
   detailed.push(row)
 })
 const g=loft(detailed,n,round,phase),{position:p,occlusion:ao}=g.attributes
 const relief=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
   const a=(i%n)*pi*2/n,y=p.getY(i)
   let d=0,shade=1
   for(const [h,tilt,r,w,angle] of darts){
      const t=a-angle
      const k=(y-h-tilt*Math.sin(t)-.003*Math.sin(3*t+phase))/w
      const weight=Math.max(0,.32+.68*Math.cos(t))
      const valley=Math.exp(-k*k)*weight,rise=Math.exp(-.64*(k-1.56)**2)*weight
      d+=r*(.72*rise-valley);shade*=1-.415*valley+.116*rise
   }
   relief[i]=d
   ao.setX(i,ao.getX(i)*shade)
 }
 // Relax only the radial displacement. This removes single-ring spikes
 // without rounding off the garment outline or changing its joint caps.
 for(let i=n;i<p.count-n;i++){
   const a=(i%n)*pi*2/n,d=.6*relief[i]+.2*(relief[i-n]+relief[i+n])
   p.setXYZ(i,p.getX(i)+d*Math.sin(a),p.getY(i),p.getZ(i)+d*Math.cos(a))
 }
 g.computeVertexNormals()
 return g
}

// Follow an existing meridian so the folded seam cannot float away from a
// narrow sleeve or leg. The ends terminate under the cuffs or pocket flap.
export function welting(add,g,n,j,tint,lo,hi,w=.004){
 const {position:p,normal}=g.attributes,points=[],ao=[],ix=[]
 const a=j*2*pi/n
 for(let i=j;i<p.count;i+=n){
   if(p.getY(i)>hi||p.getY(i)<lo)continue
   const pt=v().fromBufferAttribute(p,i),dir=v().fromBufferAttribute(normal,i)
   const along=v(Math.cos(a),0,-Math.sin(a))
   for(const h of [-1,0,1]){
      const k=ao.length
      points.push(...pt.clone().addScaledVector(dir,h?.0003:.00154).addScaledVector(along,h*w*.5).toArray())
      ao.push(h?.78:1.28)
      if(k>=3&&h!==-1)ix.push(k-4,k-1,k,k,k-3,k-4)
   }
 }
 const band=new T.BufferGeometry()
 band.setAttribute('position',new T.Float32BufferAttribute(points,3))
 band.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 band.setIndex(ix);band.computeVertexNormals()
 add(band,tint)
}

// piece() expands triangles to assign colors. Re-index the static pilot
// bones once, preserving every hard edge, finish and distinct AO value.
// A collision only loses a cache hit. No positions are quantized.
export function garment(...args){
 const mesh=piece(...args),g=mesh.geometry
 if(g.index)return mesh
 const {position,normal,color,finish}=g.attributes,n=position.count
 const cache=new Int32Array(32768),indices=[],kept=[]
 const same=(a,i,j)=>a.getX(i)===a.getX(j)&&a.getY(i)===a.getY(j)&&a.getZ(i)===a.getZ(j)
 for(let i=0;i<n;i++){
   const h=Math.imul(position.getX(i)*1e6,73856093)^Math.imul(position.getY(i)*1e6,19349663)^Math.imul(position.getZ(i)*1e6,83492791)
   const slot=h&32767,k=cache[slot]-1,j=kept[k]
   if(k>=0&&same(position,i,j)&&same(normal,i,j)&&same(color,i,j)&&finish.getX(i)===finish.getX(j))indices.push(k)
   else{indices.push(kept.length);cache[slot]=kept.push(i)}
 }
 for(const [name,a] of Object.entries(g.attributes)){
   const m=a.itemSize,out=new a.array.constructor(kept.length*m)
   for(let i=0;i<kept.length;i++)for(let j=0;j<m;j++)out[i*m+j]=a.array[kept[i]*m+j]
   g.setAttribute(name,new T.BufferAttribute(out,m))
 }
 g.setIndex(indices)
 return mesh
}
