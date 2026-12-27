import {bakeLighting} from '../render/grounding.js'
import * as T from 'three'
import {dist,clamp} from '../../../src/engine/math.js'

// Single instanced batch, soft elliptical occlusion. The local tangent
// keeps the contact patch against sloping road, sand and ship deck.
export function contacts(g){
 bakeLighting(g.scene)
 const material=new T.ShaderMaterial({
  depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`varying vec2 local; varying float opacity;
  void main(){
    local=(uv-.5)*2.;
    opacity=instanceColor.r;
    gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 local; varying float opacity;
  void main(){float r=dot(local,local);if(r>1.)discard;
    gl_FragColor=vec4(.012,.023,.058,opacity*pow(1.-r,2.4));
    #include <colorspace_fragment>
  }`
 })
 const shade=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),material,70)
 shade.frustumCulled=false;shade.renderOrder=2
 g.scene.add(shade)
 const item=new T.Object3D(),color=new T.Color()
 let n=0
 function stamp(p,r,w,yaw,alpha){
   if(n>=70||dist(p,g.p)>69)return
   const ground=(x,z)=>g.space.ground(p.x+x,p.z+z,p.y+.24)
   let y=ground(0,0),gap=p.y-y
   if(gap>4||y<-.1)return
   let dx=clamp(ground(.5,0)-ground(-.5,0),-.47,.47)
   let dz=clamp(ground(0,.5)-ground(0,-.5),-.47,.47)
   item.position.set(p.x,y+.024,p.z)
   item.rotation.set(-Math.atan(dz),-yaw,Math.atan(dx),'ZXY')
   item.scale.set(r,1,w);item.updateMatrix()
   shade.setMatrixAt(n,item.matrix);shade.setColorAt(n++,color.setRGB(alpha*clamp(1-gap*.25,0,1),0,0))
 }
 return ()=>{
   n=0
   if(!g.mount&&!g.swim)stamp(g.p,.84,.74,g.face,.54)
   for(const v of g.vehicles){
     if(!v.spec)continue
     const {width,length}=v.spec
     stamp(v.p,width*.95,length*.83,v.yaw,.76)
   }
   shade.count=n;shade.instanceMatrix.needsUpdate=true
   if(n)shade.instanceColor.needsUpdate=true
 }
}
