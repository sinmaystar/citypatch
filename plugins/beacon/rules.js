// Coordinates run right and down on a 7 × 5 nautical chart. A mirror has
// slope +1 (backslash) or −1 (slash). A buoy transmits the beam unchanged.
const charts=[
  {source:3,goal:1,mirrors:[[3,3,1],[3,1,1]],buoys:[[4,1]]},
  {source:2,goal:2,mirrors:[[1,2,-1],[4,2,1],[1,4,1],[1,0,-1],[4,4,1],[4,0,1]],buoys:[[2,4],[4,3]]},
  {source:3,goal:2,mirrors:[[1,3,1],[5,1,-1],[3,4,1],[1,1,-1],[5,4,1],[3,2,1],[1,4,1]],buoys:[[2,1],[5,3],[4,2]]}
]
export const count=charts.length

export function start(index,reflect=false){
  const {source,goal,mirrors,buoys}=charts[index]
  const row=y=>reflect?4-y:y
  return {index,source:row(source),goal:row(goal),turns:0,selected:0,
    mirrors:mirrors.map(([x,y,slope])=>({x,y:row(y),slope:reflect?-slope:slope})),
    buoys:buoys.map(([x,y])=>({x,y:row(y)}))}
}

export function trace({source,goal,mirrors,buoys}){
  let x=0,y=source,dx=1,dy=0
  const path=[{x,y}],lit=new Set()
  // A reflected ray is reversible. One entering from outside cannot
  // enter a closed cycle. Guard malformed charts as well.
  for(let i=0;i<7*5*4;i++){
    x+=dx
    y+=dy
    if(x<0||x>6||y<0||y>4){
      path.push({x:x-dx*.58,y:y-dy*.58})
      break
    }
    if(x===6&&y===goal){
      path.push({x,y})
      return {path,lit,arrived:true,won:lit.size===buoys.length}
    }
    const buoy=buoys.findIndex(p=>p.x===x&&p.y===y)
    if(buoy>=0)lit.add(buoy)
    const mirror=mirrors.find(p=>p.x===x&&p.y===y)
    if(mirror){
      path.push({x,y})
      const next=dy*mirror.slope
      dy=dx*mirror.slope
      dx=next
    }
  }
  return {path,lit,arrived:false,won:false}
}

export function records(data){
  return charts.map((_,i)=>{
    const n=Array.isArray(data?.best)?data.best[i]:0
    return Number.isSafeInteger(n)&&n>0?n:0
  })
}
