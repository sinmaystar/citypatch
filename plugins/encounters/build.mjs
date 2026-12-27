export function select({config,enabled,omit}){
  for(const [i,group] of config.groups.entries()){
    for(const [role,rule] of Object.entries(group.rules)){
      if(!rule.linePlugins)continue
      omit(rule,'linePlugins')
      const lines=Object.entries(rule.linePlugins)
      let removed=0
      for(const [index,id] of lines){
        if(!Object.hasOwn(rule.lines,index))throw Error('/groups/'+i+'/rules/'+role+'/linePlugins/'+index+' — no such line')
        if(enabled(id))continue
        omit(rule.lines,index)
        removed++
      }
      if(removed===rule.lines.length)omit(group.rules,role)
    }
  }
}

export function check({config}){
  const ids=new Set()
  for(const [i,{id}] of config.groups.entries()){
    if(ids.has(id))throw Error('/config/groups/'+i+'/id — duplicate group '+id)
    ids.add(id)
  }
  for(const [i,{id,closerThan}] of config.groups.entries()){
    if(closerThan===id||closerThan&&!ids.has(closerThan)){
      throw Error('/config/groups/'+i+'/closerThan — select another group, found '+closerThan)
    }
  }
}
