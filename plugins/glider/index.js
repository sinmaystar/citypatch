import {t as msg} from './messages.js'
import {propulsion} from './propulsion.js'
import {flightAudio,gauge} from './presentation.js'
import {mountFlightRig} from './rig/index.js'

export const cues={
  wing({pulse}){
    pulse('noise',1800,480,.46,.51)
    pulse('noise',6200,1100,.18,.34,.11)
    pulse('triangle',340,90,.18,.19,.15)
  }
}

export function create(ctx){
  const flight=propulsion(ctx)
  const rig=mountFlightRig(ctx,flight.pose)
  let flew=false
  function afterPose(dt){
    rig.afterPose(dt,ctx.player)
    const {gliding,launched}=flight.pose()
    if(gliding)flew=true
    if(flew&&!launched){flew=false;ctx.notify(msg('status.land'))}
  }
  function guide(parent){
    const p=document.createElement('p')
    p.textContent=ctx.touch?msg('guide.touch'):msg('guide.keyboard')
    parent.append(p)
  }
  return {
    movement:flight.movement,framing:flight.framing,idle:flight.idle,
    audio:flightAudio(ctx,flight),afterPose,guide,dispose:rig.dispose,
    reset(){flight.reset();flew=false},
    ambientDraw(c,w,h){gauge(c,w,h,flight.state)},
    ambientStatus(){
      const {thrust,gliding}=flight.pose()
      if(thrust)return msg('status.boost')
      if(gliding)return msg('status.glide')
    },
    get movementButtons(){
      return {Space:msg('input.thrust'),ShiftLeft:flight.pose().launched?msg('input.wing'):msg('input.sprint')}
    },
    get state(){return flight.state}
  }
}
