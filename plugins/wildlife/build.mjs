import assert from 'node:assert/strict'

export function check({config}){
 for(const key of ['habitats','exclusions']){
    for(const [index,zone] of (config[key]??[]).entries()){
       if('radius' in zone)continue
       const {west,east,north,south}=zone
       assert(west<east&&north<south,`/config/${key}/${index} — rectangle must have increasing x and z bounds`)
    }
 }
}
