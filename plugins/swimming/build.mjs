import assert from 'node:assert/strict'

export function check({config,layers}){
 const ids=new Set()
 for(const q of config.basins??[]){
   assert(!ids.has(q.id),'/config/basins/'+q.id+' is repeated')
   ids.add(q.id)
   assert(q.origin||layers.has('pool-basins'),'/config/basins/'+q.id+' needs geometry or a pool-basins scenery layer')
   if(!q.origin)continue
   const valid=q.sections.every(([u,left,right],i)=>right-left>=3&&(!i||u>q.sections[i-1][0]))
   assert(valid,'/config/basins/'+q.id+'/sections must be ordered and at least 3 m wide')
   assert(q.sections.at(-1)[0]-q.sections[0][0]>=3,'/config/basins/'+q.id+' must be at least 3 m long')
 }
}
