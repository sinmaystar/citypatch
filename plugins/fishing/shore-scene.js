import {MathUtils} from 'three'

const {damp,smoothstep}=MathUtils

export function shoreScenery(ctx){
  const geometry=ctx.layers?.['shore-anglers']
  if(!geometry)return
  const anchors=geometry.markers.map(({pose,fx,fz})=>({
    pose:{...pose},x:pose.x,z:pose.z,fx,fz,shift:0
  }))
  let fixtures
  return {
    update(dt){
      const p=ctx.player
      const visible=Math.hypot(p.x-geometry.x,p.z-geometry.z)<geometry.radius
      if(!fixtures&&visible)fixtures=ctx.stage.add(geometry.fixtures())
      if(fixtures)fixtures.visible=visible
      if(!visible)return
      const {night}=ctx.weather()
      for(const a of anchors){
        const dx=p.x-a.x,dz=p.z-a.z,range=Math.hypot(dx,dz)
        if(range>93)continue
        const along=dx*a.fx+dz*a.fz
        const close=range<1.124&&Math.abs(p.y-a.pose.y)<1.5
        const clear=close?(along<0?1:-1)*(.95-Math.abs(along)):0
        a.shift=damp(a.shift,clear,5,dt)
        a.pose.x=a.x+a.fx*a.shift
        a.pose.z=a.z+a.fz*a.shift
        a.pose.occupancy=night?1-smoothstep(night*.432-(a.pose.identity%829)/829-.048,-.048,.054):1
        geometry.cast(a.pose)
      }
    },
    dispose(){
      if(!fixtures)return
      ctx.stage.remove(fixtures)
      fixtures.traverse(node=>node.geometry?.dispose())
      fixtures=null
    }
  }
}
