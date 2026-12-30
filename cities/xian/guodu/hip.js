import {offset} from './campus.js'

const {abs,max,sin,cos}=Math

// A curved hip reduces to a line at the ridge. Keep the gentle kick of
// each eave on the collision surface as well as on the tiled surface.
export function roofHeight(roof,x,z){
  const {w,d,y,h,ridge}=roof
  const u=abs(x),v=abs(z)
  const t=max(0,1-max((u-ridge*.5)/((w-ridge)*.5),v/(d*.5)))
  return y+h*(t**1.32+.134*(4*u*v/(w*d))**4.8)
}

export function hip(q,s,u,v,w,d,y,h,ridge){
  const roof={u,v,w,d,y,h,ridge}
  s.hips.push(roof)
  const a=offset(s,u,v),c=cos(a.angle),b=sin(a.angle)
  const f=q.block(s,u,v,w,d,y+h+.27,y-.61)
  f.roofY=(x,z)=>{
    const dx=x-a.x,dz=z-a.z
    return s.y+roofHeight(roof,c*dx+b*dz,c*dz-b*dx)
  }
}
