// Cool mist stays in each bowl. This shader integrates a small local
// volume along the eye ray, clipped against the same depression that
// supports the character. The four fields are empty outside Canopy Park.
import * as T from 'three'
import {landmarkTime} from '../landmarks/model.js'
import {weatherUniforms} from '../../render/weather.js'
import attractions from '../../art/sg-resort/jewel-attractions.json' with {type:'json'}

let noise
function turbidity(){
 if(noise)return noise
 let n=87427953
 const rng=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
 const size=32,rows=new Uint8Array(size**3*4)
 for(let i=0;i<rows.length;i++)rows[i]=Math.floor(rng()*256)
 const tex=new T.Data3DTexture(rows,size,size,size)
 tex.format=T.RGBAFormat
 tex.type=T.UnsignedByteType
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
 tex.unpackAlignment=1;tex.needsUpdate=true
 noise=tex
 return tex
}
const vertex=`
 attribute vec4 bath;
 varying vec4 bowl;
 varying vec3 front,viewer;
 varying vec3 projection;
 void main(){
   bowl=bath;
   // A single pulsed jet sometimes obscures an eye-level line of sight.
   vec3 axis=vec3(bath.x,27.892-bath.w,bath.y);
   vec3 size=vec3(bath.z*1.035,1.068,bath.z*1.035);
   front=size*position+vec3(0.,1.038,0.);
   vec4 pt=modelViewMatrix*vec4(axis+front,1.);
   viewer=front-transpose(mat3(modelViewMatrix))*pt.xyz;
   projection=vec3(-projectionMatrix[2][2],projectionMatrix[3][2],-pt.z);
   gl_Position=projectionMatrix*pt;
 }
`
const fragment=`
 varying vec4 bowl;
 varying vec3 front,viewer;
 varying vec3 projection;
 uniform highp sampler3D eddies;
 uniform float sgNight,rainTime;
 void main(){
   vec3 eyeRay=normalize(front-viewer);
   float R=bowl.z,depth=bowl.w;
   vec3 low=vec3(-R*1.035,-.03,-R*1.035),high=vec3(R*1.035,2.106,R*1.035);
   vec3 enter=min((low-viewer)/(eyeRay+.0000001),(high-viewer)/(eyeRay+.0000001));
   float begin=max(.04,max(enter.x,max(enter.y,enter.z)));
   float back=length(front-viewer);
   float span=back-begin;
   if(span<.001)discard;
   float t=rainTime;
   float breath=.5+.5*cos(t*.798+bowl.x*1.831);
   float plume=.297+breath*.723;
   float stepSize=span/21.;
   vec3 dpos=eyeRay*stepSize;
   // Trace from the near surface to the exit point. Rasterising the
   // exit face keeps the near plane from chopping a fog bank in half
   // as the visitor looks straight down or steps into a hollow.
   vec3 q=viewer+eyeRay*begin+dpos*.5;
   vec3 drift=vec3(.137,-.283,.116)*t;
   float phase=bowl.x*.431;
   float density=0.,through=1.;
   for(int i=0;i<21;i++){
      float reach=length(q.xz)/R;
      float ground=depth*smoothstep(.0,1.,reach);
      float h=q.y-ground;
      // Gradually occlude the far side behind the near rim of a
      // hollow. A hard slope cut would draw a horizontal line across
      // the field whenever the camera tilts down.
      through*=smoothstep(-.148,.035,h);
      if(h>.0&&reach<1.){
         vec3 drifted=(q+drift)*vec3(.049,.072,.048)+phase;
         vec4 n=texture(eddies,drifted);
         vec3 warped=(q+vec3(.17,-.132,.142)*t+.312*n.yxz)*vec3(.116,.151,.089);
         vec4 small=texture(eddies,warped);
         float tuft=small.z;
         // Keep the largest eddies coherent as they rise and let their
         // contours peel into finer ripples in the shear layer.
         float wisps=texture(eddies,warped*2.637+small.zxy*.087+.047*drift).x;
         float source=smoothstep(.207,.833,.44*n.y+.17*n.w+.22*tuft+.17*wisps);
         float height=.188+plume*(.218+source*.713);
         float body=smoothstep(.0,.119,h)*(1.-smoothstep(.06,height,h));
         float veil=1.-smoothstep(.529,1.,reach+(n.y-.5)*.19);
         float pulse=.846+.217*sin(t*1.979-reach*4.+phase);
         // Air is entrained at the head of a jet, pulling small
         // vortices off both sides. Delay the pulse with height so that
         // the stem breaks away before the last billow disperses.
         float jet=smoothstep(-.57,.88,cos(t*.798+.128-q.y*.696+bowl.x*1.831));
         vec2 axis=q.y*vec2(.286+.197*sin(phase+t*1.183-q.y*3.43),
                               .134+.229*cos(phase+t*1.421-q.y*4.8));
         float width=.119+q.y*(.269+.217*n.z)+.049*tuft;
         float stem=length((q.xz-axis)+.232*(n.xz-.5)*q.y)/max(.061,width);
         float curl=1.-smoothstep(.123,1.16+.934*tuft+.461*wisps,stem);
         float falloff=1.-smoothstep(.127,.765+jet*.817+.481*n.z,q.y);
         float billow=curl*falloff*jet*(1.81+5.114*source*source);
         density+=(body*veil*(.081+3.472*source*source)*pulse+billow)*through*(.667+.667*wisps);
      }
      q+=dpos;
   }
   float alpha=1.-exp(-density*stepSize*plume*1.142);
   if(alpha<.002)discard;
   float edge=pow(clamp(dot(eyeRay,vec3(.44,.712,-.48))*.5+.5,.0,1.),1.815);
   vec3 sunlit=vec3(.897,.941,.967)*(.971+.33*edge);
   vec3 blue=mix(vec3(.187,.254,.487),vec3(.334,.647,.774),breath*.562+edge*.412);
   gl_FragColor=vec4(mix(sunlit,blue,sgNight),alpha);
   gl_FragDepth=clamp(.5+.5*(projection.x+projection.y*back/(projection.z*begin)),.0,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
`
export function bowlVapour(root,sg){
 const fog=attractions.fog
 const [x,z]=fog.center,s=Math.sin(fog.rotation),c=Math.cos(fog.rotation)
 const geometry=new T.InstancedBufferGeometry()
 const cube=new T.BoxGeometry(2,2,2)
 geometry.setAttribute('position',cube.getAttribute('position'))
 geometry.setIndex(cube.index)
 const data=fog.bowls.flatMap(([u,v,r,d])=>[x+c*u-s*v,z+s*u+c*v,r,d])
 geometry.setAttribute('bath',new T.InstancedBufferAttribute(Float32Array.from(data),4))
 geometry.instanceCount=fog.bowls.length
 geometry.boundingSphere=new T.Sphere(new T.Vector3(x,27.86,z),12.282)
 const mat=new T.ShaderMaterial({
   vertexShader:vertex,fragmentShader:fragment,
   transparent:true,depthWrite:false,side:T.BackSide,
   uniforms:{rainTime:landmarkTime,sgNight:weatherUniforms(sg).sgNight,eddies:{value:turbidity()}}
 })
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='Canopy Park / mist inside four hollows';mesh.renderOrder=8
 root.add(mesh)
 return local=>{
   mesh.visible=local.y>23.67&&(local.x-x)**2+(local.z-z)**2<85**2
 }
}
