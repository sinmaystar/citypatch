import assert from 'node:assert/strict'
import * as T from 'three'
import {terrain} from '../../cities/xian/terrain/ground.js'
import {mountains} from '../../cities/xian/terrain/outlook.js'
import {outline,massing} from '../../cities/xian/terrain/massing.js'

const slope=(x,z)=>.016*x-.037*z+394
const data={
  region:{meta:{west:0,north:0,size:64,overview:{step:32}},blocks:{overview:new Uint8Array(16)}},
  land:slope,grade:slope,shore:{signed:()=>31},cover:()=>1,zone:()=>5
}
const up=new T.Vector3(-.016,1,.037).normalize()
const uniforms={}
for(const step of [4,8,16,32,64]){
  const root=new T.Group()
  terrain(root,data,-512,0,step,uniforms)
  const grid=root.children[0].geometry
  const {normal,position,landUse}=grid.attributes
  const n=512/step+1
  assert.equal(position.count,n*n+4*(n-1))
  assert.equal(position.count,landUse.count)
  for(let k=0;k<4*(n-1);k++){
    const i=grid.index.array[6*((n-1)**2+k)]
    const a=new T.Vector3().fromBufferAttribute(normal,i)
    assert(a.distanceTo(up)<.00001,'Vertical edge affected the top border')
  }
  grid.dispose()
}
for(const compact of [true,false]){
  const grid=mountains(compact)
  const {position:p,edge:e}=grid.attributes
  let area=0,midpoints=0
  for(let i=0;i<p.count;i++){
    if(e.getX(i)||e.getY(i)){
      const step=p.getY(i)
      assert.equal(Math.abs(e.getX(i)+e.getY(i)),step)
      assert.equal((Math.abs(p.getX(i))+Math.abs(p.getZ(i)))/step%2,1)
      midpoints++
    }
  }
  for(let i=0;i<grid.index.count;i+=3){
    const a=grid.index.getX(i),b=grid.index.getX(i+1),c=grid.index.getX(i+2)
    const d=(p.getX(c)-p.getX(a))*(p.getZ(b)-p.getZ(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
    assert(d>0)
    area+=d*.5
  }
  assert(midpoints>0)
  assert.equal(area,4*(86016**2-1024**2),'Overlapping or absent ridges')
  grid.dispose()
}

const home={x:54,z:62,h:28,pts:[32,32,96,32,96,64,64,64,64,96,32,96]}
const [x,z,ux,uz,k]=outline(home)
assert.equal(x,64)
assert.equal(z,64)
assert(Math.abs((ux*ux+uz*uz)*k-3072)<1e-5,'Distant block filled in the courtyard')
data.blocks=new Map([[0,{id:0,x:0,z:0,buildings:[home]}]])
data.base=()=>390
const {node,cover}=massing(data,uniforms,true)
const camera=new T.PerspectiveCamera(59,16/9,.094,22000)
camera.position.set(64,437,370)
camera.lookAt(64,402,64)
camera.updateMatrixWorld()
for(const covered of [false,true,false]){
  cover(0,covered)
  node.update(camera)
  const mesh=node.children[0]
  assert.equal(mesh.visible,!covered)
  assert.equal(mesh.geometry.instanceCount,covered?0:1)
}
