import {t as msg} from './messages.js'
import {V,dir,dist} from '../../src/engine/math.js'
import {cycles} from './motion.js'

export function deliveryPoint(ctx,reuse){
  const {player:{x,y,z,yaw}}=ctx
  const radius=1.18
  const r2=radius*.28
  const nearby=ctx.vehicles.nearby(x,z,47)
  const {west,east,north,south}=ctx.terrain.bounds
  for(const distance of [2.55,3.68,6,7.5,9,10.75,13,17,22,30,42]){
    let best,score=Infinity
    for(let i=0;i<36;i++){
      const direction=dir(yaw+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/18)
      const px=x+direction.x*distance,pz=z+direction.z*distance
      if(px-radius<west||px+radius>east||pz-radius<north||pz+radius>south)continue
      const grade=ctx.terrain.height(px,pz)
      if(Math.abs(grade-y)>3.2||ctx.terrain.inside(px,pz))continue
      const point=V(px,grade,pz)
      if(nearby.some(({position})=>Math.abs(position.y-grade)<2.8&&
          (!reuse||dist(position,reuse.p)>.01)&&dist(position,point)<radius+2.6))continue
      if(Math.abs(ctx.terrain.ground(px,pz,grade+.823)-grade)>.601)continue
      if(ctx.physics.move(point,0,0,radius-.17,2.084,.26,'ground'))continue
      if(!roomAround(ctx,point,radius,r2))continue
      const road=ctx.roads.nearest(px,pz,9)
      const rank=i*.041-(road&&road.distance<road.width*.5?1:0)
      if(rank>=score)continue
      score=rank
      best={x:px,y:grade,z:pz,yaw:road&&road.distance<road.width*.63?road.yaw:yaw}
    }
    if(best)return best
  }
}

function roomAround(ctx,p,r,step){
  for(let i=0;i<8;i++){
    const {x,z}=p.clone().addScaledVector(dir(i*Math.PI/4),r)
    if(ctx.terrain.inside(x,z)||Math.abs(ctx.terrain.height(x,z)-p.y)>step)return false
  }
  return true
}

export function parkingEntry(ctx,v){
  const {p,yaw,id,kind}=v
  const right=dir(yaw+Math.PI/2),ahead=dir(yaw)
  const {west,east,north,south}=ctx.terrain.bounds
  for(const [axis,length] of [[right,1.63],[right,-1.63],[ahead,2.17],[ahead,-2.17]]){
    const foot=p.clone().addScaledVector(axis,length)
    if(foot.x<west||foot.x>east||foot.z<north||foot.z>south)continue
    const y=ctx.terrain.ground(foot.x,foot.z,p.y+.4)
    if(Math.abs(y-p.y)>.72)continue
    foot.y=y
    if(ctx.physics.move(foot,0,0,.34,1.79,.18))continue
    return {x:foot.x,y:foot.y,z:foot.z,id:'ride-'+id,name:cycles[kind].name,
      yaw:Math.atan2(p.x-foot.x,foot.z-p.z),pitch:-.21,label:msg('parkingEntry')}
  }
}
