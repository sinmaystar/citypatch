import {create} from './index.js'
import {translator} from '../../src/engine/locale.js'
import cn from './locales/zh-CN.json' with {type:'json'}
import en from './locales/en.json' with {type:'json'}

const t=translator('plugin:journal',{en,'zh-CN':cn},'zh-CN')

export const point=(x,z)=>({x,z,y:2,yaw:1,raw:true})
const stop=(key,name,progress,x)=>({key,name,progress,kind:name,copy:name,point:point(x,0)})
const distance={type:'distance',topic:'tram.record',mode:'tram',metres:40}
const photo={type:'record',topic:'photography.record',test:'positive',paths:[['landmarks','waterfall','score']]}
const canopy={type:'record',topic:'canopy.record',test:'positive',paths:[['wins']]}

export const walks=[{
  id:'waterfall',name:'水边',en:'WATERFALL',travel:'高架轻轨',mark:'M4 4H36',ink:'#e7aa64',
  stops:[
    stop('train','登车',distance,100),
    stop('photo','瀑布',photo,200),
    stop('garden','花园',canopy,300)
  ]
}]

export function session({city='test',saved={},records,config={walks},position={x:0,y:0,z:0},available=true,translate=t}={}){
  const sources=records??{'tram.record':{},'canopy.record':{},'photography.record':{landmarks:{}}}
  const saves=[],notes=[],visits=[]
  const listeners=new Map()
  let waypoint,plan,time=0
  const player={...position,down:false}
  function emit(topic,data){listeners.get(topic)?.(structuredClone(data))}
  const ctx={
    t:translate,
    city:{id:city,title:city,name:city},config,assets:{},
    get player(){return player},
    get available(){return available},
    notify:text=>notes.push(text),
    get time(){return time},
    navigation:{
      get waypoint(){return waypoint},
      get plan(){return plan},
      mark:point=>{waypoint=structuredClone(point)},
      clear:()=>{waypoint=undefined},
      cancelPlan:()=>{plan=undefined},
      visit:point=>{
        visits.push(structuredClone(point))
        waypoint=undefined
        return true
      }
    },
    events:{
      on(topic,callback){listeners.set(topic,callback)},
      query:topic=>structuredClone(sources[topic])
    },
    save:{
      read:()=>structuredClone(saved),
      write(data){saves.push(structuredClone(data));return true}
    }
  }
  const plugin=create(ctx)
  return {
    plugin,saves,notes,emit,player,visits,
    get data(){return saves.at(-1)??saved},
    get waypoint(){return waypoint},
    mark:ctx.navigation.mark,
    plan(value){plan=value},
    free(value){available=value},
    frame(seconds=.25){time+=seconds;plugin.idle()},
    record(topic,value){sources[topic]=value}
  }
}
