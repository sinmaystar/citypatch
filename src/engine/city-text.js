import {locale,translator} from './locale.js'

// Field paths are compiled from the validated city data, never from player
// input. A template may still have parameters, e.g. a local show time.
function apply(target,bindings,t){
  for(const [path,key] of bindings){
    let parent=target
    for(let i=0;i<path.length-1;i++){
      if(!Object.hasOwn(parent,path[i]))throw Error('Unknown text target '+key)
      parent=parent[path[i]]
    }
    const leaf=path.at(-1)
    if(!Object.hasOwn(parent,leaf)||typeof parent[leaf]!=='string')throw Error('Invalid text target '+key)
    parent[leaf]=t.template(key)
  }
}

export function localizePack(pack,language=locale,report){
  const {map,placements,city,labels}=pack
  const scope='city:'+city.id
  const words=(owner,tables)=>translator(owner,tables,language,report)
  const t=words(scope,labels.tables)
  city.title=t('title')
  city.description=t('description')
  apply({map,models:placements},labels.bindings,t)
  for(const plugin of pack.plugins){
    if(!plugin.labels)continue
    const {tables,bindings}=plugin.labels
    const text=words(scope+':plugin:'+plugin.id,tables)
    apply({sites:plugin.sites,config:plugin.config},bindings,text)
    delete plugin.labels
  }
  for(const row of pack.cities){
    const text=words('city:'+row.id,row.names)
    row.title=text('title')
    row.description=text('description')
    delete row.names
  }
  return t
}
