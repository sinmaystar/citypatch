import assert from 'node:assert/strict'
import * as T from 'three'
import {create} from './index.js'

const noop=()=>{}
export function canvasContext(text=[]){
  return {
    beginPath:noop,roundRect:noop,arc:noop,fill:noop,stroke:noop,moveTo:noop,lineTo:noop,
    fillRect:noop,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,
    measureText:s=>({width:s.length*8}),fillText:s=>text.push(s)
  }
}
export function installCanvas(){
  const painter=canvasContext()
  painter.fillText=noop
  globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>painter}}}
}

export function harness(geometry,config={},options={}){
  const camera=new T.PerspectiveCamera(),objects=new Set(),notices=[],effects=[],voices=[],lights=new Set()
  const input={keys:new Set(),taps:new Set()}
  const player={x:0,y:0,z:0,yaw:0,pitch:0,face:0,visible:true,velocity:{x:0,y:0,z:0}}
  let owned=false,enabled=true,time=1,mark,saved=options.storage??{},plugin
  const cue=(name)=>effects.push({cue:name})
  Object.assign(cue,{
    ready:!!options.audio,active:true,get time(){return time},
    loop(type){
      const param=()=>({setTargetAtTime(value){this.value=value}})
      const voice={type,gain:param(),src:{frequency:param()},f:{frequency:param(),Q:param()}}
      voices.push(voice)
      return voice
    },
    pulse:(...args)=>effects.push({pulse:args})
  })
  const ctx={
    layers:{rail:geometry},config,touch:!!options.touch,
    get available(){return enabled&&!owned},
    get player(){return Object.freeze({...player})},
    get time(){return time},
    camera:{cut:noop},
    notify:text=>notices.push(text),
    sound:cue,
    stage:{
      add:o=>objects.add(o),remove:o=>objects.delete(o),refresh:noop,
      lightLayer:layer=>lights.add(layer)
    },
    focus:{
      get owns(){return owned},
      start(payload){
        if(!ctx.available)return false
        owned=true
        if(plugin.enter(payload)===false){owned=false;return false}
        return true
      },
      end(reason='leave'){
        if(!owned)return false
        if(plugin.exit(reason)===false)return false
        owned=false;lights.clear()
        camera.layers.set(0);camera.near=.1;camera.fov=50;camera.updateProjectionMatrix()
        player.visible=true
        return true
      }
    },
    avatar:{
      settle(){assert.ok(owned);player.velocity={x:0,y:0,z:0}},
      pose({position,...patch}){assert.ok(owned);Object.assign(player,position,patch)}
    },
    navigation:{
      get waypoint(){return mark&&{...mark}},
      mark(point,options){mark=point;effects.push({mark:{...point},options})},
      clear(){mark=null}
    },
    save:{
      read:()=>structuredClone(saved),
      write(value){Object.assign(saved,structuredClone(value));return true}
    },
    events:{emit:(topic,value)=>effects.push({topic,value})}
  }
  plugin=create(ctx)
  const tick=(dt=1/60)=>{
    time+=dt
    if(owned)plugin.update(dt,input)
    else plugin.idle(dt)
    if(owned)plugin.eye(camera)
    input.taps.clear()
  }
  const run=(n,dt)=>{for(let i=0;i<n;i++)tick(dt)}
  return {
    ctx,plugin,player,camera,input,objects,effects,notices,voices,saved,lights,
    available(value){enabled=value},
    place(point){assert.ok(!owned);Object.assign(player,point)},
    tick,run,
    tap(code){
      if(code)input.taps.add(code)
      else plugin.near()?.fn()
      tick()
    },
    board(){
      const prompt=plugin.near()?.text
      assert.match(prompt,/上车|候车/)
      plugin.near().fn()
      for(let i=0;i<900&&plugin.state?.phase!=='aboard';i++)tick()
      assert.equal(plugin.state?.phase,'aboard',notices.at(-1))
      run(29)
    }
  }
}
