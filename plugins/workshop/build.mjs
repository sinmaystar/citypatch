export function select({config,enabled,omit}){
  const ids=new Set()
  for(const [index,item] of config.stock.entries()){
    if(ids.has(item.id))throw Error('/stock/'+index+'/id — duplicate workshop item '+item.id)
    ids.add(item.id)
    if(!item.appliesTo)throw Error('/stock/'+index+'/appliesTo — list at least one applicable plugin ID')
    if(!item.appliesTo.some(enabled))omit(config.stock,index)
    else omit(item,'appliesTo')
  }
}
