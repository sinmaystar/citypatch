import {pools} from '../activities/swim/pool-sites.js'
import {weatherUniforms} from '../render/weather.js'
import {ripples} from '../activities/swim/pool-ripples.js'

export function layer(scene,{onDispose}){
 const light=weatherUniforms(scene)
 return {
   basins:pools.map(({id,origin,rotationY,water,sections})=>structuredClone({id,origin,rotationY,water,sections})),
   lighting:()=>({day:light.sgDay.value,direct:light.sgDirect.value}),
   ripple(id){
     const basin=pools.find(q=>q.id===id)
     const {material}=scene.poolSurfaces.get(id)
     return ripples(material,basin,onDispose)
   }
 }
}
