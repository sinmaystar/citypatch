import {Box3,Frustum,LOD,Matrix4,Vector3,DynamicDrawUsage} from 'three'

const frustum=new Frustum(),clip=new Matrix4(),point=new Vector3()

// Each 512 m ground mesh can surround the camera. Keep the survey's
// triangles and border skirts, but submit only visible 16 × 16 patches.
export function gridView(root,geometry,n){
  const index=geometry.index.setUsage(DynamicDrawUsage)
  const {position}=geometry.attributes
  const cells=index.array.slice(),stride=(n-1)*6,block=16
  const patches=[]
  for(let j=0;j<n-1;j+=block)for(let i=0;i<n-1;i+=block){
    const box=new Box3()
    for(let z=j;z<=j+block;z++)for(let x=i;x<=i+block;x++){
      box.expandByPoint(point.fromBufferAttribute(position,z*n+x))
    }
    box.expandByScalar(.25)
    patches.push({box,start:j*stride+i*6,visible:true})
  }

  const view=new LOD()
  view.update=camera=>{
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let changed=false
    for(const patch of patches){
      const visible=frustum.intersectsBox(patch.box)
      if(patch.visible!==visible){
        patch.visible=visible
        changed=true
      }
    }
    if(!changed)return
    const output=index.array
    let count=0
    for(const {visible,start} of patches){
      if(!visible)continue
      for(let j=0,k=start;j<block;j++,k+=stride){
        output.set(cells.subarray(k,k+block*6),count)
        count+=block*6
      }
    }
    if(count){
      const border=(n-1)*stride
      output.set(cells.subarray(border),count)
      count+=cells.length-border
      index.clearUpdateRanges()
      index.addUpdateRange(0,count)
      index.needsUpdate=true
    }
    geometry.setDrawRange(0,count)
  }
  root.add(view)
  return view
}
