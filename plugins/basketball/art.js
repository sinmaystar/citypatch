// The grooves are cut into the inflated carcass. Panel faces stay
// tactile even in the close-up view. No external textures are needed.
import * as T from 'three'
import {R} from './flight.js'
import {shadow} from '../../src/models/courts/shadows.js'
const {PI,floor,sin,cos,max,min,abs,sqrt,pow}=Math
const {smoothstep:S}=T.MathUtils
let material,geo
// Two circumferences and a single saddle divide the casing into eight
// panels. Project the gradient into the tangent plane so that the winding
// channel does not grow wider towards the seam crossings.
function channels(x,y,z){
   const k=1.436,f=k*(x*x-z*z),h=y-2*f
   return min(abs(z),abs(x),abs(y-f)/sqrt(max(.42,1+4*k*k*(x*x+z*z)-h*h)))
}
function leather(){
   const w=1024,h=512
   const height=new Uint8Array(w*h),pigment=new Uint8Array(w*h*4)
   let seed=557413
   const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
   for(let j=0;j<h;j++){
     const t=PI*((j+.5)/h-.5),y=sin(t),r=cos(t)
     const row=(j+.5)/3.347,n=max(1,Math.round(282*r))
     for(let i=0;i<w;i++){
        const section=(i+.5)/w,p=2*PI*section
        const x=-cos(p)*r,z=sin(p)*r
        const seam=channels(x,y,z)
        const line=S(seam,.013,.028)
        const u=section*n+(floor(row)%2)*.5+.023*sin(p*8+y*17)
        const a=u-floor(u)-.5,b=row-floor(row)-.5
        const d=max(0,.234-a*a-b*b)
        const stud=min(1,d*7.32)*S(d,.012,.13)
        const k=(i+j*w),v=k*4
        const on=x*z>0,light=.96+.061*random()+.019*sin(24*y+6*z)
        const plate=(on?1.012:.969)*light
        const valve=x*.444+y*.056+z*.894267
        const rubber=1-S(valve,.99913,.99954)
        const valley=1-S(valve,.99987,.999989)
        const base=line*rubber,rim=S(seam,.022,.054)
        const grain=plate*(.882+.162*stud)*base*(.774+.226*rim)
        pigment[v]=24*(1-base)*valley+176*grain
        pigment[v+1]=20*(1-base)*valley+(79+10*x*z)*grain
        pigment[v+2]=19*(1-base)*valley+38*grain
        pigment[v+3]=255
        height[k]=min(255,valley*(15+line*67)+base*(24+114*stud+22*random()))
     }
   }
   function map(data,fmt,srgb){
     const img=new T.DataTexture(data,w,h,fmt)
     if(srgb)img.colorSpace=T.SRGBColorSpace
     img.wrapS=T.RepeatWrapping;img.magFilter=T.LinearFilter;img.generateMipmaps=true
     img.minFilter=T.LinearMipmapLinearFilter;img.anisotropy=4;img.needsUpdate=true
     return img
   }
   return new T.MeshStandardMaterial({map:map(pigment,T.RGBAFormat,true),
      roughness:.661,metalness:0,bumpScale:.000921,bumpMap:map(height,T.RedFormat)})
}
function casing(){
   const g=new T.SphereGeometry(R,144,104)
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
      const x=p.getX(i)/R,y=p.getY(i)/R,z=p.getZ(i)/R
      const t=channels(x,y,z)
      const r=R-.00152*(1-S(t,.009,.048))
      p.setXYZ(i,x*r,y*r,z*r)
   }
   g.computeVertexNormals()
   return g
}
export function outdoorBall(root){
   material??=leather();geo??=casing()
   const m=new T.Mesh(geo,material)
   m.name='Outdoor ball • 7';m.castShadow=m.receiveShadow=true;m.frustumCulled=false
   root.add(m)
   const a=shadow(root,'Basketball • ground contact',.223,.668)
   return {mesh:m,draw(b){
      m.position.copy(b.p);m.quaternion.copy(b.q)
      const h=max(0,b.p.y-R)
      a.position.set(b.p.x,.018,b.p.z)
      a.material.opacity=.51/(1+h*4.153)
      a.scale.setScalar(.174+.271*sqrt(h))
   }}
}

