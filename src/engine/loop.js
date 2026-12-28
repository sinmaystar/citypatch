// Controls are sampled at paint time. Apply new presses once, on the last
// simulation step of that paint. Otherwise a slow GPU can turn a single tap
// into 200 ms of held input before the player even sees the first response.
export function playerTicks(input,update){
  const prior={keys:new Set(),taps:new Set(),mx:0,mz:0,dx:0,dy:0}
  return (dt,latest=true)=>{
    if(!latest&&(input.taps.size||input.dx||input.dy)){
      prior.keys.clear()
      for(const key of input.keys)if(!input.taps.has(key))prior.keys.add(key)
      prior.mx=input.mx
      prior.mz=input.mz
      update(dt,prior)
      return
    }
    update(dt,input)
    input.taps.clear()
    input.dx=input.dy=0
  }
}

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
        while(accumulator>=step-.0015&&active()){
          accumulator-=step
          tick(step,accumulator<step-.0015)
        }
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
