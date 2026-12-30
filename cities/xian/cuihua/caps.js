// Close the exposed end of a post without generating a second cap
// inside the wood. A planar convex ring takes two triangles per pair.
export function cap(f,[x,y,z],r,tint,n=8){
  const edge=i=>{
    const angle=2*Math.PI*i/n
    return [x+Math.cos(angle)*r,y,z+Math.sin(angle)*r]
  }
  const p=edge(0)
  for(let i=1;i<n-1;i+=2){
    f.quad(tint,p,edge(i),edge(i+1),edge(i+2))
  }
}
