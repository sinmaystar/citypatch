import {index,key} from '../../../src/engine/survey/data.js'
import names from './labels.json' with {type:'json'}

// East Avenue, OSM ways 28484384 / 969449155. The two three-lane
// centre lines are only 6.6 m apart at Juhuayuan. Reconcile the pair
// on their shared axis, holding the junctions and the stop platforms.
// Each row is easting, imported southing and estimated southing (m).
const corrections=[
  [767.375,-21.625,-22.375],[786,-23.375,-23.75],[870.75,-22.625,-24.625],
  [773,-13.5,-12.375],[870.125,-16,-14.125],[1097.625,-11,-9.125],
  // The two frontage roads carry route 611. Reserve one shared lane
  // on each, leaving room for all three through lanes at Duanlümen.
  [424.75,-26.125,-28.625],[543.375,-.75,1.25],[576.25,-1.625,.875],
  [585.5,-1.75,.75],[597.125,-2,.625],[605.5,-2.125,.5],
  [644.75,-2.625,-.25],[745.875,-4.25,-2.875],
  [773.125,-4.625,-4.25],[801,-32.375,-32.625],
  [1008.375,-4.25,-3.125],[1182.625,.375,2],
  // Guangji Street. Widen the interval between the eastbound frontage
  // road and the main road, moving the shared crossing with the kerb.
  [-777.875,8.875,10],[-773,9.125,10.25]
]
// Identify parallel frontage segments by both ends, independent of the
// archive order. They have no recorded lane count.
const frontage=new Map([
  [760.125,395.25],[396.5,773.125],[1182.875,760.125],[773.125,1182.625],
  [-949.25,-1377.25],[-1389.75,-1076.875],[-1076.875,-773],[-546,-949.25],
  [-773,-361.125],[-124.625,-546],[-361.125,-122.5]
])

export function isFrontage(f){
  return f.type===18&&f.flags===4&&frontage.get(f.pts[0])===f.pts.at(-2)
}

function width(f){
  if(f.flags!==4)return f.h
  if(isFrontage(f))return 3.65
  if(f.type!==17)return f.h
  if(f.name===names.westStreet&&f.left>=-1456.75&&f.right<0)return 6.65
  if(f.name!==names.eastStreet)return f.h
  if(f.left>=396.5&&f.right<=1191)return 9.45
  if(f.left>=1168.75)return 10.5
  return f.h
}

function align(f,cells){
  const h=width(f)
  let p=f.pts,changed=false
  for(let i=0;i<p.length;i+=2){
    for(const [x,z,next] of corrections){
      if(p[i]!==x||p[i+1]!==z)continue
      p[i+1]=next
      changed=true
    }
  }
  if(!changed&&f.h===h)return false
  index(cells,f,f.h/2+.4)
  f.h=h
  // Mirror the eastbound bend before Shangde Road on the long straight
  // opposite it. No measured node or connecting street is removed.
  if(f.name===names.eastStreet&&p[0]===1168.75&&p[2]===870.75){
    p=f.pts=Float32Array.of(p[0],p[1],1097.625,-19.625,...p.subarray(2))
  }
  let sx=0,sz=0
  f.top=f.bottom=p[1]
  for(let i=0;i<p.length;i+=2){
    sx+=p[i];sz+=p[i+1]
    f.top=Math.min(f.top,p[i+1])
    f.bottom=Math.max(f.bottom,p[i+1])
  }
  f.x=sx*2/p.length
  f.z=sz*2/p.length
  return true
}

export function avenues(data){
  // Include the cross streets and footways sharing the same nodes. None
  // of the updated centroids changes 256 m tile in this edition.
  const lines=new Set()
  for(let i=-22;i<=18;i++)for(let j=-1;j<=0;j++){
    for(const f of data.lines.get(key(i,j))??[])if(!(f.flags&3)&&f.type<=20)lines.add(f)
  }
  const edited=new Set(),cells=new Map()
  for(const f of lines)if(align(f,cells))edited.add(f)
  for(const p of data.points)if(p.type===26&&p.x===-773&&p.z===9.125)p.z=10.25
  // Re-index just the carriageways and connecting streets. Include their
  // old extents in case a narrower edge no longer reaches the next cell.
  for(const id of cells.keys()){
    const list=data.lines.get(id)
    if(list?.some(f=>edited.has(f)))data.lines.set(id,list.filter(f=>!edited.has(f)))
  }
  for(const f of edited)index(data.lines,f,f.h/2+.4)
}
