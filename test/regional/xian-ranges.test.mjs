import assert from 'node:assert/strict'
import * as T from 'three'
import {limitBatch} from '../../cities/xian/render/ranges.js'

function frontage(interleaved){
  // Alternate between opposite blocks, with a partial last run.
  const p=[],ix=[]
  for(let j=0;j<83;j++){
    const side=j%2?1:-1
    for(let i=0;i<(j===82?13:96);i++){
      const x=side*(10+(i%6)*.87),z=(Math.floor(j/2)-20)*5,h=i*.16
      const a=p.length/3
      p.push(x,h,z,x,h+1.7,z+.19,x+.56,h,z+1.35,x+.56,h+1.7,z+1.35)
      ix.push(a,a+1,a+2,a+2,a+1,a+3)
    }
  }
  const g=new T.BufferGeometry()
  if(interleaved){
    const packed=new Float32Array(p.length/3*5)
    for(let i=0;i<p.length;i+=3)packed.set(p.slice(i,i+3),i/3*5+1)
    g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(packed,5),3,1))
  }else g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(ix)
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial())
  mesh.position.set(120,404,42)
  mesh.rotation.set(.057,.38,0)
  mesh.updateMatrixWorld()
  return mesh
}

for(const packed of [true,false]){
  const mesh=limitBatch(frontage(packed)),g=mesh.geometry
  const original=g.index.array.slice(),triangles=original.length/3
  const eye=new T.PerspectiveCamera(50,4/3,.12,580)
  const sun=new T.OrthographicCamera(-33,33,48,-48,.2,450)
  const volume=new T.Frustum(),clip=new T.Matrix4()
  const lower=new Int32Array(g.attributes.position.count).fill(-1)
  for(let j=0;j<triangles;j++)lower[original[j*3]]=j
  const points=Array.from({length:lower.length},(_,i)=>
    new T.Vector3().fromBufferAttribute(g.attributes.position,i).applyMatrix4(mesh.matrixWorld))
  let lowest=triangles
  for(let i=0;i<57;i++){
    eye.position.set(119+i*.37,414,25+Math.cos(i*.37)*32)
    eye.rotation.set(-.12,i*.11,.04)
    if(i===55)eye.position.set(0,2200,0)
    if(i===56){
      eye.position.set(120,475,318)
      eye.lookAt(120,409,43)
    }
    eye.updateMatrixWorld()
    volume.setFromProjectionMatrix(clip.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
    mesh.onBeforeRender(null,null,eye)
    const order=g.index.array,n=g.drawRange.count/3
    lowest=Math.min(lowest,n)
    const used=new Uint8Array(triangles)
    for(let j=0;j<triangles;j++){
      const k=lower[order[j*3]]
      assert(k>=0&&used[k]===0,'missing or repeated triangle')
      for(let c=0;c<3;c++)assert.equal(order[3*j+c],original[3*k+c])
      if(j>0&&j<n)assert(k>lower[order[(j-1)*3]],'unstable face order')
      used[k]=j<n?1:2
    }
    for(let k=0;k<points.length;k++){
      if(!volume.containsPoint(points[k]))continue
      const t=2*Math.floor(k/4)
      if(k%4!==3)assert.equal(used[t],1)
      if(k%4!==0)assert.equal(used[t+1],1)
    }
    const version=g.index.version
    mesh.onAfterRender(null,null,eye)
    assert.equal(g.drawRange.count,Infinity)
    mesh.onBeforeRender(null,null,sun)
    assert.equal(g.drawRange.count,Infinity,'a street view cropped the district shadow')
    mesh.onAfterRender(null,null,sun)
    mesh.onBeforeRender(null,null,eye)
    assert.equal(g.index.version,version,'stationary view should reuse its index')
    mesh.onAfterRender(null,null,eye)
  }
  assert.equal(lowest,0)
  assert.deepEqual(g.index.array,original)
}
console.log('Xi’an opaque batches keep visible triangles, winding, order and off-camera shadow casters')
