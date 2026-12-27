// Fixed simulation and presentation cadence. No duplicate scene, shadow
// pass and water reflection on fast displays. Pauses never accumulate debt.
export function fixedLoop({active,tick,render,step=1/60,catchUp=.1}){
  let last=0,accumulator=0,handle
  function reset(now=performance.now()){
    last=now
    accumulator=0
  }
  function advance(ms){
    if(active()){
      accumulator+=Math.min(catchUp,Math.max(0,(ms-last)/1000))
      if(accumulator>=step-.0015){
        while(accumulator>=step-.0015&&active()){tick(step);accumulator-=step}
        if(active())render()
      }
    }
    last=ms
  }
  function frame(ms){
    advance(ms)
    handle=requestAnimationFrame(frame)
  }
  // Travel changes the camera while the atlas still covers the scene.
  // Present that pose with its labels, then start measuring time again.
  function resume(){
    if(active())render()
    reset()
  }
  return {reset,advance,render,resume,
    start(){if(handle===undefined){reset();handle=requestAnimationFrame(frame)}},
    stop(){cancelAnimationFrame(handle);handle=undefined}
  }
}
