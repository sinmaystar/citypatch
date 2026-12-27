export function channels(){
  const topics=new Map()
  return (cleanup)=>{
    const local=new Set()
    function on(name,fn){
      if(typeof name!=='string'||typeof fn!=='function')throw TypeError('Expected an event name and handler')
      if(!topics.has(name))topics.set(name,new Set())
      const subscribers=topics.get(name)
      subscribers.add(fn)
      const remove=()=>{
        subscribers.delete(fn)
        local.delete(remove)
        if(!subscribers.size)topics.delete(name)
      }
      local.add(remove)
      return remove
    }
    cleanup(()=>{for(const remove of local)remove()})
    return Object.freeze({
      on,
      emit(name,value){
        for(const fn of [...topics.get(name)??[]])fn(structuredClone(value))
      },
      collect(name,value){
        const answers=[]
        for(const fn of [...topics.get(name)??[]]){
          const answer=fn(structuredClone(value))
          if(answer!=null)answers.push(structuredClone(answer))
        }
        return answers
      },
      query(name,value){
        for(const fn of [...topics.get(name)??[]]){
          const answer=fn(structuredClone(value))
          if(answer!=null)return structuredClone(answer)
        }
      }
    })
  }
}
