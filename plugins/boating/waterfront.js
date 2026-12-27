import {V,dir,dist} from '../../src/engine/math.js'

function inBounds(ctx,x,z,r=0){
  const {west,east,north,south}=ctx.terrain.bounds
  return x-r>=west&&x+r<=east&&z-r>=north&&z+r<=south
}

export function deliveryPoint(ctx,called){
  const {x,y,z,yaw}=ctx.player,radius=2.62
  const nearby=ctx.vehicles.nearby(x,z,48)
  for(const distance of [3.99,4.29,5.12,6,7.5,9,10.75,13,17,22,30,42]){
    for(let i=0;i<36;i++){
      const axis=dir(yaw+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/18)
      const p=V(x+axis.x*distance,y,z+axis.z*distance)
      if(!inBounds(ctx,p.x,p.z,radius))continue
      const level=ctx.water.level(p.x,p.z)
      if((distance>4.35||Math.abs(y-level)>3.2)&&!ctx.water.canFloat(p.x,p.z))continue
      if(!Number.isFinite(level)||ctx.terrain.land(p.x,p.z)>level-.62||
        ctx.terrain.ground(p.x,p.z)>level+.01)continue
      p.y=level
      if(nearby.some(v=>(!called||v.id!==called.id)&&dist(v.position,p)<radius+2.6))continue
      let clear=true
      for(let side=0;side<8;side++){
        const edge=dir(side*Math.PI/4)
        if(ctx.terrain.land(p.x+edge.x*radius,p.z+edge.z*radius)>level-.22){clear=false;break}
      }
      if(clear&&!ctx.physics.move(p,0,0,1.28,1.68,.02,'water'))return {x:p.x,y:p.y,z:p.z,yaw}
    }
  }
}

// A foot centre can be on a step with the other shoe over the edge.
// Allow one stair riser across the stance, never an unsupported lip.
const stance=Array.from({length:8},(_,i)=>dir(i*Math.PI/4).multiplyScalar(.32))
function supportsFeet(ctx,p,y){
  return stance.every(offset=>{
    const x=p.x+offset.x,z=p.z+offset.z
    const floor=ctx.terrain.ground(x,z,y+.44)
    return Math.abs(floor-y)<=.23&&floor>=ctx.water.level(x,z)-.32
  })
}

export function landingPoint(ctx,boat){
  const {p,yaw}=boat
  const nearby=ctx.vehicles.nearby(p.x,p.z,6)
  let best=-Infinity,spot
  for(let i=0;i<24;i++){
    const angle=yaw+Math.PI/2+(i%12)*Math.PI/6
    const fore=Math.abs(Math.cos(angle-yaw))
    const foot=p.clone().addScaledVector(dir(angle),i<12?2.18+fore*1.72:4.22)
    if(!inBounds(ctx,foot.x,foot.z,.42))continue
    const ground=ctx.terrain.ground(foot.x,foot.z,p.y+2.6)
    const level=ctx.water.level(foot.x,foot.z)
    if(ground>p.y+2.6||!Number.isFinite(level))continue
    if(ground<level-.32&&(i>=12||!ctx.water.canFloat(foot.x,foot.z)))continue
    foot.y=Math.max(level,ground)
    if(ctx.physics.move(foot,0,0,.42,1.85,.21,'pedestrian'))continue
    if(nearby.some(v=>v.id!==boat.id&&dist(foot,v.position)<1.48))continue
    const score=(ground>level+.05?5:0)-fore-(i<12?0:2)-(ground>p.y+2.3?2:0)
    if(score<=best)continue
    if(ground>=level-.32&&!supportsFeet(ctx,foot,ground))continue
    best=score;spot=foot
  }
  return spot
}
