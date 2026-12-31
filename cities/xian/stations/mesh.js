import {Shell} from '../blocks/mesh.js'
import {METAL,TYPE,GARAGE} from './finishes.js'
import signs from './signs.json' with {type:'json'}

const numbers=Array.from({length:34},(_,i)=>String(i+1))
export const labels=[...numbers,'A','B',...Object.keys(signs)]
const {abs,hypot,cos,sin,PI}=Math
const slot=new Map(labels.map((k,i)=>[k,i]))

// Allow a cell for each Han character. The sign atlas fits 49 px
// type in a 62 px line, with room here for the inter-character gap.
export function textWidth(key,h){
  return .86*h*signs[key].length
}

// Shared vertex format with the neighbourhood renderer. Carry the
// station frame through the last write so no mesh needs its own matrix.
export class Fabric extends Shell{
  constructor(site,level){
    super()
    this.site=site
    this.level=level
    this.detail=level>=1
    this.close=level>=2
  }
  vertex(x,y,z,nx,ny,nz,kind,color,u,v){
    const s=this.site
    super.vertex(s.x+s.c*x-s.s*z,s.y+y,s.z+s.c*z+s.s*x,
      s.c*nx-s.s*nz,ny,s.c*nz+s.s*nx,kind,color,u,v)
  }
  slab(x,z,w,d,lo,hi,rgb,kind=METAL){
    const a=x-w/2,b=x+w/2,f=z+d/2,t=z-d/2
    const A=[a,lo,f],B=[b,lo,f],C=[b,lo,t],D=[a,lo,t]
    const E=[a,hi,f],F=[b,hi,f],G=[b,hi,t],H=[a,hi,t]
    this.face(A,B,F,E,kind,rgb)
    this.face(B,C,G,F,kind,rgb)
    this.face(C,D,H,G,kind,rgb)
    this.face(D,A,E,H,kind,rgb)
    this.face(E,F,G,H,kind,rgb)
    if(lo>.24)this.face(A,D,C,B,kind,rgb)
  }
  flat(x,z,w,d,y,rgb,kind=METAL){
    const a=x-w/2,b=x+w/2,f=z+d/2,t=z-d/2
    this.face([a,y,f],[b,y,f],[b,y,t],[a,y,t],kind,rgb)
  }
  // +1 faces the south plaza, +2 the east side of the tracks.
  facing(x,z,w,lo,hi,side,rgb,kind=METAL,word){
    const c=abs(side)===1?side:0,s=c?0:-side/2
    const edge={x,z,c,s}
    if(word!=null){
      const u=2*slot.get(String(word))
      super.panel(edge,-w/2,w/2,lo,hi,0,TYPE,rgb,u+1,1,u)
    }
    else super.panel(edge,-w/2,w/2,lo,hi,0,kind,rgb)
  }
  caption(edge,a,b,y,h,offset,word){
    const u=2*slot.get(word)
    super.panel(edge,a,b,y,h,offset,TYPE,0xf2e8cf,u+1,1,u)
  }
  wall(edge,w,y,h,floors){
    super.panel(edge,0,w,y,h,0,GARAGE,0xbcb7a9,w/8,floors,0,y*floors/h)
  }
  type(word,x,z,w,y,h,side=1,rgb=0xf4f3e6){
    this.facing(x,z,w,y-h/2,y+h/2,side,rgb,TYPE,word)
  }
  beam(a,b,width,rgb,kind=METAL,depth=width){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const d=hypot(dx,dz),len=hypot(d,dy)
    const c=d?dz/d:1,s=d?-dx/d:0
    const point=(p,w,h)=>[p[0]+c*w+s*h*dy/len,p[1]+h*d/len,p[2]+s*w-c*h*dy/len]
    const u=width/2,v=depth/2
    const a0=point(a,-u,-v),a1=point(a,u,-v),a2=point(a,u,v),a3=point(a,-u,v)
    const b0=point(b,-u,-v),b1=point(b,u,-v),b2=point(b,u,v),b3=point(b,-u,v)
    this.face(a0,a1,b1,b0,kind,rgb)
    this.face(a1,a2,b2,b1,kind,rgb)
    if(width<.065||width<=.19&&!this.close)return
    this.face(a2,a3,b3,b2,kind,rgb)
    this.face(a3,a0,b0,b3,kind,rgb)
    if(this.close&&width>.26){
      this.face(a3,a2,a1,a0,kind,rgb)
      this.face(b0,b1,b2,b3,kind,rgb)
    }
  }
  post(x,z,lo,hi,r,rgb,kind=METAL,top=r){
    const count=this.close?r<.28?6:10:this.detail?6:4
    let a=[x+r,lo,z],b=[x+top,hi,z]
    for(let i=1;i<=count;i++){
      const u=cos(i*2*PI/count),v=sin(i*2*PI/count)
      const p=[x+r*u,lo,z+r*v],q=[x+top*u,hi,z+top*v]
      this.face(a,b,q,p,kind,rgb)
      a=p;b=q
    }
  }
}
