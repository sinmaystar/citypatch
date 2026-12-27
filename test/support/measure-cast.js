import {frameCast} from '../../src/models/people/cast.js'

// Native simulations have no scene renderer. Validate each submitted pose
// with the same collector without keeping thousands of frames alive.
export function measureCast(scene){
  const cast=frameCast()
  let count=0
  scene.submitGuest=pose=>{
    cast.beginFrame()
    cast.submit(pose)
    count+=cast.poses.length
  }
  return ()=>count
}
