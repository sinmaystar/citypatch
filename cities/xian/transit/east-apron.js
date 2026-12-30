import labels from '../geo/labels.json' with {type:'json'}

// The northern kerb of the East Street entrance bends later than
// the OSM centreline. Keep a full coach inside it. Each row gives
// X, original Z and fitted Z. Both junctions keep the survey points.
const inbound=[
  [31.625,-10.625,-9.5],[23.875,-11.25,-9.5],[16.125,-12.625,-10.375],
  [8.75,-14.875,-12.5],[.5,-18.375,-16.625],[-7.125,-22.75,-22]
]
const outbound=[
  [4.25,12.125,12],[10.25,9.375,9.125],[17.375,7.125,6.75],
  [24.75,5.625,5.25],[32.125,4.875,4.75]
]

export function eastTurn(f){
  if(f.name!==labels.eastStreet||f.type!==17||(f.flags&7)!==4)return
  const p=f.pts,n=p.length
  const towards=p[n-2]===-14.125&&p[n-1]===-28
  if(!towards&&(p[0]!==-12.125||p[1]!==23.625))return
  const offsets=towards?inbound:outbound,start=towards?n-2-2*inbound.length:6
  const points=[...p]
  for(const [i,[x,z,shift]] of offsets.entries()){
    const j=start+2*i
    if(p[j]!==x||p[j+1]!==z)return
    points[j+1]=shift
  }
  return points
}
