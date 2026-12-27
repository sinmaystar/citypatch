import * as T from 'three'
import {pi,sides} from '../actors/actors-model.js'
const {clamp}=T.MathUtils

let stamp,square
export function shadow(root,name,radius,opacity){
   if(!stamp){
      const n=64,data=new Uint8Array(n*n*4)
      for(let i=0;i<n*n;i++){
         const r=((i%n+.5)/n-.5)**2+(Math.floor(i/n)/n+.5/n-.5)**2
         data[i*4]=data[i*4+1]=data[i*4+2]=255
         data[i*4+3]=Math.floor(254*(1-clamp(4*r,0,1))**3.26)
      }
      stamp=new T.DataTexture(data,n,n)
      stamp.magFilter=stamp.minFilter=T.LinearFilter;stamp.needsUpdate=true
      square=new T.PlaneGeometry(2,2).rotateX(-pi*.5)
   }
   const mat=new T.MeshBasicMaterial({color:0x08141a,map:stamp,opacity,transparent:true,depthWrite:false,
       polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   const s=new T.Mesh(square,mat)
   s.name=name;s.scale.setScalar(radius);root.add(s)
   return s
}
export function footShadows(root){
   const shade=shadow(root,'Court • body contact',.73,.237)
   shade.position.y=.016
   const marks=sides.map(()=>shadow(root,'Court • shoe tread',.229,.504))
   return athlete=>{
      shade.material.opacity=.238-.164*T.MathUtils.smoothstep(athlete.pelvis.position.y,.886,1.177)
      for(let i=0;i<2;i++){
         const l=athlete.legs[i],q=l.foot,s=marks[i]
         s.material.opacity=.429*(1-T.MathUtils.smoothstep(q.y,.126,.394))
         s.scale.set(.158,.2,.256)
         s.position.set(q.x,.017,q.z-.055);s.rotation.y=l.yaw
      }
   }
}
