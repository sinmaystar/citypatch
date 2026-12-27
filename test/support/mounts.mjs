import {Vector3} from 'three'
import {avatar} from '../../src/client/avatar.js'
import {poseWalker} from '../../src/models/actors/walker.js'

export function mountedActor(scene,hero){
  scene.add(hero)
  const state={scene,hero,p:new Vector3(),vel:new Vector3(),face:0,yaw:0,pitch:0,t:0,
    casual:true,space:{ground:()=>0}}
  const control=avatar(state,{owns:true})
  function frame(dt,t=state.t+dt){
    state.t=t
    poseWalker(state,dt)
    scene.updateMatrixWorld(true)
  }
  return {state,control,frame}
}
