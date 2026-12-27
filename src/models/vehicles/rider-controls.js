export const roadInstrumentLight=Object.freeze({
  strength:1,range:[.65,1.141],direction:[.81,-.285,-.516],
  fill:[.006,.009,.012],reflection:[.028,.06,.111]
})

// Seat-local driver posture for a seated rider facing a sprung helm.
export function steeringPosture(controls,rollScale){
  return ({body,head})=>{
    const {force,brake,wave,bend,turn}=controls
    body.rotation.set(.043+force*.106-brake*.041-.32*wave,-turn*.103,-bend*rollScale)
    head.rotation.set(-body.rotation.x*.78-.46*wave,-turn*.222,-body.rotation.z*.638)
  }
}
