// JSON.parse accepts duplicate keys. Detect them before one contributor's
// setting silently replaces another after a conflict-free Git merge.
export function strictJSON(source){
  const text=String(source)
  const value=JSON.parse(text)
  const scopes=[]
  for(const match of text.matchAll(/[{}]|"(?:[^"\\]|\\.)*"\s*:?/g)){
    const token=match[0]
    if(token==='{')scopes.push(new Set())
    else if(token==='}')scopes.pop()
    else if(token.endsWith(':')){
      const name=JSON.parse(token.slice(0,-1))
      const keys=scopes.at(-1)
      if(keys.has(name))throw Error('Duplicate JSON key '+JSON.stringify(name)+' on line '+text.slice(0,match.index).split('\n').length)
      keys.add(name)
    }
  }
  return value
}
