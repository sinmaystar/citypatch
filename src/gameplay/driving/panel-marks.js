import * as T from 'three'
import {V} from '../../engine/math.js'

const up=V(0,0,1),size=V(1,1,1)
const capacity=144

// Seat marks on the panel triangles once at impact. Keep local transforms
// so driving, borrowing a parked car and switching LOD keep the same scars.
export function panelMarks(stage,skin){
  const transform=new T.Matrix4(),matrix=new T.Matrix4(),rotation=new T.Euler(0,0,0,'YXZ')
  let batch,probe
  function frame(v){
    const model=v.model?.isObject3D?v.model:null
    rotation.set(model?.rotation.x??v.pitch??0,-v.yaw,model?.rotation.z??v.roll??0,'YXZ')
    return transform.makeRotationFromEuler(rotation).setPosition(model?.position??v.p)
  }
  function add(v,{position,direction,normal,kind}){
    if(!stage.add)return
    const inverse=frame(v).invert()
    const point=position.clone().applyMatrix4(inverse)
    const axis=normal.clone().transformDirection(inverse)
    const body=skin?.(v.spec??v.model)
    if(body){
      probe??=new T.Mesh(body,new T.MeshBasicMaterial({side:T.DoubleSide}))
      probe.geometry=body
      const ray=direction.clone().transformDirection(inverse)
      const [surface]=new T.Raycaster(point.clone().addScaledVector(ray,-.32),ray,0,1.1).intersectObject(probe,false)
      if(!surface)return
      point.copy(surface.point)
      axis.copy(surface.face.normal)
      if(axis.dot(ray)>0)axis.negate()
    }
    const scale=kind==='cannon'?2.2:kind==='rifle'?1.45:1
    const mark=new T.Matrix4().compose(point.addScaledVector(axis,.008),
      new T.Quaternion().setFromUnitVectors(up,axis),size.clone().multiplyScalar(scale))
    if(v.damage.marks.length>=12)v.damage.marks.shift()
    v.damage.marks.push(mark)
  }
  function draw(v){
    if(!batch){
      const geometry=new T.CircleGeometry(.043,9)
      const colors=[]
      for(let i=0;i<11;i++)colors.push(...(i?[.34,.31,.26]:[0,0,0]))
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,
        polygonOffsetFactor:-2,polygonOffsetUnits:-1})
      batch=stage.add(new T.InstancedMesh(geometry,material,capacity))
      batch.name='Panel strikes';batch.frustumCulled=false;batch.count=0
    }
    frame(v)
    for(const mark of v.damage.marks){
      if(batch.count>=capacity)break
      batch.setMatrixAt(batch.count++,matrix.multiplyMatrices(transform,mark))
    }
  }
  return {add,draw,
    begin(){if(batch)batch.count=0},
    end(){if(batch?.count)batch.instanceMatrix.needsUpdate=true},
    dispose(){
      probe?.material.dispose()
      if(!batch)return
      stage.remove(batch);batch.geometry.dispose();batch.material.dispose();batch.dispose()
    }
  }
}
