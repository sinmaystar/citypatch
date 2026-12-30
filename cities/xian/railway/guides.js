import {depth} from './pairs.js'

const {ceil}=Math

// Steel webs and a rubber running surface. The centre is open between
// the cross ties. Both tracks have their own girders, even on a curve.
export function shuttle(k,span,f,level){
  const {at,ribbon,b,phase}=span
  const low=-depth(f)
  for(const s of [-1,1]){
    const c=.61*s,edge=c+.165*s,inner=c-.165*s
    ribbon(0x302f32,inner,.097,edge,.097)
    ribbon(0x9f9f99,edge,.095,edge,low)
    ribbon(0x6d706c,inner,low,inner,.095)
    ribbon(0x575e5f,edge,low,inner,low)
    if(level<1)continue
    ribbon(0x4c5157,c+.116*s,.105,c+.169*s,.105)
    ribbon(0x8d9395,edge,.082,edge+.029*s,.082)
    ribbon(0x474c51,edge+.029*s,.082,edge+.029*s,-.025)
    const v=edge+.061*s
    ribbon(0x676e73,v,-.397,v,-.462)
    ribbon(0x92999b,edge,-.397,v,-.397)
    ribbon(0x62696b,v,low+.046,v,low-.013)
    ribbon(0x9a9b92,edge,low+.046,v,low+.046)
    for(let t=phase(.954);t<b;t+=.954){
      k.face(0xa2a49f,at(t,edge,-.022),at(t,v,-.022),
        at(t,v,low+.044),at(t,edge,low+.044))
      if(level>1){
        k.face(0xb2b2ab,at(t,v,-.022),at(t+.034,v,-.022),
          at(t+.034,v,low+.044),at(t,v,low+.044))
      }
    }
    if(level===2){
      ribbon(0xb6b6aa,c,.103,c+.06*s,.103)
      ribbon(0x4e534f,inner,-.205,inner-.036*s,-.211)
      ribbon(0x767b72,inner-.036*s,-.211,inner-.036*s,-.359)
    }
  }
  for(let t=phase(level?1.908:3.816);t<b;t+=level?1.908:3.816){
    const deck=t+.22
    k.face(0x636965,at(t,-.46,-.24),at(deck,-.46,-.24),at(deck,.46,-.24),at(t,.46,-.24))
    if(!level)continue
    for(const u of [t,deck]){
      k.face(0x545953,at(u,-.456,-.24),at(u,.456,-.24),at(u,.456,-.561),at(u,-.456,-.561))
    }
    k.face(0x414747,at(t,-.46,-.561),at(deck,-.46,-.561),at(deck,.46,-.561),at(t,.46,-.561))
  }
}

// The survey maps the whole deck. Wheel contact and the much narrower
// guideway are drawn relative to its centre line. Four section points
// keep the mitre at each end without querying the terrain for every rib.
export function segment(k,at,a,b,offset){
  const left=at(a,-1),right=at(a,1),end=at(b,-1),far=at(b,1)
  const lerp=(p,q,t)=>p+(q-p)*t
  function point(u,v,h=0){
    const t=(u-a)/(b-a),s=.5*(v+1)
    const coord=i=>lerp(lerp(left[i],right[i],s),lerp(end[i],far[i],s),t)
    return [coord(0),coord(1)+h,coord(2)]
  }
  function ribbon(colour,v,y,w,z){
    k.face(colour,point(a,v,y),point(b,v,y),point(b,w,z),point(a,w,z))
  }
  function phase(d){
    return ceil((offset+a)/d)*d-offset
  }
  return {at:point,ribbon,phase,a,b}
}
