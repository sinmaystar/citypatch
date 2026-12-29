import {Box3,LOD,Vector3} from 'three'

const eye=new Vector3()

// A city block may be 250 m across. Measure from its nearest surface, so
// a doorway and an ornamental roof can both resolve on a long lens.
export function siteDetail(near,mid,raster,feature){
  const bounds=new Box3().setFromObject(near)
  const lod=new LOD()
  // Select a single shell for the district depth camera too. The child
  // meshes retain their own colour and shadow layers.
  lod.layers.enableAll()
  lod.add(near,mid)
  mid.visible=false
  let close=true
  lod.update=camera=>{
    if(camera.isPerspectiveCamera){
      const focal=.5*(raster?.value??900)*camera.projectionMatrix.elements[5]
      const range=bounds.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld))
      close=range<focal*feature*(close?1:.86)
    }
    near.visible=!!camera.isPerspectiveCamera&&close
    mid.visible=!near.visible
  }
  return lod
}
