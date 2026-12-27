const {sin,cos,hypot,max,min}=Math

// Spatial points are authored with the venue. Pressure follows the same
// active slot as the water, and never creates voices while a show is idle.
export function sprayAudio(ctx,points){
  let voices
  return function update(playing,frame){
    const player=ctx.player
    const near=points.some(({x,y,z})=>hypot(x-player.x,y-player.y,z-player.z)<310)
    if(!playing||!frame?.strength||!near||!ctx.sound.active||!ctx.sound.ready){
      if(voices){for(const voice of voices)voice.dispose();voices=undefined}
      return
    }
    voices??=points.map(({manifold,...point},i)=>ctx.sound.loopSpatial({
      point,rate:.62+i*.108,offset:.598*i,highpass:manifold?46:165,cutoff:manifold?346:2783
    }))
    const muffled=ctx.sound.muffled
    for(const [i,voice] of voices.entries()){
      const {x,y,z,manifold,span}=points[i]
      const d=hypot(x-player.x,y-player.y,z-player.z)
      const t=frame.motion-d/343
      const pressure=.5+.5*sin(.632*t+(i-1)*1.023)
      const opening=.5+.5*cos(.351*t+span*.089)
      const swell=manifold?.825+.175*sin(t*1.691):.58+.143*pressure+.257*opening
      const level=.58/(1+d*.041)*max(0,min(1,(280-d)/106))
      const gain=frame.strength*swell*level*(manifold?.894:.487)*(muffled?.424:1)
      const cutoff=muffled?408:manifold?319+pressure*161:(4187+1254*pressure)/(1+.0116*d)
      voice.set({gain,cutoff})
    }
  }
}
