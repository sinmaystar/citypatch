// The survey imports width in metres. Keep the lane paint and wheel tracks
// together even where the source omits an explicit lane count.
export function laneCount(f){
  if(f.arc)return 5
  const n=Math.round(f.h/3.6)
  return f.flags&4?Math.max(1,n):Math.max(2,2*Math.floor(n/2))
}

export function signalPhase(x,z,yaw,time){
  const eastWest=Math.abs(Math.sin(yaw))>Math.SQRT1_2
  // A travelling wave along the avenues. A 1 s all-red interval separates
  // perpendicular phases on the two sides of a wide crossing.
  const shift=6*Math.sin(x/620)+5*Math.sin(z/550)
  const phase=(time+shift+(eastWest?18:0)+36)%36
  return phase<14?'green':phase<17?'amber':'red'
}
