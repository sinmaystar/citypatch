import * as T from 'three'
import {finish} from '../../src/models/vehicles/fleet/finish.js'
import {wear} from '../../src/gameplay/driving/damage.js'

export function parkedModels(stage,{lighting,signs,registration,geometry:{roadCar}}){
  const batches=new Map()
  const material=finish(lighting,signs)
  const rotation=new T.Euler(0,0,0,'YXZ'),matrix=new T.Matrix4()
  const view=new WeakMap()
  function batch(spec,lod){
    const key=spec.id+':'+lod
    if(batches.has(key))return batches.get(key)
    const source=roadCar(spec,lod)
    const geometry=new T.BufferGeometry()
    geometry.setIndex(source.index)
    for(const [name,attr] of Object.entries(source.attributes))geometry.setAttribute(name,attr)
    const maximum=108
    for(const [name,components] of [['paint',4],['drive',4],['fleet',2],['springLoad',4]]){
      geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(maximum*components),components))
    }
    const mesh=new T.InstancedMesh(geometry,material,maximum)
    mesh.name=spec.title+' / parked'
    mesh.count=0
    mesh.frustumCulled=false
    mesh.receiveShadow=mesh.castShadow=lod>0
    batches.set(key,stage.add(mesh))
    return mesh
  }

  function update(cars,player,quality){
    for(const mesh of batches.values())mesh.count=0
    const dx=Math.sin(player.yaw),dz=-Math.cos(player.yaw)
    for(const car of cars){
      const x=car.p.x-player.x,z=car.p.z-player.z
      const d=x*x+z*z,behind=x*dx+z*dz
      if(d>78**2&&behind< -29)continue
      const prior=view.get(car)
      const fine=(quality?15.1:9.4)+(prior===2?1.41:0)
      const middle=(quality?47:29)+(prior?3.17:0)
      const lod=d>middle**2?0:d<fine**2&&(behind>=-7.4||d<11**2)?2:1
      view.set(car,lod)
      const mesh=batch(car.spec,lod),i=mesh.count++
      const {paint,drive,fleet}=mesh.geometry.attributes
      paint.setXYZW(i,car.paint.r,car.paint.g,car.paint.b,wear(car))
      drive.setXYZW(i,0,0,-1,0)
      fleet.setXY(i,registration?registration(car.spec,car.seed):car.seed%11,0)
      matrix.makeRotationFromEuler(rotation.set(car.pitch,-car.yaw,car.roll,'YXZ'))
      matrix.setPosition(car.p)
      mesh.setMatrixAt(i,matrix)
    }
    for(const mesh of batches.values()){
      mesh.instanceMatrix.needsUpdate=true
      for(const name of ['paint','drive','fleet'])mesh.geometry.attributes[name].needsUpdate=true
    }
  }
  return {
    update,
    dispose(){
      for(const mesh of batches.values()){
        stage.remove(mesh)
        mesh.geometry.dispose()
        mesh.dispose()
      }
      batches.clear()
      material.dispose()
    }
  }
}
