import {V,rnd} from '../../../src/engine/math.js'
import {flightMaterial} from '../../../src/models/actors/rig-surfaces.js'
import {backpack} from './backpack.js'
import {flightPose} from './pose.js'
import {starwing} from './wing.js'
import {fieldWear} from '../../../src/models/mounts/field-clothes.js'

export function mountFlightRig(ctx,read){
  const material=flightMaterial(),gear=backpack(material)
  const outfit=ctx.avatar.outfit(fieldWear)
  const detach=ctx.avatar.attach('back',gear.pack,{pose:flightPose(read,gear,outfit.token)})
  const wing=starwing(ctx,gear.pack)
  let disposed=false
  return {
    afterPose(dt,player){
      const {thrust,gliding}=read()
      wing.update(dt,player,gliding)
      if(!thrust||!dt)return
      for(const sign of [-1,1]){
        const point=gear.fire.localToWorld(V(.309*sign,-.385,0))
        const flow=gear.fire.localToWorld(V(2.209*sign,-4.385,2.85)).sub(point)
        ctx.stage.plume(point,flow,0x57dfff,rnd(.105,.168),.114,0,.23)
        if(Math.random()>.71)ctx.stage.plume(point,flow.clone().add(V(rnd(-1,1),-1,rnd(-1,1))),0xcdfdff,rnd(.008,.024),.19,1,.63)
      }
    },
    dispose(){
      if(disposed)return
      disposed=true
      detach()
      outfit.remove()
      wing.dispose()
      gear.dispose()
      material.dispose()
    }
  }
}
