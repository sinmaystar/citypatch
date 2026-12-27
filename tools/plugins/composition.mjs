// Optional allusions to another activity (a route stop, a line of dialogue)
// belong to their author. Let the reviewed plugin select its rows, then prune
// the same fields from all catalogs before any data reaches the browser.
export function compose({config,labels},select,enabled){
  if(!select)return {config,labels}
  const omitted=new Map()
  function omit(parent,index){
    if(!Object.hasOwn(parent,index))throw Error('Cannot omit missing field '+index)
    if(!omitted.has(parent))omitted.set(parent,new Set())
    omitted.get(parent).add(String(index))
  }
  select({config,enabled,omit})
  if(!omitted.size)return {config,labels}

  const bound=new Map(labels?.bindings.map(([path,key])=>[JSON.stringify(path),key]))
  const bindings=labels?.bindings.filter(([path])=>path[0]!=='config')
  const removed=new Set(labels?.bindings.filter(([path])=>path[0]==='config').map(([,key])=>key))
  function keep(value,source,target){
    if(!value||typeof value!=='object'){
      const key=bound.get(JSON.stringify(source))
      if(key){
        bindings.push([target,key])
        removed.delete(key)
      }
      return value
    }
    const skip=omitted.get(value)
    if(Array.isArray(value)){
      const rows=[]
      for(const [i,row] of value.entries()){
        if(!skip?.has(String(i)))rows.push(keep(row,[...source,i],[...target,rows.length]))
      }
      return rows
    }
    return Object.fromEntries(Object.entries(value)
      .filter(([key])=>!skip?.has(key))
      .map(([key,v])=>[key,keep(v,[...source,key],[...target,key])]))
  }
  const result={config:keep(config,['config'],['config'])}
  if(labels){
    const tables=structuredClone(labels.tables)
    for(const table of Object.values(tables))for(const key of removed)delete table[key]
    result.labels={bindings,tables}
  }
  return result
}
