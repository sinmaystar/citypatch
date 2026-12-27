// Shared light transport for the dive, the hook camera and the catch.
import * as T from 'three'
import {tideRandom} from '../../engine/sampling.js'
const {cos,sin,PI,floor,min,max}=Math
let source
function waterPlate(){
 if(source)return source
 // A refracted wave front. Bin the rays after displacing each sample by the
 // local slope. A fold concentrates the same illumination as several rays.
 const n=256,N=n*n,r=tideRandom(5779),p=new Uint8Array(N*4),tau=PI*2
 const a=new Float32Array(N),b=new Float32Array(N),f=new Float32Array(N)
 const u=new Float32Array(N),v=new Float32Array(N),q=new Float32Array(N)
 for(let i=0;i<33;i++){
   const k=1+floor(r()**1.6*18),angle=tau*r(),x=Math.round(k*cos(angle)),y=Math.round(k*sin(angle))
   const phase=r()*tau,gain=1/(1.37+k**.74),detail=i%2?.74:1.23
   for(let j=0;j<N;j++){
     const t=(x*(j&255)+y*(j>>8))*tau/n+phase
     const s=sin(t)*gain,c=cos(t)*gain
     a[j]+=x*c;b[j]+=y*c;f[j]+=s
     u[j]+=x*s*detail;v[j]+=y*s*detail
   }
 }
 for(let j=0;j<N;j++){
   const x=(j&255)+a[j]*1.24+u[j]*.38,y=(j>>8)+b[j]*1.24+v[j]*.38
   const X=floor(x),Y=floor(y),fx=x-X,fy=y-Y
   for(let i=0;i<4;i++)
     q[((Y+(i>>1))&255)*n+((X+(i&1))&255)]+=(i&1?fx:1-fx)*(i&2?fy:1-fy)
 }
 const byte=w=>max(0,min(255,Math.round(w)))
 for(let i=0;i<N;i++){
   const X=i&255,Y=i>>8
   let intensity=0
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
     intensity+=q[((Y+k)&255)*n+((X+j)&255)]*(k?.21:.58)*(j?.21:.58)
   p[4*i]=byte(55*intensity)
   p[4*i+1]=byte(127+53*f[i])
   p[4*i+2]=byte(255*r())
   p[4*i+3]=byte(127+15*(a[i]+b[i]*.4))
 }
 const tex=new T.DataTexture(p,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=tex.needsUpdate=true
 source=tex
 return tex
}
const profile={
 reef:[0x03425c,0x25a29f,.213,.086,1.125],
 shore:[0x05464a,0x47a28d,.294,.124,1.146],
 fresh:[0x1b362b,0x7f9d6d,.343,.156,1.036],
 estuary:[0x1e4946,0x779777,.288,.174,.86],
 pelagic:[0x07415d,0x218092,.147,.087,1.03]
}
export function waterUniforms(){
 return {focusRange:{value:0},diveDay:{value:1},waves:{value:waterPlate()},waterTime:{value:0},waterY:{value:1},
   waterNear:{value:new T.Color()},waterFar:{value:new T.Color()},
   murk:{value:new T.Vector3()},sunLine:{value:new T.Vector2(-.43,-.396)},
   pixels:{value:1},bottomY:{value:-1},pier:{value:0},
   pierFrame:{value:new T.Vector4()},pierHead:{value:new T.Vector4()},pierLeg:{value:new T.Vector4()},
   phaseOrigin:{value:new T.Vector2()},fishShadow:{value:new T.Vector4(0,0,0,0)},
   companionA:{value:new T.Vector4(0,0,0,0)},companionB:{value:new T.Vector4(0,0,0,0)},schoolAngles:{value:new T.Vector3()},
   pixelRay:{value:new T.Vector2()},cameraBasis:{value:new T.Matrix3()}}
}
const blendColour=new T.Color(),blendMurk=new T.Vector3()
export function waterStep(u,t,cam,water,habitat,pixels,originX=0,originZ=0,fade=false,pier){
 const [deep,lit,haze,filter,warm]=profile[habitat]||profile.reef
 const dt=t-u.waterTime.value
 const alpha=fade&&dt>=0&&dt<.28?1-Math.exp(-2.33*dt):1
 u.waterFar.value.lerp(blendColour.set(deep),alpha)
 u.waterNear.value.lerp(blendColour.set(lit),alpha)
 u.murk.value.lerp(blendMurk.set(haze,filter,warm),alpha)
 u.pier.value=pier?1:0
 if(pier){
   u.pierFrame.value.fromArray(pier.frame)
   u.pierHead.value.fromArray(pier.head)
   u.pierLeg.value.fromArray(pier.leg)
 }
 u.waterTime.value=t;u.waterY.value=water
 u.pixels.value=pixels
 u.phaseOrigin.value.set(originX,originZ)
 u.pixelRay.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5])
 u.cameraBasis.value.setFromMatrix4(cam.matrixWorld)
}
export const aquatic=`
 uniform sampler2D waves;
 uniform vec3 waterNear,waterFar,murk;
 uniform vec2 sunLine,phaseOrigin;
 uniform float waterTime,waterY,pixels,bottomY,pier,diveDay,focusRange;
 uniform mat3 cameraBasis;
 uniform vec4 fishShadow,companionA,companionB,pierFrame,pierHead,pierLeg;
 uniform vec3 schoolAngles;
 vec2 rayColumn(vec3 p){
   return p.xz+phaseOrigin-(p.y-waterY)*sunLine;
 }
 // The broad T-head and the approach share the same axis and origin as
 // the OSM crossbar. Softening grows with distance below the structure.
 float underPier(vec2 st,float spread){
   if(pier<.5)return 0.;
   vec2 q=st-pierFrame.xy;
   float c=pierFrame.z,s=pierFrame.w;
   vec2 uv=mat2(c,s,-s,c)*q;
   vec2 head=abs(uv-pierHead.xy)-pierHead.zw;
   vec2 leg=abs(uv-pierLeg.xy)-pierLeg.zw;
   float d=min(max(head.x,head.y),max(leg.x,leg.y));
   return 1.-smoothstep(-spread,spread,d);
 }
 float lightNet(vec3 p){
   vec2 q=rayColumn(p);
   vec2 t=waterTime*vec2(.031,-.023);
   vec2 sweep=texture2D(waves,q*.118+t*.31).ga-.5;
   float a=texture2D(waves,q*.395+t*.37+sweep*.049).r;
   float b=texture2D(waves,mat2(.321,-.518,.519,.321)*q-t*.41-.04*sweep.yx).r;
   float rim=max(0.,a+.74*b-.33);
   return diveDay*(rim*1.19+rim*rim*.698)*exp(-max(.0,waterY-p.y-1.4)*.087)
          *(1.-.949*underPier(q+sunLine*1.63,.36+.23*abs(p.y)));
 }
 float shaft(vec2 q){
   vec2 shift=vec2(-.023,.016)*waterTime;
   vec2 cell=texture2D(waves,q*vec2(.142,.188)+shift*.43).ga;
   vec2 wobble=.029*(cell-.5);
   float broad=texture2D(waves,q*vec2(.20,.118)+shift*.276+wobble).g;
   float fine=texture2D(waves,q*vec2(.267,.128)-shift*.191-wobble).r;
   return (.139+.898*smoothstep(.177,.756,broad))*(.279+1.028*fine+.743*cell.x)
          *(1.-.82*underPier(q+sunLine*1.63,.729));
 }
 vec3 solar(vec3 p){
   float h=max(0.,waterY-p.y);
   vec3 filterColour=exp(-murk.y*vec3(1.72,.67,.55)*h);
   return mix(vec3(.81,.874,.84),vec3(1.224,1.08,.894),murk.z-.57)*filterColour
           *(1.-.675*underPier(rayColumn(p)+sunLine*1.63,.532+.23*h));
 }
 vec3 medium(vec3 colour,vec3 p){
   vec3 to=p-cameraPosition;
   float lengthTo=max(.001,length(to));
   vec3 rd=to/lengthTo;
   lengthTo=max(lengthTo*.264,lengthTo-focusRange);
   float d=11.3*(1.-exp(-lengthTo*.103));
   float lens=max(0.,dot(rd,normalize(vec3(sunLine.x,1.,sunLine.y))));
   float bloom=pow(lens,3.64);
   float depression=max(.02,waterY-cameraPosition.y);
   float sunfall=exp(-.159*depression*max(.17,.61-rd.y));
   vec3 fill=mix(waterFar,waterNear,clamp(.18+.73*rd.y+.13*lens,0.,1.));
   vec3 transparentWater=exp(-murk.x*vec3(1.33,.937,.864)*lengthTo);
   vec2 origin=rayColumn(cameraPosition);
   vec2 span=(rd.xz-sunLine*rd.y)*d;
   // Integrate bright columns between the eye and the first opaque hit.
   // Position, depth and direction determine the light intercepted here.
   float s=shaft(origin+span*.128)*.329+shaft(origin+span*.366)*.228;
   s+=shaft(origin+span*.562)*.193+shaft(origin+span*.789)*.156+shaft(origin+span*.914)*.094;
   vec3 beams=(.139+.513*lens*lens+.296*max(0.,rd.y))*vec3(.157,.369,.283)*s*s;
   vec3 mist=(fill*(.682+min(.31,.266*s)) + beams)*sunfall;
   mist+=vec3(.117,.211,.183)*bloom*sunfall;
   // At night, a warm lamp travels on the camera. Its light is
   // backscattered by the suspension and is lost beyond useful range.
   if(diveDay<.999){
      float axis=max(.0,dot(rd,-cameraBasis[2]));
      float beam=smoothstep(.762,.966,axis)*(.64+.36*pow(axis,24.));
      float gain=beam/(1.+.156*d*d);
      vec3 lit=colour*vec3(1.192,1.071,.867)*gain;
      vec3 nightMist=fill*vec3(.051,.089,.144)+vec3(.031,.083,.09)*beam;
      colour=mix(lit+colour*vec3(.045,.088,.124),colour,diveDay);
      mist=mix(nightMist,mist,diveDay);
   }
   return mix(mist,colour,transparentWater);
 }
 vec3 finishWater(vec3 light){
   light=max(vec3(.0),light);
   return min(vec3(.74),light)+.26*(1.-exp(-max(vec3(.0),light-.74)/.26));
 }
`
export function ceiling(scene,uniforms){
 const mat=new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`uniform mat3 cameraBasis;uniform vec2 pixelRay;
    varying vec3 vRay;
    void main(){
      vRay=cameraBasis*vec3(position.xy*pixelRay,-1.);
      gl_Position=vec4(position.xy,1.,1.);
    }`,
   fragmentShader:`
    ${aquatic}
    varying vec3 vRay;
    void main(){
      vec3 r=normalize(vRay);
      float t=waterTime*.023;
      float surf=max(.022,waterY-cameraPosition.y)/max(.016,r.y);
      vec3 p=cameraPosition+r*min(39.,surf);
      vec2 st=(p.xz+phaseOrigin)*.105;
      vec2 a=texture2D(waves,st+vec2(t,t*.47)).ga-.5;
      vec2 b=texture2D(waves,st*1.94-.037*a-t*.63).ga-.5;
      vec4 c2=texture2D(waves,st*4.2+.037*b+vec2(-t,1.21*t));
      vec2 slope=a*.373+b*.208+(c2.ag-.5)*.131;
      vec3 n=normalize(vec3(slope.x,-1.,slope.y));
      float c=clamp(dot(-n,r),0.,1.);
      // Snell's window at a water / air interface. Surface slopes alter
      // the threshold before the ray is totally internally reflected.
      float refractance=smoothstep(.636,.728,c);
      vec3 sun=normalize(vec3(sunLine.x,1.,sunLine.y));
      vec3 outside=normalize(refract(r,n,1.333)+vec3(.0,.0001,0.));
      float incidence=max(0.,dot(r,sun)+.104*dot(slope,sun.xz));
      float hot=pow(min(1.,incidence),39.);
      float textureLight=.723*a.x+.412*b.x+.312*c2.r+.259;
      vec3 underside=waterNear*(.34+.985*textureLight+smoothstep(.47,.665,c)*.466);
      vec3 reflection=reflect(r,n);
      float slopeGlint=pow(max(.0,dot(reflection,normalize(vec3(.68,-.38,-.53)))),22.);
      underside+=vec3(.31,.41,.352)*slopeGlint;
      underside+=vec3(.18,.264,.206)*max(0.,textureLight-.375)*2.6;
      vec3 upper=vec3(.52,.76,.81)*(.83+.21*outside.y)+hot*vec3(1.37,1.34,.98);
      float shade=underPier(p.xz+phaseOrigin+outside.xz*(1.747/max(.19,outside.y)),.121);
      upper=mix(upper,vec3(.044,.046,.032)*(.84+.52*c2.g),shade);
      vec3 above=mix(underside,upper,refractance);
      above*=1.-.649*underPier(p.xz+phaseOrigin+.489*slope,.578);
      above=mix(waterFar,above,smoothstep(.04,.24,r.y));
      float softness=smoothstep(.019,.285,r.y);
      vec3 farLight=medium(waterFar,cameraPosition+r*31.);
      vec3 col=mix(farLight,medium(above*mix(.107,1.,diveDay),p),softness);
      col+=vec3(.076,.131,.116)*diveDay*hot*exp(-.23*max(.0,waterY-cameraPosition.y));
      gl_FragColor=vec4(finishWater(col),1.);
      #include <colorspace_fragment>
    }`
 })
 const shell=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 shell.frustumCulled=false;shell.renderOrder=-100
 scene.add(shell)
}
