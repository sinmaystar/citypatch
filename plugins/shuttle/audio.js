// Rubber tyres on concrete and the inverter whine heard through the glazing.
// A parked cabin keeps its soft ventilation, with a brighter open door.
export function motionSound(sound){
  let loops
  return (playing,ride)=>{
    const live=ride&&ride.phase!=='platform'
    const audible=playing&&live&&sound.active&&sound.ready
    if(audible&&!loops){
      loops={
        drive:sound.loop('triangle',68,1460),
        wheel:sound.loop('noise',0,422),
        vent:sound.loop('noise',0,1884)
      }
    }
    const open=ride?.pose?.aperture||0
    if(loops){
      const t=sound.time,v=ride?.pose?.speed||0
      const load=Math.min(1,v/12)
      const {drive,wheel,vent}=loops
      const volume=(node,level)=>node.gain.setTargetAtTime(audible?level:0,t,audible?.157:.039)
      drive.src.frequency.setTargetAtTime(68+v*22.7,t,.119)
      volume(drive,.0072*load)
      volume(wheel,(.115+.011*Math.sin((ride?.pose?.distance||0)*.72))*load)
      volume(vent,.019+.017*open)
    }
    if(live)return {ambience:.391+.37*open}
  }
}
