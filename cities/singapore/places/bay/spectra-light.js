// Light scattered by moving spray. The water screens are folded, radial
// sheets attached to the pump heads, with projection in basin coordinates.
import * as T from 'three'
import {lightField} from './spectra-water.js'
import {lamps,arc,brass} from './spectra-plan.js'
const {min,max,abs,sin,cos,PI}=Math
const foot=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
function veil(root,name,geom,vertexShader,fragmentShader,uniforms,order=7){
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending})
 mat.forceSinglePass=true
 const m=new T.Mesh(geom,mat);m.name='Spectra / '+name
 m.renderOrder=order;m.frustumCulled=false
 root.add(m);return m
}
function setAttr(geom,attr,size,data){
 geom.setAttribute(attr,new T.InstancedBufferAttribute(Float32Array.from(data),size))
 geom.instanceCount=data.length/size
}
function plane(n,k){
 const a=new T.InstancedBufferGeometry()
 const points=[],idx=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const h=points.length/3
    points.push(i/n,j/k,0)
    if(j&&i)idx.push(h-2-n,h-1-n,h-1,h,h-1,h-n-1)
 }
 a.setAttribute('position',new T.Float32BufferAttribute(points,3))
 a.setIndex(idx)
 return a
}
const noise=`
 float rand1(vec2 st) {
   vec3 p=fract(st.xyx*vec3(.1061,.1179,.1029));
   p+=dot(p,p.zyx+31.32);
   return fract((p.x+p.y)*p.z);
 }
 float haze(vec2 st){
   vec2 i=floor(st),f=fract(st);
   f=f*f*(3.-2.*f);
   return mix(mix(rand1(i),rand1(i+vec2(1.,0.)),f.x),
        mix(rand1(i+vec2(0.,1.)),rand1(i+vec2(1.)),f.x),f.y);
 }
 float cos01(float x){return .5+.5*cos(x);}
`
const coneVert=lightField+`
 attribute vec3 baseF;
 varying vec3 sheetF;
 varying vec3 field;
 varying float falloff;
 void main(){
   float a=position.x*2.86-1.43;
   float r=.25+position.y*baseF.z;
   float x=r*sin(a);
   float t=timeF*.851;
   float z=.3*x*x/baseF.z+.873*cos(a*4.6+t)-position.y*(.974+.386*sin(t+a*8.23));
   float y=r*cos(a)-.009*x*x;
   vec3 p=vec3(baseF.x+x,y+.83,baseF.y+z);
   sheetF=vec3(a,position.y,x);
   field=p;
   vec4 clip=modelViewMatrix*vec4(p,1.);
   falloff=smoothstep(1.,6.,-clip.z)*exp(-.00000072*clip.z*clip.z);
   gl_Position=projectionMatrix*clip;
 }`
const coneFrag=lightField+noise+`
 varying vec3 sheetF;
 varying vec3 field;
 varying float falloff;
 void main(){
   float a=sheetF.x,r=sheetF.y,x=sheetF.z;
   float u=field.x,y=field.y,t=timeF;
   float k=sin(.114*u+.67*t);
   float direction=.79*a+.060*sin(7.6*a+1.498*t-.909*y);
   float streak=haze(vec2(direction*27.,r*5.-t*.663));
   float grain=haze(vec2(a*111.+streak*.27,r*14.-2.31*t));
   float lobe=haze(vec2(a*4.+1.86,r*3.41-.275*t));
   float band=smoothstep(.001,.064,r)*(1.-smoothstep(.396+.146*k+.195*lobe,.824+.181*streak,r));
   band*=1.-smoothstep(1.17,1.415,abs(a));
   float opening=cos01(.351*t+abs(u-x)*.089);
   float density=.357+.386*streak+.417*grain;
   density*=.362+.652*opening+smoothstep(.79,.99,streak)*.372;
   float fringe=cos01(6.83*a-3.11*r+1.598*t+1.318*lobe);
   float bloom=pow(cos01(5.12*direction+.637*t),11.);
   float curl=cos01(.794*length(vec2(.69*x,y-2.88))-.983*t+2.16*streak);
   vec3 primary=spectrum(u,y,1.656);
   vec3 color=mix(primary,toneF,fringe*(.143+.371*actF));
   color=mix(color,color.zxy,.131*curl);
   color*=.136+.322*fringe+.217*bloom+.416*curl;
   float strength=.743*gainF*band*density*falloff*smoothstep(.049,.652,y);
   gl_FragColor=vec4(color,strength);
   ${foot}
 }`
// The beams span source and target in 3D. A thin central shaft and a
// broader penumbra share an axis, also in the reflected view.
const beamVert=lightField+`
 attribute vec4 originF;
 attribute vec4 targetF;
 varying vec2 screenF;
 varying vec4 energyF;
 void main(){
    float i=originF.w,s=position.x,t=timeF;
    vec3 from=originF.xyz;
    float power=targetF.w;
    vec3 to=targetF.xyz;
    float family=floor(i);
    float index=fract(i);
    float f=6.283185307*index;
    float phase=t*.557+f;
    float lobe=.5+.5*sin(.763*t+f);
    if(family<.5){
       // Each head scans its own wedge. Slow convergence and release
       // break up the radiating bands into alternating fans of light.
       float wing=sin(.367*t);
       float open=.5+.5*sin(.279*t+.613);
       float pair=sin(13.*f);
       float spread=.388+.674*open;
       to.x=to.x*spread+wing*37.+pair*(1.-open)*5.14;
       to.y+=7.361*sin(phase)+4.68*sin(2.*phase)+7.15*wing*pair;
       to.z+=.46*to.x*sin(t*.23)+28.731*pair*cos(t*.238);
    }else if(family<1.5){
       to.x+=sin(t*.61+originF.x*.049)*14.;
       to.y+=6.451*sin(1.269*t+f);
       to.z+=12.34*cos(phase);
    }else if(family<2.5){
       to.x+=21.*sin(t*.372+f);
       to.y+=10.112*sin(.384*t+f);
       to.z+=10.469*sin(t*.659+f);
    }
    vec3 a=(modelViewMatrix*vec4(from,1.)).xyz;
    vec3 b=(modelViewMatrix*vec4(to,1.)).xyz;
    vec3 axis=normalize(b-a);
    vec3 side=normalize(cross(axis,a)+vec3(.0001));
    vec3 p=mix(a,b,s);
    float r=family<.5?mix(.113,.778,s):family<1.5?mix(.136,4.717,s):mix(.063,.313,s);
    float size=max(r,.0021*length(p));
    p+=side*((position.y*2.-1.)*size);
    screenF=position.xy;
    vec3 field=mix(from,to,s);
    vec3 color=spectrum(field.x,field.y,f);
    float mask=smoothstep(.046,.57,lobe)*(.21+.792*lobe);
    if(family>1.5)mask*=smoothstep(.082,.771,.5+.5*cos(.35*t+.033*from.x));
    if(family>2.5)mask=.622;
    if(family<.5){
       float breath=.5+.5*cos(t*.621+f*4.);
       float steps=.5+.5*sin(13.*f+t*.642);
       float sweep=smoothstep(.069,.51,breath*(.638+.362*steps));
       mask=(.069+.705*mask+.326*sweep)*sweep*(.312+.714*actF);
    }
    energyF=vec4(mix(color,toneF,.272*lobe),gainF*power*mask*r/size*exp(-.00000139*dot(p,p)));
    gl_Position=projectionMatrix*vec4(p,1.);
 }`
const beamFrag=`
 varying vec2 screenF;
 varying vec4 energyF;
 void main(){
    float x=2.*screenF.y-1.;
    float feather=max(.012,fwidth(x)*.37);
    float penumbra=exp(-5.6*x*x);
    float shaft=(1.-smoothstep(.014,feather+.087,abs(x)))/max(1.,feather*6.);
    float y=screenF.x;
    float flare=(shaft+.166*penumbra)*(1.-smoothstep(.387,.999,y));
    gl_FragColor=vec4(energyF.rgb,energyF.w*flare);
    ${foot}
 }`
const auraVert=lightField+`
 attribute vec4 lampF;
 varying vec2 radial;
 varying vec4 flux;
 void main(){
    vec3 p=lampF.xyz;
    vec4 a=modelViewMatrix*vec4(p,1.);
    float k=.67+.329*sin(.177*p.x+.13*p.z+timeF*2.181);
    float width=abs(lampF.w);
    vec2 xy=2.*position.xy-1.;
    if(lampF.w>0.)a.xy+=xy*width;
    else a.xyz+=mat3(modelViewMatrix)*vec3(xy.x*width,0.,xy.y*width);
    radial=xy;
    vec3 col=spectrum(p.x,p.y,.367);
    flux=vec4(col,gainF*k*smoothstep(1.,9.,-a.z)*exp(-.00000152*a.z*a.z));
    if(lampF.w<0.)flux.a*=.416;
    gl_Position=projectionMatrix*a;
 }`
const auraFrag=`
 varying vec2 radial;
 varying vec4 flux;
 void main(){
   float d=dot(radial,radial);
   if(d>1.)discard;
   float i=exp(-d*9.)*.317+.137*exp(-d*3.)+exp(-d*117.)*2.41;
   gl_FragColor=vec4(flux.rgb,flux.w*i);
   ${foot}
 }`
export function projections(root,uniforms){
 const screens=plane(88,15)
 setAttr(screens,'baseF',3,[-34.36,56.61,18.47,0,22.75,23.417,34.36,56.61,18.47])
 const sheets=veil(root,'projected vapour',screens,coneVert,coneFrag,uniforms,6)
 const lines=plane(18,1),a=[],b=[],c=[]
 function beam(x,y,z,i,X,Y,Z,p){a.push(x,y,z,i);b.push(X,Y,Z,p)}
 function glow(x,y,z,r){c.push(x,y,z,r)}
 for(let j=-13;j<=13;j++){
    const t=j/13
    beam(0,10.914,0,(j+13)/27,t*118,16.41+(1-t*t)*28.74,29.113,1.382)
 }
 for(const side of [-1,1]){
    for(let i=0;i<8;i++){
       const t=i/7
       beam(side*21.6,.967,67.63,1+i/8,side*(t*109.-31),10.82+13.68*t,12.716,.672)
       const x=side*(6.7+i*5.06),z=26.46+.888*abs(x)
       beam(x,.387,z,2+i/8,side*(t*204.-105),22.11+15.2*cos(PI*t),-41.27,1.82)
       glow(x,.217,z,2.616)
    }
    for(const x of [2.5,7.5,12.5,17.5])glow(side*x,.986,26.44-.922*x,3.26)
 }
 for(const [x,z] of lamps){
   glow(x,1.07,z,5.934);glow(x,.226,z,-11.85)
 }
 for(const x of brass){
   const z=arc(x)
   glow(x,.336,z,1.946);glow(x,.195,z,-4.94)
 }
 glow(0,10.732,.462,9.19);glow(0,4.937,2.,6.812);glow(0,1.311,4.44,10.78)
 setAttr(lines,'originF',4,a);setAttr(lines,'targetF',4,b)
 const beams=veil(root,'prism and lamp beams',lines,beamVert,beamFrag,uniforms,5)
 const lights=plane(1,1)
 setAttr(lights,'lampF',4,c)
 const halo=veil(root,'mist lighting',lights,auraVert,auraFrag,uniforms,6)
 return {sheets,beams,halo}
}
