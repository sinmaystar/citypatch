import lines from './lines.json' with {type:'json'}

const routes=Object.entries(lines)
const key=(p,i)=>p[i]+1048576*p[i+1]

// Unnamed crossovers share the vertical profile of the passenger lines.
// Include the stabling roads through the ladders of successive turnouts.
export function classifyTracks(rails){
  const joints=new Map(),untitled=new Set()
  function assign(f,line){
    f.rapid=line
    for(let i=0;i<f.pts.length;i+=2)joints.set(key(f.pts,i),line)
  }
  for(const f of rails){
    if(!f.name)untitled.add(f)
    else for(const [line,name] of routes)if(f.name.startsWith(name))assign(f,Number(line))
  }
  let count
  do{
    count=untitled.size
    for(const f of untitled){
      for(let i=0;i<f.pts.length;i+=2){
        const line=joints.get(key(f.pts,i))
        if(line==null)continue
        assign(f,line)
        untitled.delete(f)
        break
      }
    }
  }while(count>untitled.size)
}
