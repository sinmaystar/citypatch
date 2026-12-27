import {t} from './messages.js'

export function flightAudio(ctx,flight){
  const {sound}=ctx
  let wind,engine
  return function audio(playing){
    if(!sound.ready)return
    const {thrust,gliding,launched}=flight.pose()
    if(playing&&launched&&!wind){
      wind=sound.loop('noise',0,941)
      engine=sound.loop('sine',126,720)
    }
    if(!wind)return
    const set=(param,value,tau=.075)=>param.setTargetAtTime(value,sound.time,tau)
    set(wind.gain,playing?(thrust?.134:gliding?.092:launched?.071:0):0,thrust?.083:.175)
    set(wind.f.frequency,710+(thrust?924:0)+195*Math.cos(ctx.time*2.4))
    set(engine.gain,playing&&thrust?.021:0)
    set(engine.src.frequency,thrust?474+23*ctx.player.velocity.y+9*Math.sin(ctx.time*3):78,.14)
  }
}

export function gauge(c,w,h,{fuel,capacity}){
  if(fuel>=capacity)return
  const width=Math.min(w*.4,144),x=(w-width)/2,y=h-(h<460?51:89)
  c.fillStyle='#071f35d9'
  c.beginPath()
  c.roundRect(x-9,y-19,width+18,34,5)
  c.fill()
  c.textBaseline='middle'
  c.textAlign='left'
  c.font='600 12px system-ui'
  c.fillStyle='#effaff'
  c.fillText(t('gauge'),x,y-6,width*.65)
  c.textAlign='right'
  c.fillText(t.number(fuel/capacity,{style:'percent'}),x+width,y-6)
  c.fillStyle='#65828a'
  c.fillRect(x,y+3,width,5)
  c.fillStyle=fuel<1.6?'#ffd16b':'#70f4dc'
  c.fillRect(x,y+3,width*fuel/capacity,5)
}
