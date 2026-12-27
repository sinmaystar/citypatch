// These rigs instantiate their own materials over module-cached fish skins
// and net meshes. Only instance-owned GPU resources leave with the scene.
export function releaseObjects(scene){
  const geometries=new Set(),materials=new Set()
  scene.traverse(object=>{
    object.userData.release?.()
    if(object.geometry&&!object.userData.sharedGeometry&&object.parent?.userData.fishId==null)
      geometries.add(object.geometry)
    if(object.material)for(const m of [object.material].flat())materials.add(m)
  })
  for(const geometry of geometries)geometry.dispose()
  for(const material of materials)material.dispose()
  scene.clear()
}
