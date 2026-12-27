// The eyebrow and eyelid meshes are separated from skin by fractions of
// a millimetre. Test local instance precision at the port, airport and CBD,
// including the exact moments a tracking lens crosses the 96 m grid.
import * as T from 'three'
import assert from 'node:assert/strict'
import {crowdRenderer} from '../cities/singapore/people/people-pose.js'
import {ferryGuest} from '../cities/singapore/people/people.js'
const camera=new T.PerspectiveCamera(40,1.76,.04,160),stage=new T.Scene()
const draw=crowdRenderer(stage,4)
const mat=new T.Matrix4(),world=new T.Matrix4(),temp=new T.Vector3(),reference=new T.Vector3(),prior=new T.Vector3()
let peak=0,jump=0,raw=0,n=0
const w=ferryGuest(1,70745,'commuter')
w.pitch=-.036;w.bank=.097;w.yaw=1.027
for(const [x,z] of [[-29432,2630],[-2974,-1729],[18987,-8257],[12282,203]]){
 const X=Math.round(x/96)*96+48,Z=Math.round(z/96)*96+48
 w.x=X+.546918;w.y=4.187;w.z=Z-.813291
 reference.set(w.x,w.y,w.z)
 for(let i=-22;i<=22;i++){
   const u=i*.001
   camera.position.set(X+u,5.719,Z-.7*u)
   camera.lookAt(w.x,5.418,w.z);camera.updateMatrixWorld()
   draw([],1,camera,[],[w])
   const mesh=stage.children.find(o=>o.visible&&o.name.startsWith('Foot traffic • portrait'))
   assert.ok(mesh?.isInstancedMesh&&mesh.count===1)
   assert.ok(mesh.layers.isEnabled(0)&&mesh.layers.isEnabled(5))
   mesh.getMatrixAt(0,mat)
   world.multiplyMatrices(mesh.matrixWorld,mat)
   temp.setFromMatrixPosition(world)
   peak=Math.max(peak,temp.distanceTo(reference))
   if(i>-22)jump=Math.max(jump,temp.distanceTo(prior))
   prior.copy(temp)
   raw=Math.max(raw,Math.abs(Math.fround(w.x)-w.x),Math.abs(Math.fround(w.z)-w.z))
   n++
 }
}
console.log({instances:n,maxPositionMicrometres:peak*1e6,maxRebaseMicrometres:jump*1e6,globalRoundMicrometres:raw*1e6})
assert.ok(peak<.000003&&jump<.000005)
const guest=ferryGuest(2,9888)
Object.assign(guest,{x:0,y:0,z:-40,visible:true})
camera.position.set(0,1.61,0)
for(const [fov,range] of [[61,'silhouettes'],[7.58,'portrait'],[65,'silhouettes']]){
  camera.fov=fov;camera.lookAt(0,1.17,-40);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  draw([],1,camera,[],[guest])
  const cast=stage.children.filter(o=>o.visible&&o.name.startsWith('Foot traffic •'))
  assert.equal(cast.length,1)
  assert.ok(cast[0].name.includes(range),cast[0].name)
}
draw([],1,camera)
assert.ok(stage.children.every(o=>!o.visible))
