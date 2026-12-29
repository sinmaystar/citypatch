// Static road furniture is batched by tile. Distances and sections are metres.
import * as T from 'three'
import {surveyNormals,surveyBounds} from './buffer.js'
const {sin,cos,PI,abs,sqrt}=Math
import {tau,mix,random} from '../../engine/sampling.js'
export {tau,mix,random}
export function hash(x,z,c=0){
  let h=(Math.imul(Math.round(x*8),1877645111)^Math.imul(Math.round(z*8),135791357)^c)>>>0
  h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b)
  return ((h^h>>>16)>>>0)/4294967296
}
const colors=new Map()
export function rgb(c){
  if(typeof c!=='number')return c
  let a=colors.get(c)
  if(!a){a=new T.Color(c);colors.set(c,a)}
  return a
}
export function mesh(root,name,g,material,cast=false,receive=true){
  const obj=new T.Mesh(g,material)
  obj.name=name;obj.castShadow=cast;obj.receiveShadow=receive
  root.add(obj);return obj
}

const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export class CityKit{
  p=[];c=[];ix=[]
  face(color,a,b,c,d,shade=1){
    const n=this.p.length/3
    this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
    this.ix.push(n,n+1,n+2)
    if(d){this.p.push(d[0],d[1],d[2]);this.ix.push(n,n+2,n+3)}
    const v=rgb(color),r=v.r*shade,g=v.g*shade,u=v.b*shade
    const m=d?4:3
    for(let j=0;j<m;j++)this.c.push(r,g,u)
  }
  // Local X points to the right of the way, Z in the direction of travel.
  box(color,x,y,z,w,h,d,yaw=0){
    const ca=cos(yaw),sa=sin(yaw),dx=.5*w*ca,dz=.5*w*sa,fx=.5*d*sa,fz=-.5*d*ca
    const hi=y+h*.5,lo=y-h*.5
    const a=[x-dx-fx,lo,z-dz-fz],b=[x+dx-fx,lo,z+dz-fz],c=[x+dx+fx,lo,z+dz+fz],e=[x-dx+fx,lo,z-dz+fz]
    const A=[a[0],hi,a[2]],B=[b[0],hi,b[2]],C=[c[0],hi,c[2]],D=[e[0],hi,e[2]]
    this.face(color,A,B,C,D)
    this.face(color,a,b,B,A,.91);this.face(color,b,c,C,B,.86)
    this.face(color,c,e,D,C,.91);this.face(color,e,a,A,D,.86)
    this.face(color,e,c,b,a,.67)
  }
  rod(color,a,b,r,R=r,n=5){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const len=sqrt(x*x+y*y+z*z),side=sqrt(x*x+z*z)
    if(len<.0001)return
    const u=side?z/side:1,v=side?-x/side:0
    let low,high
    for(let i=0;i<=n;i++){
      const k=i*tau/n,s=sin(k),c=cos(k)
      const dx=c*u+s*v*y/len,dy=s*side/len,dz=c*v-s*u*y/len
      const A=[a[0]+r*dx,a[1]+r*dy,a[2]+r*dz],B=[b[0]+R*dx,b[1]+R*dy,b[2]+R*dz]
      if(i)this.face(color,low,A,B,high)
      low=A;high=B
    }
  }
  put(root,name,shade=true,material=mat){
    if(!this.p.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    g.setIndex(this.ix);surveyNormals(g);surveyBounds(g)
    return mesh(root,name,g,material,shade)
  }
}
// Walking along the complete polyline avoids clusters of lights and trees
// around short S bends. Seed from world coordinates to keep streaming stable.
export function cadence(f,spacing,action,phase=.5){
  const a=f.pts
  let s=spacing*phase,at=0
  for(let i=2;i<a.length;i+=2){
    const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z,d=Math.hypot(dx,dz)
    if(!d)continue
    while(s<d){action(x+s*dx/d,z+s*dz/d,-dz/d,dx/d,at++);s+=spacing}
    s-=d
  }
}
