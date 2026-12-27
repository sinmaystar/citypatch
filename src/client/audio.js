import {audioLoop} from './audio-loop.js'
import {listenerPose,playFoley} from './audio-effects.js'

export class StreetAudio{
  #enabled=true
  compact=true
  get active(){return this.#enabled}
  set active(value){
    this.#enabled=!!value
    if(this.master)this.master.gain.value=value?.57:0
  }
  start(){
    try{
      if(!this.ctx){
        const context=this.ctx=new AudioContext({latencyHint:'interactive'})
        this.master=context.createGain()
        this.master.gain.value=this.active?.57:0
        this.master.connect(context.destination)
        this.world=this.master
        const noise=this.noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
        const channel=noise.getChannelData(0)
        for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
      }
      this.ctx.resume().catch(()=>{this.active=false})
    }catch{this.active=false}
  }
  update(g){
    this.listener=listenerPose(g.p,g.yaw,g.plugins?.current?.muffled)
  }
  loop(...args){return audioLoop(this,...args)}
  play(id,point,foot){playFoley(this,id,{point,foot})}
}
