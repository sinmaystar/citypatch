// Real, off-axis planar reflections from the other side of Campbell Lane.
// The virtual camera's near plane IS the facade. This clips the galleries
// out of the reflection without an oblique depth transform and keeps
// the rising edges of shophouses in register as the player walks by.
import * as T from 'three'
import {weatherUniforms} from '../../render/weather.js'
const {max,min}=Math
export function laneGlazing(root,sg,[x,z,y,c,s]){
 const a=-19.33,b=16.947,lo=4.532,hi=18.731
 const direct={value:0},image={value:null}
 const glass=new T.ShaderMaterial({
    uniforms:{...weatherUniforms(sg),direct,image},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec3 ray;
      varying vec2 pane;
      void main(){
        vec4 pos=modelMatrix*vec4(position,1.);
        ray=pos.xyz-cameraPosition;
        pane=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D image;
      uniform float sgNight,sgDay,sgDusk,direct,sgRain;
      uniform vec3 sgAir,sgZenith;
      varying vec3 ray;
      varying vec2 pane;
      void main(){
        vec3 n=normalize(ray);
        vec2 p=pane;
        float outer=step(4.513,p.y);
        float angle=abs(dot(n.xz,vec2(-.545484,.837819)));
        float F=pow(max(.0,1.-angle),3.715);
        vec2 id=floor(vec2((p.x+15.715)/4.3475,(p.y-5.55)/2.));
        vec2 uv=vec2((16.947-p.x)/36.277,(p.y-4.532)/14.199);
        float err=fract(dot(id,vec2(.7735,.4812)))-.5;
        // Non-planarity of the insulated panels and gasket compression.
        vec2 bend=sin(vec2(1.445*p.x,3.14159*(p.y-5.55)))*vec2(.00059,.00114);
        uv+=bend+err*vec2(.00117,.00211);
        vec3 sky=mix(sgAir,sgZenith,smoothstep(-.12,.77,n.y));
        vec3 lit=mix(vec3(.026,.043,.049)*(.14+.86*sgDay),sky,smoothstep(-.073,.27,n.y));
        vec3 r=mix(lit,texture2D(image,clamp(uv,vec2(.002),vec2(.998))).rgb,direct*outer);
        vec3 tint=vec3(.757,.878,.953)+err*vec3(.019,.036,.038);
        vec3 outgoingLight=tint*(r*.891+.003);
        float weight=mix(.071+.14*F,.175+.484*sgDay+.347*F,outer);
        if(!gl_FrontFacing)weight=.043+.199*F+.04*sgRain;
        gl_FragColor=vec4(outgoingLight,clamp(weight,.024,.932));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 })
 glass.name='Campbell Lane • silvered vision glass'
 // Position axes are u, height, b. All quads face out to the lane.
 const vertices=[],tri=[]
 function quad(l,r,bottom,top,v){
    const i=vertices.length/3
    vertices.push(l,bottom,v,r,bottom,v,r,top,v,l,top,v)
    tri.push(i,i+1,i+2,i+2,i+3,i)
 }
 quad(a,b,lo,hi,.031)
 for(const [l,r,v] of [[-19.42,-12.055,-2.13],[-10.59,16.982,-2.13],[16.989,18.19,-2.34],[20.434,21.996,-2.34]])quad(l,r,.914,4.29,v)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(tri)
 const skin=new T.Mesh(g,glass)
 skin.name=glass.name
 skin.position.set(x,y,z);skin.rotation.y=Math.atan2(s,c);skin.renderOrder=2
 root.add(skin)
 const A=new T.Vector3(x+.031*s,y,z+.031*c)
 const N=new T.Vector3(s,0,c),U=new T.Vector3(c,0,-s)
 const camera=new T.PerspectiveCamera(64,2,.2,1292)
 const p=new T.Vector3(),q=new T.Vector3(),frustum=new T.Frustum(),proj=new T.Matrix4()
 const sphere=new T.Sphere(A.clone().add(new T.Vector3(0,11.62,0)),19.646)
 let target
 sg.campbellGlass=(game,renderer)=>{
   image.value=null;direct.value=0
   const eyes=game.camera.position
   if(!(skin.visible=A.distanceToSquared(eyes)<530*530))return
   if(!game.save.quality||A.distanceToSquared(eyes)>145*145)return
   p.subVectors(eyes,A)
   const dist=p.dot(N)
   if(dist<.51)return
   game.camera.updateMatrixWorld(true)
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(game.camera.projectionMatrix,game.camera.matrixWorldInverse))
   if(!frustum.intersectsSphere(sphere))return
   if(!target){
     target=new T.WebGLRenderTarget(848,348,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
     target.texture.name='Campbell Lane • reflected roofs'
   }
   const u=U.dot(p),z0=p.y
   camera.position.copy(eyes).addScaledVector(N,-2*dist)
   camera.lookAt(q.copy(camera.position).add(N));camera.updateMatrixWorld()
   const near=dist+.054,k=near/dist
   camera.near=near
   camera.projectionMatrix.makePerspective((u-b)*k,(u-a)*k,(hi-z0)*k,(lo-z0)*k,near,camera.far)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,dirty=renderer.shadowMap.needsUpdate
   renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
   skin.visible=false
   try{
      renderer.setRenderTarget(target)
      renderer.render(game.scene,camera)
      image.value=target.texture;direct.value=min(1,max(0,(145-A.distanceTo(eyes))*.034),max(0,(dist-.51)*.64))
   }finally{
      renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=dirty
      renderer.setRenderTarget(prev)
      skin.visible=true
   }
 }
}

