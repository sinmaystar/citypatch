import {setting} from '../streets/eateries.js'

export function layer(scene){
  const market=scene.riverMarket
  const byTable=new Map()
  const tables=(market?.tables??[]).map((table,id)=>{
     const {x,y,z,yaw,type,busy,venue}=table
     byTable.set(table,id)
     return {id,x,y,z,yaw,type,busy,venue}
  })
  const byStaff=new Map((market?.staff??[]).map((staff,id)=>[staff,id]))
  return {
    tables,setting,
    showFurnishing(id,visible){
      market.hiddenFurnishing=visible?null:market.tables[id]
      if(market.anchor)for(const update of market.views)update(market.anchor)
      market.anchor=null
    },
    occupied(){
      return scene.visitors?.filter(person=>byTable.has(person.table)).map(person=>byTable.get(person.table))??[]
    },
    staff(){
      return scene.visitors?.filter(person=>byStaff.has(person)).map(person=>{
        const {x,z,yaw,face}=person
        return {id:byStaff.get(person),x,z,yaw,face}
      })??[]
    }
  }
}
