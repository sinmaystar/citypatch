import assert from 'node:assert/strict'
import * as T from 'three'
import {openProgress,pluginSave,saveKey} from '../../src/engine/progress.js'

export function canvasDocument(t){
  const gradient={addColorStop(){}}
  const context=new Proxy({
    createLinearGradient:()=>gradient,
    createRadialGradient:()=>gradient,
    measureText:text=>({width:text.length*12})
  },{
    get:(target,key)=>target[key]??(()=>{})
  })
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{
    configurable:true,value:{createElement:()=>({getContext:()=>context})}
  })
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'document',old)
    else delete globalThis.document
  })
  return context
}

export function frame(x=0,y=0,z=0,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v]
  return Object.assign(point,{x,y,z,angle,at:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]})
}

export function rewardStorage(id){
  const city='test-city',walletKey=saveKey(city),pluginKey=saveKey(city,id)
  const data=new Map()
  let blocked
  const storage={
    getItem:key=>data.get(key)??null,
    setItem(key,value){
      if(key===blocked)throw Error('Write unavailable')
      data.set(key,value)
    }
  }
  return {
    block(part){
      assert.ok(part==='wallet'||part==='plugin')
      blocked=part==='wallet'?walletKey:pluginKey
    },
    restore(){blocked=undefined},
    open(){
      const progress=openProgress(city,{storage,defaults:()=>({coins:0})})
      const earned=[]
      const save=pluginSave(city,id,{storage,progress,earned:amount=>earned.push(amount)})
      return {save,earned,get balance(){return progress.data.coins},get receipt(){return progress.receipt(id)}}
    }
  }
}

export function venue(create,{layers={},position={x:0,y:0,z:0},coins=0,save={},touch=false,persistence}={}){
  const stage=new T.Group(),camera=new T.PerspectiveCamera(65,1.6,.03,1000)
  const pose={...position,yaw:.15,pitch:-.14,face:.15,hp:42,maxHp:100,down:false,visible:true,velocity:{x:0,y:0,z:0}}
  camera.position.set(pose.x,pose.y+1.62,pose.z)
  let instance,time=0,record=structuredClone(save),owns=false,busy=false
  const messages=[],cues=[]
  const ctx={
    layers,config:{},sites:[],stops:[],touch,reducedMotion:false,stage,
    get time(){return time},
    get player(){return Object.freeze({...pose,velocity:Object.freeze({...pose.velocity})})},
    get available(){return !owns&&!busy&&!pose.down},
    get balance(){return persistence?.balance??coins},
    notify(message){messages.push(message)},
    spend(amount){if(coins<amount)return false;coins-=amount;return true},
    terrain:{inside:()=>false,clear:()=>true},
    weather:()=>({night:0,rain:0,wet:0,wind:0}),
    sound:Object.assign((...args)=>cues.push(args),{pulse(){}}),
    avatar:{
      settle(){pose.velocity={x:0,y:0,z:0}},
      pose({position,...changes}){assert.ok(owns);Object.assign(pose,position,changes)},
      heal(amount){assert.ok(owns);pose.hp=Math.min(pose.maxHp,pose.hp+amount)}
    },
    camera:{get view(){return camera.clone()},cut(){}},
    save:persistence?.save??{
      read:()=>structuredClone(record),
      write(next){record=structuredClone(next);return true},
      award(amount,next){if(!this.write(next))return false;coins+=amount;return true}
    },
    focus:{
      get active(){return owns},
      get owns(){return owns},
      get platform(){return null},
      start(payload){
        if(!ctx.available)return false
        owns=true
        if(instance.enter?.(payload)===false){owns=false;return false}
        return true
      },
      end(reason='leave'){
        if(!owns)return false
        if(instance.exit?.(reason)===false&&reason==='leave')return false
        owns=false
        pose.visible=true
        pose.velocity={x:0,y:0,z:0}
        return true
      }
    }
  }
  instance=create(ctx)
  return {
    instance,ctx,pose,stage,camera,messages,cues,
    get save(){return ctx.save.read()},
    move(next){Object.assign(pose,next)},
    setBusy(next){busy=next},
    action(){const prompt=instance.near();assert.ok(prompt);prompt.fn();return prompt.text},
    step(count=1,{tap=null,held=[],mx=0,mz=0,dx=0,dy=0}={}){
      for(let i=0;i<count;i++){
        time+=1/60
        if(owns)instance.update?.(1/60,{taps:new Set(i===0&&tap?[tap]:[]),keys:new Set(held),mx,mz,dx,dy})
        else instance.idle?.(1/60)
        if(owns&&instance.eye?.(camera))assert.ok(camera.position.toArray().every(Number.isFinite))
      }
      return instance.state
    }
  }
}
