// The renderer retains these poses through all views of one simulation tick.
// Only the submitting function belongs in an authored scenery layer.
export function frameCast(){
  const poses=[]
  return {
    poses,
    beginFrame(){poses.length=0},
    submit(pose){
      if(!pose||![pose.x,pose.y,pose.z].every(Number.isFinite))throw TypeError('Expected a positioned guest')
      poses.push(pose)
    }
  }
}
