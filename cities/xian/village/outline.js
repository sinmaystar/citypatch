import earcut from 'three/src/extras/lib/earcut.js'
import wells from './wells.json' with {type:'json'}
import {keji} from './south.js'
import {blockRoofs} from './roof-plan.js'
import {eaves} from './plan.js'

// Keep the inner rings out of both the opaque roof and the collision
// volume, even before the building's tile has been requested.
export function outline(area,f,id,x,z,n,edge){
  const absolute=(value,i)=>(i%2?z:x)+value*.01
  const pts=edge?edge.map(absolute):Array.from(f.pts)
  const holes=[]
  for(const [outer,,ring] of wells){
    if(id!==outer)continue
    holes.push(pts.length/2)
    pts.push(...ring.map(absolute))
  }
  const tris=earcut(pts,holes,2)
  const starts=[0,...holes,pts.length/2]
  const h=eaves(n)
  const s=area.add('block',f.x,f.z,{id,n,h,pts,starts,tris,roof:f.profile>>>20&31})
  if(id===1413302487)keji(area,s)
  else if(!holes.length){
    area.data.obstacle(pts,s.y,h+.34)
  }else{
    for(let i=0;i<tris.length;i+=3){
      const a=2*tris[i],b=2*tris[i+1],c=2*tris[i+2]
      area.data.obstacle([pts[a],pts[a+1],pts[b],pts[b+1],pts[c],pts[c+1]],s.y,h+.34)
    }
  }
  blockRoofs(area,s)
}
