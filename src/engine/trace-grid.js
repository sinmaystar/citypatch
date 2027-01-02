const {abs,floor,min,sign}=Math

// Visit only bins crossed by the shot. Keep the interval inside each bin
// so both prism and terrain tests can reject hits outside that segment.
export function traceGrid(bins,cellSize,key,o,d,len,visit,world,lookup){
  if((!bins.size&&!lookup)||!Number.isFinite(len)||len<=0)return len
  const sx=sign(d.x),sz=sign(d.z)
  const tx=sx?cellSize/abs(d.x):Infinity,tz=sz?cellSize/abs(d.z):Infinity
  let i=floor(o.x/cellSize),j=floor(o.z/cellSize),entry=0
  let nextX=sx?((i+(sx>0))*cellSize-o.x)/d.x:Infinity
  let nextZ=sz?((j+(sz>0))*cellSize-o.z)/d.z:Infinity
  while(entry<len){
    const cell=key(i,j),bin=lookup?lookup(world,cell):bins.get(cell)
    const exit=min(len,nextX,nextZ)
    if(bin)len=visit(bin,o,d,len,entry,exit,world)
    if(exit>=len)break
    entry=exit
    if(nextX<nextZ){i+=sx;nextX+=tx}
    else{j+=sz;nextZ+=tz}
  }
  return len
}
