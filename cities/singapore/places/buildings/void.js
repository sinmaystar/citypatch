// The visible reinforced-concrete piers and lift enclosures are also the
// obstructions in the open ground floor. Keep this small independent map on
// the footprint, even when the detailed rendering tile is evicted.
const {min,max,abs,hypot}=Math
export class VoidDeck{
  obstacles=[]
  constructor(ceiling){this.ceiling=ceiling}
  add(x,z,ux,uz,width,depth){
    this.obstacles.push({x,z,ux,uz,w:width*.5,l:depth*.5})
  }
  push(pos,r){
    let hit=false
    for(const s of this.obstacles){
      const a=pos.x-s.x,b=pos.z-s.z
      if(abs(a)>s.w+s.l+r||abs(b)>s.w+s.l+r)continue
      const u=s.ux*a+s.uz*b,v=s.ux*b-s.uz*a
      let du=u-max(-s.w,min(s.w,u)),dv=v-max(-s.l,min(s.l,v))
      const d=hypot(du,dv)
      if(d>=r)continue
      if(d>1e-6){
        const scale=(r+.001-d)/d
        du*=scale;dv*=scale
      }else if(s.w-abs(u)<s.l-abs(v)){
        du=(u<0?-1:1)*(r+.001+s.w)-u;dv=0
      }else{
        dv=(v<0?-1:1)*(r+.001+s.l)-v;du=0
      }
      pos.x+=du*s.ux-dv*s.uz;pos.z+=du*s.uz+dv*s.ux
      hit=true
    }
    return hit
  }
  trace(o,d,len){
    let begin=0,end=len
    if(d.y>1e-8)end=min(end,(this.ceiling-o.y)/d.y)
    else if(d.y< -1e-8)begin=max(0,(this.ceiling-o.y)/d.y)
    else if(o.y>this.ceiling)return len
    if(end<begin)return len
    for(const s of this.obstacles){
      const a=o.x-s.x,b=o.z-s.z,u=a*s.ux+b*s.uz,v=b*s.ux-a*s.uz
      const du=d.x*s.ux+d.z*s.uz,dv=d.z*s.ux-d.x*s.uz
      let near=begin,far=end
      if(abs(du)<1e-8){if(abs(u)>s.w)continue}
      else{
        const left=(-s.w-u)/du,right=(s.w-u)/du
        near=max(near,min(left,right));far=min(far,max(left,right))
      }
      if(near>far)continue
      if(abs(dv)<1e-8){if(abs(v)>s.l)continue}
      else{
        const left=(-s.l-v)/dv,right=(s.l-v)/dv
        near=max(near,min(left,right));far=min(far,max(left,right))
      }
      if(near<=far&&near>.0001)len=min(len,near)
    }
    return len
  }
}
