// Analytic, continuous rain trails. The instanced quads let each droplet
// streak along its own apparent velocity, also when viewed from below.
import * as T from 'three'
import {landmarkTime} from '../landmarks/model.js'
import {waterLight,jetTexture} from './rainfall.js'
import {waterFinish} from './water-finish.js'
import {weatherUniforms} from '../../render/weather.js'

const vertex=`
attribute vec4 parcel;
varying vec2 unit;
varying vec2 stage;
varying float fade,form;
varying vec3 tint;
uniform float rainTime,sgNight;
void main(){
 unit=position.xy;
 vec4 a=parcel;
 form=floor(a.w);
 float seed=fract(a.w);
 float s=a.y*6.2831853;
 vec2 outward=vec2(cos(s),sin(s));
 float t=rainTime;
 stage=vec2(a.x,a.z)*.71+vec2(-.038,.071)*rainTime;
 vec3 p,d=vec3(0.,-1.,0.);
 float width,height;
 fade=0.;
 float electric=sgNight;
 if(form<.5){
   // Thin jets leave the lip with initial inward velocity. Loss of
   // azimuthal coherence increases through impact into the lower tube.
   float g=9.8-1.74*seed;
   float span=(sqrt(.568516+2.*g*39.71)-.754)/g;
   float phase=fract(t/span+a.x);
   float age=phase*span;
   float birth=t-age;
   float tide=.5+.5*cos(s*8.-.794*birth+.573*cos(3.*s+.63*birth));
   float r=5.422-age*(1.294+.513*a.z+.245*tide)+.094*age*age;
   float bend=phase*(.369*sin(s*13.+birth*1.721)+.359*sin(s*5.+birth*1.424));
   p=vec3((r+bend)*outward.x,33.73-.754*age-.5*g*age*age,(r+bend)*outward.y);
   // A soft halo of detached droplets leaves the denser fall in
   // streaks. Bias it toward the weir rather than a uniform cylinder.
   float tearing=.774+.482*sin(s*17.-.611*birth)+.247*sin(s*43.+3.072*birth);
   p.xz+=outward*(seed-.479)*(1.494+1.356*tearing)*phase*phase;
   vec2 along=vec2(outward.y,-outward.x);
   float twist=sin(s*11.+(t-age)*3.213)*.396*(a.z-.5);
   p.xz+=along*twist*age;
   vec2 drift=outward*(-1.294-.513*a.z-.245*tide+.188*age+bend/max(age,.06))+along*twist;
   d=normalize(vec3(drift.x,-.754-age*g,drift.y));
   width=.0097+.014*seed*seed+.009*phase;
   height=.014+.024*seed+.068*phase*(.911+.562*a.z);
   // Keep the impact spray bright and break up straight highlights
   // seen against the moving train and the trees behind the falling jet.
   float beads=.51+.49*cos(s*31.+age*1.561-t*2.754);
   fade=(.131+.267*beads+.285*phase)*smoothstep(.032,.19,phase)*(1.-smoothstep(.977,1.,phase));
   fade*=.869+.41*tide+.243*tearing;
   stage=vec2(a.z,seed);
 }else if(form<1.5){
   // Fine spray rises in a ring at the mouth of the collection tank.
   float period=1.16+seed*.61;
   float f=fract(t/period+a.x);
   float r=1.247+1.326*a.z+1.294*f;
   p=vec3(outward.x*r,-5.96+(3.14+1.973*seed)*f*(1.-f),outward.y*r);
   d=normalize(vec3(outward.x,3.6-7.2*f,outward.y));
   width=.012+.043*seed;
   height=.09-.056*f;
   fade=.747*sin(3.14159265*f);
 }else if(form<2.5){
   float f=fract(t*(.093+.231*seed)+a.x);
   // The downdraught carries fine spray out through the bottom of
   // the broken sheet. Plumes at the guard rail are intermittent.
   float gust=.5+.5*sin(3.*s-.743*t+.714*cos(s*7.+t*.539));
   float r=1.69+1.06*a.z+f*(1.23+1.86*seed);
   float y=4.46+5.73*a.z*a.z+(1.93-.96*a.z)*f-2.52*f*f;
   p=vec3(r*outward.x+.41*f,y,r*outward.y+.52*f);
   width=.403+1.36*f+.36*seed;
   height=.425+.62*seed+.88*f;
   fade=(.067+.097*seed)*sin(f*3.14159265)*(.363+.861*gust);
 }else if(form<3.5){
   float f=fract(t*(.366+.18*a.z)+a.x);
   float r=1.86+1.443*a.z+1.5*f;
   p=vec3(outward.x*r,-5.95+f*(.94+seed*.79),outward.y*r);
   width=.73+seed;
   height=.419+.624*seed;
   fade=.174*sin(f*3.14159265);
 }else if(form<4.5){
   // Atomisers occupy the two nine-metre strips at the ends of the
   // transparent section of Canopy Bridge, not the whole hall.
   float f=fract(t*(.083+.137*seed)+a.x);
   float x=(a.z<.5?-1.:1.)*(10.+9.12*fract(a.z*2.));
   float z=-40.414+(a.y<.5?-1.:1.)*(1.539-2.47*f)*(.76+.22*cos(s));
   p=vec3(x+sin(t*.713+s)*f,27.284+f*(.904+.573*a.z),z);
   width=.414+.779*f;
   height=.232+.818*f;
   fade=.156*sin(f*3.14159265)*smoothstep(.177,.874,.5+.5*sin(t*.416+x*.21));
 }else if(form<5.5){
   // The downrush drags mist into the central well, then back up
   // against the overflow lip. This spray floats above the sleeve.
   float f=fract(t*(.299+.234*seed)+a.x);
   float r=1.78+3.259*a.z+1.008*f;
   float y=3.874+(1.77+1.46*a.z)*f-.571*f*f+1.3*seed;
   p=vec3(outward.x*r,y,outward.y*r);
   width=.63+.713*seed+f*.829;
   height=.796+1.269*sin(3.14159*f);
   fade=(.063+.051*seed)*sin(3.14159*f);
 }else{
   // Returning air lifts drifting sheets of spray inside the acrylic.
   // Each patch lives in the tank and follows the local circular flow.
   float f=fract(t*(.132+.218*seed)+a.x);
   float r=2.24+2.143*a.z+.135*f;
   vec2 pos=r*outward+.714*f*vec2(-outward.y,outward.x);
   p=vec3(pos.x,-5.94+(4.23+4.1*a.z)*f,pos.y);
   width=.418+.997*f+.418*seed;
   height=.516+1.393*f+.49*seed;
   fade=(.057+.074*seed)*sin(3.14159*f);
 }
 vec4 center=modelViewMatrix*vec4(p,1.);
 vec3 dv=mat3(modelViewMatrix)*d;
 vec2 axis=normalize(dv.xy+vec2(.000001));
 vec2 side=vec2(axis.y,-axis.x);
 height=max(width,height*max(.087,length(dv.xy)));
 float filterWidth=.00072*max(1.,-center.z);
 fade*=width/max(filterWidth,width);
 fade*=smoothstep(.49,2.861,-center.z);
 width=max(width,filterWidth);
 center.xy+=position.x*side*width+position.y*axis*height;
 gl_Position=projectionMatrix*center;
 vec3 base=form<1.5?vec3(.932,.898,.781):vec3(.717,.696,.618);
 tint=mix(base,vapourLight(p)*.881+vec3(.031,.035,.059),electric);
 tint*=1.-.658*electric*(1.-smoothstep(-5.2,-.162,p.y));
 if(form<.5)tint*=.512+1.223*a.z;
 if(form>1.5&&form<2.5)tint*=.857+.214*seed;
 if(form>3.5&&form<4.5)tint=mix(base,vec3(.413,.317,.228),electric);
 if(form>5.5)tint=mix(vec3(.661,.684,.833),vapourLight(p)*.764,electric);
 else if(form>4.5)tint=mix(vec3(.803,.734,.511),vapourLight(p)*1.72,electric)*(.81+.32*seed);
}
`
const fragment=`
varying vec2 unit;
varying vec2 stage;
varying float fade,form;
varying vec3 tint;
uniform sampler2D jets;
void main(){
 float r=dot(unit,unit);
 if(r>1.)discard;
 float alpha=fade*(1.-r);
 if(form<.5){
    float bead=1.-smoothstep(.01,.313,abs(unit.y+.71-.264*stage.x));
    float split=smoothstep(.058,.291,abs(unit.y+.437-.197*stage.y));
    alpha*=.476+.519*split+bead*.567;
 }else if(form>1.5){
    vec2 probe=unit*.261+stage;
    vec4 cloud=texture2D(jets,probe);
    float mist=.61*cloud.r+.21*cloud.g+.18*texture2D(jets,probe*.413+stage).r;
    float plume=smoothstep(.123,.818,mist);
    alpha*=(1.-r)*(.23+1.441*plume)*(1.-r);
 }
 gl_FragColor=vec4(tint,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`
function scatter(numbers){
 const geom=new T.InstancedBufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geom.setIndex([0,1,2,0,2,3])
 geom.setAttribute('parcel',new T.InstancedBufferAttribute(Float32Array.from(numbers),4))
 geom.instanceCount=numbers.length/4
 return geom
}
export function droplets(root,sg){
 let seq=16873053
 const rand=()=>((seq=Math.imul(1664525,seq)+1013904223>>>0)/4294967296)
 // Integrate the suspended spray before the sheet writes depth. Otherwise
 // the sheet clips holes out of the mist as the droplets cross its rim.
 // Keep the jets, ballistic splashes and bridge nozzles in front.
 const drops=[],fog=[]
 for(const [group,count] of [31872,1536,594,142,298,496,318].entries()){
   const numbers=group<2||group===4?drops:fog
   for(let i=0;i<count;i++)numbers.push(rand(),rand(),rand(),rand()+group)
 }
 const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,
  uniforms:{rainTime:landmarkTime,sgNight:weatherUniforms(sg).sgNight,jets:{value:jetTexture()}}})
 const finish=waterFinish(sg)
 finish.material(m)
 m.customProgramCacheKey=()=>finish.current?.id??'permanent'
 m.onBeforeCompile=shader=>{
   const treatment=finish.current
   Object.assign(shader.uniforms,treatment?.uniforms)
   shader.vertexShader=shader.vertexShader.replace('void main(){',waterLight(treatment)+'\nvoid main(){')
 }
 const mesh=new T.Mesh(scatter(drops),m)
 const haze=new T.Mesh(scatter(fog),m)
 haze.name='Rain Vortex / suspended spray';haze.frustumCulled=false;haze.renderOrder=4.75
 mesh.add(haze)
 mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='Rain Vortex / ballistic jets and mist'
 root.add(mesh)
 return mesh
}


