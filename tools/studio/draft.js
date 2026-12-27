import {entrance} from '../../src/engine/footprint.js'

// Only changed transforms cross between the plan and the 3D preview.
// Never cache a mesh, a complete private pack or player progress in a draft.
export function transforms(original,next){
  return next.flatMap(({id,x,z,yaw},i)=>{
    const item=original[i]
    return item.x===x&&item.z===z&&item.yaw===yaw?[]:[{id,x,z,yaw}]
  })
}

export function restore(pack,meta,draft){
  if(!draft||!meta.editable.includes(draft.id)||!Array.isArray(draft.changes))return null
  const items=pack.placements.map(item=>({...item}))
  const {west,north,east,south}=pack.map.bounds
  for(const change of draft.changes){
    const {id,x,z,yaw}=change
    const item=items.find(other=>other.id===id)
    if(!item||!meta.editable.includes(id)||![x,z,yaw].every(Number.isFinite)||
      x<=west||x>=east||z<=north||z>=south||Math.abs(yaw)>6.284)return null
    Object.assign(item,{x,z,yaw})
  }
  const site=items.find(item=>item.id===draft.id)
  if(!site)return null
  const {x,z,yaw,pitch,name}=entrance(site,pack.library[site.model])
  return {items,spawn:{...pack.map.spawn,x,z,yaw,pitch,name},site}
}
