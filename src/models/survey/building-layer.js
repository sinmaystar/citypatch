import {Group} from 'three'

// A hit need only rebatch the buildings, even when paving, signals and
// vegetation have been streamed into the same tile.
export function buildingLayer(root,data,tile,level,skyline,draw){
  if(!tile.buildings.length)return
  let layer=root.userData.buildings
  if(!layer){
    layer=root.userData.buildings=new Group()
    layer.matrixAutoUpdate=false
    root.add(layer)
  }else{
    layer.traverse(o=>{
      if(o.isInstancedMesh)o.dispose()
      if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()
    })
    layer.clear()
  }
  const {structures}=data.destruction??{}
  const features=structures?tile.buildings.filter(f=>!structures.hides(f)):tile.buildings
  if(features.length)draw(layer,data,features,level,skyline)
}
