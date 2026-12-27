import {V} from '../../../src/engine/math.js'
import {position} from '../equipment.js'

export function strikeEdge(avatar,articulation,state){
  const {weapon,attack,combo}=articulation.current
  if(weapon!==state.weapon||attack!==state.attack||combo!==state.combo)
    avatar.repose(state,{replace:true})
  const blade=state.weapon===2,kick=state.combo===2
  const landmark=blade?'tool-frame':kick?'right-foot':state.combo?'left-forearm':'right-forearm'
  const offsets=blade?[[0,0,-.146],[0,.051,-.994]]:kick?[[0,0,.03],[0,-.039,-.223]]:[[0,-.28,0],[0,-.406,0]]
  const [a,b]=offsets.map(([x,y,z])=>avatar.anchor(landmark,{offset:{x,y,z}}))
  if(a&&b)return {a,b,origin:avatar.anchor('root')}
}

export function guardPoint(avatar,articulation,blade,contact){
  // A tap on the impact tick raises the guard before sampling its surface.
  const state=articulation.current
  if(contact&&state.block>.287)avatar.repose({...state,block:.287})
  return blade?avatar.anchor('tool-frame',{offset:{x:.022,y:.014,z:-.465}}):
    avatar.anchor('left-forearm',{offset:{x:0,y:-.362,z:0}})
}

export function firingPoint(sim,direction){
  sim.articulation.raise(sim.ctx.avatar)
  return sim.ctx.avatar.anchor('tool-tip')??
    position(sim.ctx.player).add(V(0,1.385,0)).addScaledVector(direction,.69)
}
