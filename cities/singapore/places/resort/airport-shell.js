import * as T from 'three'
import earcut from 'three/src/extras/lib/earcut.js'
import {site,volumes} from '../../art/sg-resort/jewel.js'
import {volumes as airside} from '../../art/sg-resort/airside.js'

// One temporary draw from the collision survey. Keep the actual doorway
// gaps and floor openings while either of the two visual packets is missing.
export function airportShell(){
 const vertices=[],indices=[]
 function slab(bottom,top,ring,holes=[]){
   const start=vertices.length/3,points=[],cuts=[]
   function contour(loop){
     const first=vertices.length/3
     for(const [x,z] of loop){
       points.push(x,z)
       vertices.push(x,top,z,x,bottom,z)
     }
     for(let i=0;i<loop.length;i++){
       const a=first+2*i,b=first+2*((i+1)%loop.length)
       indices.push(a,b,b+1,a,b+1,a+1)
     }
   }
   contour(ring)
   for(const hole of holes){
     cuts.push(points.length/2)
     contour(hole)
   }
   for(const i of earcut(points,cuts))indices.push(start+i*2)
 }
 for(const walls of [volumes,airside])for(const [low,high,ring] of walls)slab(low,high,ring)
 for(const {y,d,bounds,holes} of site.slabs)slab(y-d,y,bounds,holes)
 for(const [y,d,ring] of site.forecourt.planes)slab(y-d,y,ring)
 // Span each flight with a simple slope between its actual landings.
 function ramp(x,z,u,v,w,low,high){
   const k=w/(2*Math.hypot(u-x,v-z)),dx=(v-z)*k,dz=(x-u)*k
   const i=vertices.length/3
   vertices.push(x-dx,low,z-dz,x+dx,low,z+dz,u-dx,high,v-dz,u+dx,high,v+dz)
   indices.push(i,i+1,i+2,i+1,i+2,i+3)
 }
 for(const [a,b,z,low,high,,w] of site.staircases)ramp(a,z,b,z,w,low,high)
 for(const [x,z,u,v,,w,low,high] of site.forecourt.steps)ramp(x,z,u,v,w,low,high)
 for(const row of site.forecourt.ramps)ramp(...row)
 const lifts=site.escalators
 for(const {x,level,dir} of lifts.banks){
   const a=dir>0?lifts.lowerEnd:lifts.upperEnd,b=dir>0?lifts.upperEnd:lifts.lowerEnd
   ramp(x,a,x,b,lifts.breadth*2,site.slabs[level].y,site.slabs[level+1].y)
 }
 // The roof is walkable. Leave the waterfall opening at its centre.
 const segments=64
 for(const [row,[rx,rz,offset,y]] of site.rows.entries()){
   const start=vertices.length/3
   for(let i=0;i<segments;i++){
     const angle=i*2*Math.PI/segments
     vertices.push(rx*Math.cos(angle),y,offset+rz*Math.sin(angle))
     if(!row)continue
     const a=start+i,b=start+(i+1)%segments
     indices.push(a,b,a-segments,b,b-segments,a-segments)
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 const material=new T.MeshStandardMaterial({color:0xa2b6ba,flatShading:true,side:T.DoubleSide})
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Changi Airport / temporary structure'
 return mesh
}
