import {mountPlugins} from '../../src/engine/plugins.js'
import {create} from '../../plugins/lifts/index.js'
import settings from '../../cities/singapore/plugins/lifts.json' with {type:'json'}
import {layer} from '../../cities/singapore/layers/lift-landings.js'

export function liftMotion(g,enabled=true){
  const plan=enabled?[{id:'lifts'}]:[]
  const runtime=mountPlugins(plan,(plugin,focus,available)=>{
    const teardown=[]
    const landings=layer(g.sg,{onDispose:fn=>teardown.push(fn)})
    const api=create({
      config:settings.config,layers:{'lift-landings':landings},focus,
      get available(){return available()},
      get time(){return g.t},
      get player(){return g.p}
    })
    return {api,close:()=>teardown.reverse().forEach(fn=>fn())}
  },{player:()=>g.p})
  return Object.assign(runtime,{emit(){}})
}
