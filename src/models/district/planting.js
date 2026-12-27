import * as T from 'three'
import {plant,leafMaterials} from '../plants/model.js'
import {plantings} from '../../engine/district.js'

const species={
  palm:3,fan:20,'rain-tree':0,willow:28,ketapang:16,sedge:24,lily:23,heliconia:29,
  fern:4,evergreen:2,casuarina:19,pandan:17,shrub:9,traveller:30
}
export function planting(scene,uniforms,plan,low){
  const foliage=leafMaterials(uniforms)
  const rows=new Map()
  for(const item of plantings(plan.plants)){
    const kind=species[item.kind]
    if(!rows.has(kind))rows.set(kind,[])
    rows.get(kind).push(item)
  }
  const transform=new T.Object3D()
  for(const [type,items] of rows){
    const detailed=!low&&![19,2,28].includes(type)
    const geometry=plant(type,detailed)
    geometry.setAttribute('vergePlane',new T.InstancedBufferAttribute(new Float32Array(items.length*3),3))
    const trees=new T.InstancedMesh(geometry,foliage.material,items.length)
    trees.castShadow=trees.receiveShadow=true
    trees.customDepthMaterial=foliage.depth
    for(const [i,item] of items.entries()){
      transform.position.set(item.x,plan.land(item.x,item.z)+.019,item.z)
      transform.rotation.y=-item.yaw
      transform.scale.setScalar(item.scale)
      transform.updateMatrix()
      trees.setMatrixAt(i,transform.matrix)
    }
    trees.computeBoundingSphere()
    trees.boundingSphere.radius+=3
    scene.add(trees)
  }
  return foliage
}
