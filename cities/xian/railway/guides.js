import {depth} from './pairs.js'

const {ceil}=Math

// Steel webs and a rubber running surface. The centre is open between
// the cross ties. Both tracks have their own girders, even on a curve.
export function shuttle(k,span,f,level){
  const {at,ribbon,a,b,phase,offset}=span
  const [x,,z]=at(a,0),[u,,v]=at(b,0)
  const start=depth(f,x,z),end=depth(f,u,v)
  const low=t=>-start+(start-end)*(t-a)/(b-a)
  function lower(tint,side,y,out,d){
    k.face(tint,at(a,side,y-start),at(b,side,y-end),at(b,out,d-end),at(a,out,d-start))
  }
  for(const s of [-1,1]){
    const c=.61*s,edge=c+.165*s,inner=c-.165*s
    k.track(offset+a,offset+b,2*s,0,.33)
    ribbon(0x17191e,inner,.097,edge,.097)
    k.plate(offset+a,offset+b,start,end,s)
    k.face(0xd8d4c8,at(a,edge,.095),at(b,edge,.095),at(b,edge,-end),at(a,edge,-start))
    k.track(offset+a,offset+b,3*s,start,-.095,end)
    k.face(0x9b9b94,at(a,inner,-start),at(b,inner,-end),at(b,inner,.095),at(a,inner,.095))
    lower(0x55595b,edge,0,inner,0)
    if(level<1)continue
    ribbon(0x56585c,c+.137*s,.105,c+.169*s,.105)
    ribbon(0x929794,edge,.082,edge+.029*s,.082)
    ribbon(0x272931,edge+.029*s,.082,edge+.029*s,-.025)
    const v=edge+.152*s
    ribbon(0x343942,edge+.029*s,-.025,v,-.028)
    ribbon(0x34363d,v,-.027,v,-.104)
    ribbon(0x303134,edge,-.101,v,-.104)
    ribbon(0x57585a,v,-.693,v,-.729)
    ribbon(0x8e908e,edge,-.693,v,-.693)
    lower(0x505358,v,.046,v,-.013)
    lower(0x888983,edge,.046,v,.046)
    for(let t=phase(1);t<b;t++){
      k.face(0x9d9e9b,at(t,edge,-.095),at(t,v,-.095),
        at(t,v,low(t)+.044),at(t,edge,low(t)+.044))
      if(level>1){
        const back=t+.026
        k.face(0xd1d0c7,at(t,v,-.104),at(back,v,-.104),
          at(back,v,low(back)+.044),at(t,v,low(t)+.044))
      }
    }
    if(level===2){
      for(let t=phase(9);t<b;t+=9){
        const r=inner-.019*s
        const patch=(x,w,y,h,side,p)=>k.face(p,at(x,side,y),at(x+w,side,y),at(x+w,side,y+h),at(x,side,y+h))
        patch(t-.116,.232,-.412,.374,r,0x585956)
        patch(t-.099,.198,-.393,.349,r-.006*s,0x979991)
        for(let j=0;j<4;j++)patch(t-.054,.108,-.354+j*.082,.029,r-.022*s,0x464744)
      }
      ribbon(0x8a8a80,inner,-.205,inner-.036*s,-.211)
      ribbon(0x555857,inner-.036*s,-.211,inner-.036*s,-.359)
    }
  }
  // A narrow maintenance channel with a rim along the inner rail.
  k.track(offset+a,offset+b,4,0,.307)
  ribbon(0x797976,-.448,-.432,-.141,-.432)
  ribbon(0x777978,-.141,-.432,-.141,-.276)
  ribbon(0xa69f90,-.141,-.276,-.195,-.276)
  for(let t=phase(level?2:4);t<b;t+=level?2:4){
    const deck=t+.18
    k.face(0x252832,at(t,-.46,-.46),at(deck,-.46,-.46),at(deck,.46,-.46),at(t,.46,-.46))
    if(!level)continue
    for(const u of [t,deck]){
      k.face(0x303237,at(u,-.456,-.46),at(u,.456,-.46),at(u,.456,-.591),at(u,-.456,-.591))
    }
    k.face(0x383939,at(t,-.46,-.591),at(deck,-.46,-.591),at(deck,.46,-.591),at(t,.46,-.591))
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
  return {at:point,ribbon,phase,a,b,offset}
}
