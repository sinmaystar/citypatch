// Small opal lenses, read from the actual Blender chandelier and walkway
// meshes. Retain the apparent source when the housing drops out of the LOD.
// The transparent disc only scatters the inner few pixels. Depth tests stop
// the entire halo when a wall, tree, railing or person covers the source.
import * as T from 'three'
import {weatherUniforms} from '../render/weather.js'
function centres({geometry:g}){
 const {surface,position}=g.attributes,groups=[]
 const q=new T.Vector3()
 for(let i=0;i<surface.count;i++){
   if(surface.getX(i)!==7)continue
   q.fromBufferAttribute(position,i)
   if(q.y>4.8)continue
   let group=groups.find(b=>q.distanceToSquared(b.seed)<.25)
   if(!group){group={seed:q.clone(),box:new T.Box3()};groups.push(group)}
   group.box.expandByPoint(q)
 }
 return groups.map(b=>b.box.getCenter(new T.Vector3()))
}
export function quayLight(site,sg){
 const bulbs=[]
 for(const mesh of site.children){
   if(!mesh.isMesh||!mesh.name.endsWith('reading lights and fins')&&!mesh.name.endsWith('trusses, balustrades and shade cloth'))continue
   for(const p of centres(mesh))bulbs.push(p.x,p.y,p.z,p.y>4?.167:p.y<2?.112:.149)
 }
 const g=new T.InstancedBufferGeometry()
 const shape=new T.PlaneGeometry(2,2)
 g.setIndex(shape.index)
 g.setAttribute('position',shape.attributes.position)
 g.setAttribute('filament',new T.InstancedBufferAttribute(new Float32Array(bulbs),4))
 g.instanceCount=bulbs.length/4
 const factor=weatherUniforms(sg).sgNight
 const material=new T.ShaderMaterial({
   uniforms:{night:factor},
   vertexShader:`
   attribute vec4 filament;
   varying vec2 uvLamp;
   varying vec3 strength;
   uniform float night;
   void main(){
     vec4 anchor=modelViewMatrix*vec4(filament.xyz,1.);
     float range=length(anchor.xyz);
     anchor.xyz-=anchor.xyz*(filament.w*1.05/max(.15,range));
     float dim=smoothstep(.64,7.7,range)*(1.-smoothstep(694.,1422.,range));
     float radius=filament.w*5.7+.0052*min(600.,range)/projectionMatrix[1][1];
     anchor.xy+=position.xy*radius;
     uvLamp=position.xy;
     strength=night*dim*(filament.y>4.?vec3(1.576,.82,.268):vec3(2.477,1.544,.806));
     gl_Position=projectionMatrix*anchor;
   }`,
   fragmentShader:`
   varying vec2 uvLamp;
   varying vec3 strength;
   void main(){
      float r=dot(uvLamp,uvLamp);
      float bulb=2.3*exp(-183.*r)+.429*exp(-18.5*r)+.074*exp(-5.*r);
      gl_FragColor=vec4(strength*bulb*(1.-smoothstep(.55,1.,r)),1.);
   }`,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false
 })
 const light=new T.Mesh(g,material)
 light.name='Bayfront / balustrade and storefront lights'
 light.frustumCulled=false;light.renderOrder=4;site.add(light)
 return d=>{light.visible=d<1580&&factor.value>.002}
}
export function plantedLamps(m,sg){
 const copy=m.clone()
 copy.customProgramCacheKey=()=> 'Marina / uplights under rain trees'
 copy.onBeforeCompile=s=>{
   m.onBeforeCompile(s)
   s.uniforms.sgPlanterNight=weatherUniforms(sg).sgNight
   s.fragmentShader='uniform float sgPlanterNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float high=smoothstep(.56,2.,rindPoint.y)*(1.-smoothstep(2.01,10.43,rindPoint.y));
     float wash=.51+.34*cos(rindPoint.x*1.62+.41*rindPoint.z);
     float cover=1.-smoothstep(.0,.6,inverseTransformDirection(normal,viewMatrix).y);
     outgoingLight+=diffuseColor.rgb*sgPlanterNight*vec3(1.477,.856,.334)*high*wash*(.287+.713*cover);
     #include <opaque_fragment>
   `)
 }
 return copy
}

