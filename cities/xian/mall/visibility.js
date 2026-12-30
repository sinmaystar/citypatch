import {Box3,Frustum,Matrix4,Vector3} from 'three'
import {west,court,east,ground} from './layout.js'

const {max,min,hypot}=Math

// Masonry skips the second triangle of each fan cap. A vertex boundary
// therefore has no fixed ratio to its index offset.
function boundary(g,vertex,from=0){
 return vertex===g.attributes.position.count?g.index.count:g.index.array.indexOf(vertex,from)
}

// Put the stacked escalators and basement plants at opposite ends of
// the same mesh. Neither needs its own draw call or texture bindings.
export function limitGallery(mesh,afterFlights,firstPlant){
 const g=mesh.geometry,positions=g.attributes.position
 const point=new Vector3()
 function bounds(first,last){
  const b=new Box3()
  for(let i=first;i<last;i++)b.expandByPoint(point.fromBufferAttribute(positions,i))
  return b
 }
 const start=boundary(g,afterFlights),end=boundary(g,firstPlant,start)
 const box=bounds(firstPlant,positions.count)
 // The drive slides treads by up to half a step either way.
 const runs=bounds(0,afterFlights).expandByScalar(.5)
 // From above ground, even the highest leaves are behind the slab
 // unless a ray can cross one of the two ground-floor openings.
 function throughSlab(eye){
  if(eye.y<=ground||box.max.y>=ground)return true
  const t=(eye.y-ground)/(eye.y-box.max.y)
  return eye.x+(box.max.x-eye.x)*t>=west[0]&&eye.x+(box.min.x-eye.x)*t<=court[2]&&
   eye.z+(box.max.z-eye.z)*t>=court[1]&&eye.z+(box.min.z-eye.z)*t<=court[3]
 }
 const view=new Frustum(),projection=new Matrix4()
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  view.setFromProjectionMatrix(projection)
  const from=view.intersectsBox(runs)?0:start
  const visible=view.intersectsBox(box)&&
   (!camera.isPerspectiveCamera||throughSlab(point.setFromMatrixPosition(camera.matrixWorld)))
  g.setDrawRange(from,(visible?g.index.count:end)-from)
 }
}

// Floors form a continuous occluder except for the courts and stair.
// For each opening in view, bound the angle by the near lip and the
// distance inside the opening by its diagonal. The ray must re-enter a
// shop floor within that range. Look straight down a well to see them all.
export function limitFloors(mesh,levels,vertices){
 const starts=[]
 for(const v of vertices)starts.push(boundary(mesh.geometry,v,starts.at(-1)))
 const view=new Frustum(),projection=new Matrix4(),eye=new Vector3()
 const box=new Box3()
 const last=levels.length-1
 function extent(f,dy){
  if(!f)return 0
  let reach=0
  const list=f.i===last?[west,court,east,...f.holes]:f.holes
  for(const [l,t,r,b] of list){
   box.min.set(l,f.y-.52,t)
   box.max.set(r,f.y,b)
   const d=hypot(max(l-eye.x,eye.x-r,0),max(t-eye.z,eye.z-b,0))
   if(d<.25)return Infinity
   if(view.intersectsBox(box))reach=max(reach,dy*hypot(r-l,b-t)/d)
  }
  return reach
 }
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  let lo=0,hi=last
  if(camera.isPerspectiveCamera){
   view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   eye.setFromMatrixPosition(camera.matrixWorld)
   const y=eye.y
   const k=max(0,levels.findLastIndex(f=>f.y<=y))
   const f=levels[k],above=levels[k+1]
   const bottom=f.y-extent(f,y-f.y+.52)
   const top=above?above.y+extent(above,above.y-y):Infinity
   lo=hi=k
   while(lo>0&&levels[lo].y>bottom)lo--
   while(hi<last&&levels[hi+1].y<top)hi++
   // Outside observers can look through the lobby glass, bridge doors
   // and roof glazing. Keep the entrance floors even at an oblique angle.
   if(eye.x< -6||eye.x>125||eye.z<3956||eye.z>4012){
    lo=min(2,lo)
    hi=max(3,hi)
   }
  }
  mesh.geometry.setDrawRange(starts[lo],starts[hi+1]-starts[lo])
 }
}
