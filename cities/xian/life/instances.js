// An outdoor batch has room for the whole neighbourhood. Upload only the
// occupied prefix, especially when one person needs a particular outfit.
function upload(buffer,count){
  buffer.clearUpdateRanges()
  buffer.addUpdateRange(0,count*buffer.itemSize)
  buffer.needsUpdate=true
}

export function submit(mesh,attribute){
  const {count,instanceMatrix,instanceColor}=mesh
  mesh.visible=count>0
  if(!count)return
  upload(instanceMatrix,count)
  if(instanceColor)upload(instanceColor,count)
  if(attribute)upload(attribute,count)
}
