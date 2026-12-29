import {ShapeUtils,Vector2} from 'three'
import {Shell} from '../blocks/mesh.js'
import {keys,TEXT,METAL} from './material.js'
import {floor,point} from './terminals.js'

const {hypot,PI,sin,cos}=Math

export class Pier extends Shell{
  constructor(level){
    super()
    this.level=level
  }
  p([u,y,v]){
    const [x,z]=point(u,v)
    return [x,y+floor,z]
  }
  quad(type,tint,a,b,c,d,w=1,h=1){
    this.face(this.p(a),this.p(b),this.p(c),d?this.p(d):null,type,tint,w,h)
  }
  cap(type,tint,ring,y){
    const path=ring.map(([x,z])=>new Vector2(x,z))
    for(const [a,b,c] of ShapeUtils.triangulateShape(path,[])){
      const pt=i=>[ring[i][0],y,ring[i][1]]
      this.quad(type,tint,pt(c),pt(b),pt(a),null)
    }
  }
  wall(type,tint,u,v,s,t,y,top,w=hypot(u-s,v-t),h=top-y){
    this.quad(type,tint,[u,y,v],[s,y,t],[s,top,t],[u,top,v],w,h)
  }
  slab(type,tint,l,t,r,b,y){
    this.quad(type,tint,[l,y,b],[r,y,b],[r,y,t],[l,y,t],r-l,b-t)
  }
  cube(type,tint,u,y,v,w,h,d){
    const l=u-w/2,r=u+w/2,t=v-d/2,b=v+d/2,top=y+h
    this.slab(type,tint,l,t,r,b,top)
    this.slab(type,tint,l,t,r,b,y)
    this.wall(type,tint,l,b,r,b,y,top)
    this.wall(type,tint,r,t,l,t,y,top)
    this.wall(type,tint,l,t,l,b,y,top)
    this.wall(type,tint,r,b,r,t,y,top)
  }
  label(key,u,y,v,width,height,tint=0xffefcf,face=1){
    const [x,z]=point(u,v)
    const [i,j]=face===1?point(u,v-1):face===-1?point(u,v+1):face===2?point(u+1,v):point(u-1,v)
    this.sign({x,z,c:i-x,s:j-z},-width/2,width/2,floor+y,floor+y+height,0,TEXT,tint,keys.indexOf(key))
  }
  beam(tint,a,b,r,s=r,type=METAL,n=6){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const length=hypot(x,y,z),horizontal=hypot(x,z)
    if(length<.01)return
    const u=horizontal?z/horizontal:1,v=horizontal?-x/horizontal:0
    let l,h
    for(let i=0;i<=n;i++){
      const angle=2*PI*i/n,c=cos(angle),t=sin(angle)
      const dx=c*u+t*v*y/length,dy=t*horizontal/length,dz=c*v-t*u*y/length
      const low=[a[0]+dx*r,a[1]+dy*r,a[2]+dz*r]
      const high=[b[0]+dx*s,b[1]+dy*s,b[2]+dz*s]
      if(i)this.quad(type,tint,l,low,high,h)
      l=low
      h=high
    }
  }
}
