import {PerspectiveCamera} from 'three'
import {create} from '../index.js'
import {t as defaultMessages} from '../messages.js'

export function transitTest({routes=[],moorings=[],structures=[],layer={},ground=()=>1,water=()=>0,land=()=>-5,
  wave=()=>0,store={crossing:{}},t=defaultMessages}={}){
  const player={x:0,y:1,z:0,yaw:0,pitch:0,visible:true}
  const camera=new PerspectiveCamera(52,1,.12)
  const renders=[],messages=[],sounds=[],checkpoints=[]
  let time=0,owns=false,blocked=false,refreshes=0
  const render=(vessels,view)=>renders.push({vessels:[...vessels],view})
  const focus={
    start(payload){
      if(!ctx.available)return false
      owns=true
      if(api.enter(payload)===false)owns=false
      return owns
    },
    end(reason='leave'){
      if(!owns)return false
      if(api.exit(reason)===false)return false
      owns=false
      camera.near=.12
      camera.fov=52
      return true
    }
  }
  const ctx={
    city:{name:'Test harbour'},t,
    get time(){return time},
    get player(){return {...player}},
    get available(){return !owns&&!blocked},
    focus,
    layers:{harbour:{...layer,models:()=>render}},
    config:{routes,moorings},piers:structures,
    terrain:{ground,land},
    water:{level:water,wave},
    avatar:{
      settle(){player.velocity={x:0,y:0,z:0}},
      pose({position,...fields}){Object.assign(player,position,fields)},
      checkpoint(point){checkpoints.push(point)}
    },
    stage:{
      refresh(){refreshes++},
      burst(){}
    },
    camera:{cut(){}},
    sound(cue){sounds.push(cue)},
    notify(message){messages.push(message)},
    save:{
      read:()=>structuredClone(store.crossing),
      write(record){store.crossing=structuredClone(record);return true}
    }
  }
  const api=create(ctx)
  return {
    api,ctx,player,camera,messages,sounds,checkpoints,store,
    get latest(){return renders.at(-1)},
    get refreshes(){return refreshes},
    block(value){blocked=value},
    tick(dt){
      time+=dt
      if(owns)api.update(dt)
      else api.idle(dt)
    }
  }
}
