import {installDisplays} from './displays.js'
import {circle} from './roundabout.js'

const {sin,cos,abs,min,max,hypot,PI}=Math
const {x:cx,z:cz}=circle

export function servicePath(a){
  const x=cos(a),z=sin(a)
  return x>0&&abs(z)<sin(PI/48)||abs(x)<sin(z<0?PI/16:PI/48)
}

export function flowerEdge(a){
  const c=cos(a),s=sin(a)
  const inner=(23.51-.748*cos(4*a))/(c**4+s**4)**.25
  const outer=39.82+.136*cos(4*a)+.057*sin(12*a)
  return [inner,outer]
}

export function bedHeight(radius){
  return .437+max(0,40-radius)*.043
}

// The two low clipped hedges and the flower bed are separated by a
// lamp channel. Leave a wider approach for the steps on the north face.
export function garden(data){
  const base=data.grade(cx,cz)
  installDisplays(data,base)
  const point=(a,r)=>[cx+cos(a)*r,cz+sin(a)*r]
  const surface=(x,z)=>base+bedHeight(hypot(x-cx,z-cz))
  for(let i=0;i<96;i++){
    const a=i*PI/48,b=(i+1)*PI/48
    if(servicePath((a+b)/2))continue
    const [u,r]=flowerEdge(a),[v,s]=flowerEdge(b)
    const strip=(l,m,p,q,h)=>data.obstacle([
      ...point(a,l),...point(b,m),...point(b,q),...point(a,p)
    ],base+.137,h-.137)
    strip(u,v,r,s,1.23).roofY=surface
    strip(40.57,40.57,42.17,42.17,.676)
    strip(44.01,44.01,45.49,45.49,.443)
  }
}
