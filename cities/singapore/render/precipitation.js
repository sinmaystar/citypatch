import * as T from 'three'
import {weatherUniforms} from './weather.js'
import {underCover} from '../world/shelter.js'
// Camera-centred periods are integer multiples of the world grid. A drop
// never changes its seed or direction when the eye turns or crosses a cell.
export function precipitation(g,fields){
 const sg=g.sg,eye=new T.Vector3()
 const amount=16384,points=new Float32Array(amount*4)
 let n=215875
 for(let i=0;i<points.length;i++)points[i]=(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296
 const geometry=new T.InstancedBufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
 geometry.setIndex([0,1,2,1,3,2])
 geometry.setAttribute('shower',new T.InstancedBufferAttribute(points,4))
 geometry.instanceCount=amount
 const material=new T.ShaderMaterial({
  uniforms:{...fields,...weatherUniforms(sg),eye:{value:eye},screenHeight:{value:960}},
  transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  vertexShader:`
   uniform float sgTime,sgRain,screenHeight;
   uniform vec3 eye;
   attribute vec4 shower;
   varying vec4 streak;
   ${underCover}
   void main(){
     float w=shower.w;
     float diameter=9.+51.*smoothstep(.12,.766,w);
     vec3 cube=vec3(diameter,25.,diameter);
     float d=fract(shower.y*824.618);
     vec3 speed=vec3(-1.68-w*1.19,-6.08-3.86*d,.64+.097*w);
     float tick=sgTime+.002*shower.z;
     vec3 centre=(fract(shower.xyz+(speed*tick-eye)/cube+.5)-.5)*cube+eye;
     float r=length(centre-eye);
     float drift=rainCeiling(centre.xz);
     float progress=smoothstep(drift-.06,drift+.22,centre.y)*smoothstep(.0,.48,centre.y);
     progress*=1.-smoothstep(8.17,12.46,abs(centre.y-eye.y));
     progress*=smoothstep(.775,2.33,r)*(1.-smoothstep(.337,.477,r/diameter));
     progress*=smoothstep(w-.27,w+.281,sgRain*1.35);
     if(progress<.01||cameraPosition.y<.0){gl_Position=vec4(2.,2.,2.,1.);streak=vec4(0.);return;}
     vec4 q=viewMatrix*vec4(centre,1.);
     vec3 tangent=mat3(viewMatrix)*speed;
     vec2 across=normalize(vec2(-tangent.y,tangent.x)+.0001);
     float pixel=max(.0001,-q.z*2./(screenHeight*projectionMatrix[1].y));
     float diameterM=.00128+.00262*d;
     float width=max(diameterM,pixel*.707);
     q.xyz+=tangent*(.0067+.006*d)*position.y;
     q.xy+=width*across*position.x;
     float intensity=progress*(.089+.161*d)*(.189+.811*diameterM/width);
     streak=vec4(position.xy,intensity,r);
     gl_Position=projectionMatrix*q;
   }`,
  fragmentShader:`
   varying vec4 streak;
   uniform float sgNight,sgRain;
   void main(){
     float a=(1.-streak.x*streak.x)*(1.-streak.y*streak.y);
     vec3 light=mix(vec3(.787,.867,.941),vec3(.407,.511,.711),sgNight);
     gl_FragColor=vec4(light,clamp(a*streak.z*sgRain*1.19,.0,.36));
     #include <colorspace_fragment>
   }`
 })
 const drops=new T.Mesh(geometry,material)
 drops.name='Weather • rain';drops.frustumCulled=false;drops.renderOrder=8
 g.scene.add(drops)
 return ()=>{
    const wet=sg.weather?.rain||0
    drops.visible=wet>.004&&g.camera.position.y<1480&&g.plugins?.current?.weatherEffects!==false
    if(!drops.visible)return
    eye.copy(g.camera.position)
    material.uniforms.screenHeight.value=g.renderer.domElement.height
    geometry.instanceCount=Math.round(amount*(.55+.45*wet))
 }
}
