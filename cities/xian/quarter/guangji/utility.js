import {clearOfRoads,freeOfWalls} from '../../streets/verge.js'
import {face,position} from '../../heritage/layout.js'

const {abs,hypot,min,max}=Math

// Reuse the concrete power and lighting poles from Damaishi. Stand
// them beyond the folded blind on deep aprons. The 145 mm foot must
// leave an uninterrupted pedestrian route outside the traffic lane.
function post(data,q,s,side){
  const {w,angle,shade}=s
  const v=max(1.119,shade+.293),u=side*(w-.327)
  const [x,z]=position(face(s,0),u,v)
  if(!clearOfRoads(data,x,z,1.493)||!freeOfWalls(data,x,z,.273))return
  if(q.trees.some(t=>abs(t.z-z)<3&&(x-t.x)**2+(z-t.z)**2<2.75**2))return
  const h=7.516+s.seed%8*.118
  // The first legible pole after each major junction takes a
  // two-sided street plate. Its outer end clears the traffic lane.
  const plate=[-148,-259,-420,-573,-734].some(a=>abs(a-z)<1.3)
  s.post={x,z,y:s.y+h,angle,u,v,plate,strands:1}
  if(plate)q.block(s,u,v+.739,.089,.724,3.78,3.32)
  q.block(s,u,v,.145,.145,h)
  q.block(s,u,v+.861,.161,.997,h-1.78,h-2.088)
  return s.post
}

// Tall rows between poles have a simpler service run attached to the
// masonry, at least 4.6 m above the roadway after sag.
export function distribution(data,q,stores){
  const poles=[]
  for(const side of [-1,1]){
    const row=stores.filter(s=>s.angle*side>0&&!s.corner&&s.upper).sort((a,b)=>a.z-b.z)
    let previous,anchor
    for(const s of row){
      const {seed,angle,w}=s
      let mast
      if(!previous||s.z-previous.z>21.2){
        const sign=s.counter?.u<0?1:-1
        mast=post(data,q,s,sign)??post(data,q,s,-sign)
      }
      if(mast){
        poles.push(mast)
        if(previous&&mast.z-previous.z<35.75)mast.previous=previous
        previous=mast
      }
      if(!mast&&anchor&&s.z-anchor.z<7.57)continue
      const u=(seed%2?1:-1)*max(.52,w-.173)
      const [x,z]=position(face(s,0),u,.739)
      const y=s.y+min(5.927,s.h+2.173)
      const next=mast?{x:mast.x,z:mast.z,y:mast.y-1.462,mast:true}:{x,y,z,angle}
      if(anchor&&!(mast?.previous&&anchor.mast)&&abs(next.x-anchor.x)<2.92&&abs(next.z-anchor.z)<21.71){
        q.add('wires',{a:anchor,b:next,seed},anchor.x,anchor.z)
      }
      if(!mast)s.insulator={u,y:y-s.y}
      anchor=next
    }
  }
  for(const p of poles){
    if(p.angle<0)continue
    p.across=poles.find(b=>b.angle<0&&hypot(p.x-b.x,p.z-b.z)<23.27)
  }
}
