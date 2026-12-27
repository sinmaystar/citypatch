import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {aquatic} from '../../../src/models/angling/fish-water.js'

const V=(x,y,z)=>new T.Vector3(x,y,z)
const up=new T.Vector3(0,1,0)
const col={ceramic:0xa6ad99,orange:0xff7309,rubber:0x191e20,grey:0x687875,silver:0xcecfc6,paint:0xf6bd48}
function kit(){
 const parts=[]
 const add=(geometry,colour,x,y,z,rotate)=>{
   if(rotate)geometry.applyQuaternion(rotate)
   geometry.translate(x,y,z)
   const g=geometry.index?geometry.toNonIndexed():geometry
   g.deleteAttribute('uv')
   const a=new Float32Array(g.attributes.position.count*3),c=new T.Color(colour)
   for(let i=0;i<a.length;i+=3)c.toArray(a,i)
   g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const disc=(y,r,h,k,x=0,z=0,r2=r,n=32)=>add(new T.CylinderGeometry(r,r2,h,n),k,x,y,z)
 const pipe=(a,b,r,k,n=12)=>{
   const a0=new T.Vector3(...a),b0=new T.Vector3(...b),axis=b0.clone().sub(a0)
   const center=a0.lerp(b0,.5)
   add(new T.CylinderGeometry(r,r,axis.length(),n),k,...center.toArray(),new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
 }
 return {disc,pipe,add,join:()=>mergeGeometries(parts)}
}
export function buoy(){
 const {disc,pipe,join}=kit()
 const {paint:p,rubber:k,silver:s,orange:o}=col
 disc(.058,.191,.214,p,0,0,.211);disc(-.091,.214,.089,k,0,0,.103)
 disc(.18,.078,.042,p,0,0,.193);disc(.199,.074,.015,k)
 disc(.344,.027,.279,s);disc(.475,.042,.052,k)
 disc(.532,.036,.071,o);disc(.573,.029,.014,k)
 for(let j=0;j<8;j++)disc(.142,.036,.128,p,.228*Math.cos(j*.785),.228*Math.sin(j*.785),.043)
 for(let i=-1;i<=1;i+=2)pipe([i*.139,.16,0],[i*.025,.42,0],.0081,s)
 const mesh=new T.Mesh(join(),new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.11}))
 mesh.name='Oceanography buoy';mesh.castShadow=true
 return mesh
}
export function recorder(view){
 const {disc,pipe,add,join}=kit()
 const {ceramic:w,orange:o,rubber:k,silver:s,grey:g,paint:p}=col
 // A bottom-mounted recorder. Narrow steel cable cage, fluted base
 // and black rubber isolator rings hold the pressure housing.
 disc(.185,.282,.075,g,0,0,.326);disc(.221,.26,.064,k)
 disc(.416,.129,.379,o);disc(.611,.135,.074,g)
 disc(.654,.109,.049,s);disc(.688,.056,.05,k)
 disc(.566,.127,.015,p);disc(.601,.132,.049,g)
 for(let j=0;j<12;j++){
   const a=j*.523599,ix=.111*Math.cos(a),iz=.111*Math.sin(a)
   disc(.652,.008,.016,s,ix,iz,.008,6)
   if(j%3)continue
   const x=Math.cos(a),z=Math.sin(a)
   pipe([.062*x,.667,.062*z],[.081*x,.717,.081*z],.031,k,24)
   pipe([.081*x,.717,.081*z],[.085*x,.725,.085*z],.039,o,24)
 }
 for(const h of [.283,.535]){disc(h,.136,.043,k);disc(h+.006,.138,.024,s)}
 disc(.466,.13,.047,w)
 for(let i=0;i<3;i++){
  const x=Math.sin(2.0944*i+.34),z=Math.cos(2.0944*i+.34)
  const at=(r,y)=>[r*x,y,r*z]
  disc(-.008,.094,.24,g,x*.486,z*.486,.107)
  disc(.114,.093,.024,s,x*.486,z*.486,.094)
  disc(.133,.053,.014,k,x*.486,z*.486)
  disc(.173,.023,.093,s,x*.486,z*.486,.023,6)
  disc(.186,.034,.031,g,x*.486,z*.486,.034,6)
  disc(.23,.018,.018,k,x*.486,z*.486)
  pipe(at(.485,.124),at(.206,.357),.026,g)
  pipe(at(.485,.124),at(.26,.207),.019,s)
  pipe(at(.31,.271),at(.35,.164),.014,g)
  for(let j=0;j<9;j++)disc(.136,.006,.019,g,x*.486+.076*Math.cos(.698*j),z*.486+.076*Math.sin(.698*j),.006,6)
  for(let j=0;j<4;j++)disc(.216+j*.004,.019,.002,s,x*.486,z*.486)
  const arc=new T.CatmullRomCurve3([V(.132*x,.604,.132*z),V(.186*x,.624,.186*z),V(.205*x,.543,.205*z),V(.185*x,.411,.185*z),V(.179*x,.278,.179*z),V(.213*x,.244,.213*z)])
  add(new T.TubeGeometry(arc,17,.008,8,false),i===1?p:k,0,0,0)
  pipe(at(.228,.214),at(.228,.767),.013,s)
  pipe(at(.228,.759),at(.023,.838),.013,s)
  disc(.594,.031,.192,p,.228*x,.228*z)
  disc(.685,.031,.021,k,.228*x,.228*z)
  for(const r of [.154,.244])disc(.261,.013,.018,s,x*r,z*r,.013,6)
 }
 const flat=new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI*.5)
 for(const y of [.307,.714])add(new T.TorusGeometry(.228,.0092,10,64),s,0,y,0,flat)
 for(const y of [.252,.273,.299,.513,.556,.622]){
  add(new T.TorusGeometry(.136,.004,7,48),s,0,y,0,flat)
 }
 for(let i=0;i<3;i++){
   const t=i*2.0944+.34,x=.228*Math.sin(t),z=.228*Math.cos(t)
   for(const y of [.49,.516,.538,.658,.681,.706]){
    disc(y,.033,.009,k,x,z)
    disc(y+.005,.033,.003,s,x,z)
   }
 }
 disc(.825,.049,.052,k);disc(.879,.036,.073,0x00ffff)
 disc(.926,.053,.034,k)
 const mesh=new T.Mesh(join(),new T.ShaderMaterial({
  uniforms:view.uniforms,vertexColors:true,
  vertexShader:`
   varying vec3 pigment,p,n,objectPoint;
   void main(){
    objectPoint=position;pigment=color;p=(modelMatrix*vec4(position,1.)).xyz;
    n=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:aquatic+`
   varying vec3 pigment,p,n,objectPoint;
   void main(){
    vec3 N=normalize(n);
    vec3 E=normalize(cameraPosition-p);
    vec3 L=normalize(vec3(sunLine.x,1.,sunLine.y));
    vec3 pos=objectPoint;
    vec2 uv=vec2(atan(pos.x,pos.z),pos.y);
    vec2 projected=pos.xz+pos.y*vec2(.58,.913);
    float a=texture2D(waves,projected*.72).r;
    float b=texture2D(waves,projected*2.19).g;
    float grit=texture2D(waves,projected*6.22).a;
    float depth=1.-smoothstep(.018,.259,pos.y);
    float rust=smoothstep(.52,.68,b*.42+a*.44+grit*.033+depth*.25);
    float scratch=texture2D(waves,uv*vec2(.128,3.94)).g;
    float oxide=clamp(rust+.27*depth,0.,.83);
    vec3 base=mix(pigment,vec3(.129,.086,.036)*(.57+.38*a),oxide);
    base*=.753+.31*grit+.25*scratch+.122*a;
    if(pigment.r>.76 && pigment.g<.31&&pos.y<.486){
     base=mix(base,vec3(.706,.628,.422),smoothstep(.64,.85,a*.63+b*.46));
     if(pos.y>.372 && pos.y<.417&&abs(mod(uv.x+1.1,1.571)-.785)<.402){
      float barcode=step(.14,fract(uv.x*32.24+sin(uv.x*39.8)));
      base=vec3(.81,.741,.68)*mix(.08,1.,barcode);
     }
    }
    vec3 col=base*(.28+.19*N.y)*vec3(.65,.9,.88);
    col+=(base*(.68+1.147*lightNet(p))*(.15+max(dot(N,L),0.))+
       .74*pow(max(0.,dot(E,reflect(-L,N))),53.))*solar(p);
    col*=.46+.54*smoothstep(.02,.16,pos.y);
    if(pigment.b>.96 && pigment.r<.02)col=vec3(.54,1.56,1.27)*(.12+smoothstep(.67,.79,cos(waterTime*5.73)));
    vec3 fg=medium(col,p);
    gl_FragColor=vec4(finishWater(fg),1.);
    #include <colorspace_fragment>
   }`
 }))
 mesh.name='Abyssal recorder'
 const halo=new T.Mesh(new T.PlaneGeometry(.9,.9),new T.ShaderMaterial({
   uniforms:view.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 co;varying float d;
    void main(){co=uv-.5;vec4 c=modelViewMatrix*vec4(0.,.879,0.,1.);d=length(c.xyz);c.xy+=position.xy*(.84+.067*d);gl_Position=projectionMatrix*c;}`,
   fragmentShader:`varying vec2 co;varying float d;uniform float waterTime;
    void main(){
     float f=exp(-length(co)*16.)*smoothstep(.67,.79,cos(waterTime*5.73));
     gl_FragColor=vec4(vec3(.33,.98,.94),f*min(1.,2.4*exp(-d*.16)));
    }`
 }))
 const foot=new T.Mesh(new T.PlaneGeometry(1.89,1.89,29,29),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;varying float d;
   void main(){v=uv-.5;vec4 c=modelViewMatrix*vec4(position,1.);d=length(c.xyz);gl_Position=projectionMatrix*c;}`,
  fragmentShader:`varying vec2 v;varying float d;
   void main(){float mask=.82*(1.-smoothstep(.09,.41,length(v)));for(int j=0;j<3;j++){float u=.34+float(j)*2.0944;mask=max(mask,1.-smoothstep(.04,.12,length(v-vec2(sin(u),-cos(u))*.257)));}gl_FragColor=vec4(.007,.036,.042,mask*.87*exp(-.12*d));}`
 }))
 foot.geometry.rotateX(-Math.PI/2)
 mesh.add(halo,foot)
 mesh.userData.relocate=(x,y,z)=>{
  const a=foot.geometry.attributes.position
  for(let i=0;i<a.count;i++)a.setY(i,view.seaFloor(x+a.getX(i),z+a.getZ(i))-y+.023)
  a.needsUpdate=true
 }
 view.scene.add(mesh)
 return mesh
}

