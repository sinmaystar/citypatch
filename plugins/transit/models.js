import * as T from 'three'
import {CityKit} from '../../src/models/structures/kit.js'
import {bumboat,ferry} from '../../src/models/vehicles/marine/craft.js'
import {shipPaint,riggedDepth} from '../../src/models/vehicles/marine/mesh.js'
import {wakes} from '../../src/models/vehicles/marine/wake.js'

function walkway(scene,piers){
  if(!piers.length)return
  const k=new CityKit()
  for(const {point,length,sea} of piers){
    const count=Math.ceil(length/.184)
    for(let i=0;i<count;i++){
      const near=length*i/count,far=length*(i+1)/count-.005
      k.face([0x90836e,0x9d8b72,0xa99981,0x897d69][i%4],
        point(near,-1.36),point(near,1.36),point(far,1.36),point(far,-1.36))
    }
    const runs=Math.ceil(length/1.44)
    for(const s of [-1,1]){
      const at=(t,y)=>point(t,1.32*s,y)
      for(let i=0;i<=runs;i++){
        const t=i/runs*length
        k.rod(0x74a397,at(t,-.04),at(t,1.09),.039,.036,8)
        if(i%2===1||i===runs){
          const [x,,z]=at(t,-.2)
          k.rod(0x353739,[x,sea-.8,z],at(t,-.176),.128,.138,9)
        }
      }
      for(const h of [.26,.51,.76,1.06])k.rod(h>1?0xb4ab90:0x639284,at(0,h),at(length,h),h>1?.051:.022)
      k.face(0x25594f,at(0,0),at(length,0),at(length,-.34),at(0,-.34))
      k.face(0xd9b64e,point(0,1.25*s,.012),at(0,.012),at(length,.012),point(length,1.25*s,.012))
    }
    for(const h of [.34,.7,.98])k.rod(0xa8b0a8,point(length,-1.32,h),point(length,1.32,h),.031)
    k.face(0x426757,point(length,-1.36),point(length,1.36),point(length,1.36,-.32),point(length,-1.36,-.32))
  }
  return k.put(scene,'Pier · timber and enamelled rail')
}

export function harbour(scene,piers,name){
  const decks=walkway(scene,piers)
  const wake=wakes(scene,undefined,piers[0]?.sea)
  const transform=new T.Object3D(),tint=new T.Color()
  const depth=riggedDepth()
  const batches=new Map(),detail=new WeakMap()
  function batch(v,near){
    const key=v.route.id+'/'+near
    if(!batches.has(key)){
      const geometry=v.kind==='ferry'?ferry(near,v.route.paint?Number.parseInt(v.route.paint.slice(1),16):undefined):bumboat(near)
      const paint=shipPaint({name,line:v.route.name})
      const mesh=new T.InstancedMesh(geometry,paint,v.route.count)
      mesh.name=v.route.name
      mesh.frustumCulled=false
      mesh.receiveShadow=true
      mesh.castShadow=near
      mesh.customDepthMaterial=depth
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.count=0
      scene.add(mesh)
      batches.set(key,mesh)
    }
    return batches.get(key)
  }
  function render(vessels,view){
    wake(vessels,view)
    for(const mesh of batches.values())mesh.count=0
    for(const v of vessels){
      const near=v.distance<(detail.get(v)?208:183),mesh=batch(v,near)
      detail.set(v,near)
      transform.position.set(v.x,v.y,v.z)
      transform.rotation.set(v.pitch,-v.yaw,v.roll,'YXZ')
      transform.updateMatrix()
      mesh.setColorAt(mesh.count,tint.setRGB(v.id/100,v.kind==='ferry'?v.door:view.time*5.66,0))
      mesh.setMatrixAt(mesh.count++,transform.matrix)
    }
    for(const mesh of batches.values()){
      mesh.visible=mesh.count>0
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
  render.dispose=()=>{
    wake.dispose()
    decks?.removeFromParent()
    decks?.geometry.dispose()
    for(const mesh of batches.values()){
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.dispose()
    }
    depth.dispose()
  }
  return render
}
