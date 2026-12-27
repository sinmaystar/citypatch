import * as T from 'three'
import {p,piece as assemble} from '../actors/actors-model.js'
import {plate} from '../materials/stone.js'

// Per-vertex response lets the entire body, chrome, rub strips, gauges,
// trim and light lenses keep sharing one geometry and one draw call.
export const nickel=0xc1d6d3,bezel=0x849899,steel=0x647074,polish=0xdee4de
export const tyre=0x171b20,blocks=0x23262a,sidewall=0x2d3031
export const brake=0xa91618,glassLamp=0xeaf6fd,amber=0xff952b,pearl=0xf3f6ea
export const raised=0x71746d,flank=0x101215
const finishes=new Map()
const surface=(items,rough,metal,coat,kind=0)=>{
  for(const key of items)finishes.set(key,[rough,metal,coat,kind])
}
surface([p.night,p.ink,p.dark,p.blue,p.black],.438,.42,.27,1)
surface([tyre,blocks,sidewall,flank,raised],.86,.024,.01,2)
surface([tyre],.82,.025,.031,6)
surface([p.tan,p.leather,0xc47738],.71,.025,.05,3)
surface([p.steel,steel,bezel],.309,.765,.48,4)
surface([nickel,polish],.165,.886,.82,4)
surface([brake,glassLamp,amber,pearl],.19,.136,.77,5)
surface([0x748475],.308,.391,.64)
surface([0xe7e6de,0x224456,0x26313a,0x1a2227],.278,.187,.742)
surface([0x282d30,0x323937,0x34393a,0x293134,0x242a2d],.659,.081,.064,2)
surface([0x795446,0x5b4037,0xb9926c,0xd2cdc1,0xb5b4aa,0x243641],.727,.029,.066,3)
export const surfaceData=hex=>finishes.get(hex)||basic
const basic=[.254,.207,.604,0],vinyl=[.57,.049,.14,3]
export function piece(parent,name,mat,make){
 const mesh=assemble(parent,name,mat,make)
 const geo=mesh.geometry
 if(!geo.hasAttribute('panel')&&mat.userData.coach){
   const tint=geo.attributes.color,c=new T.Color()
   const values=new Uint8Array(tint.count*4)
   const seat=name.endsWith('seat')
   for(let i=0;i<tint.count;i+=3){
     const hex=c.fromBufferAttribute(tint,i).getHex()
     const [r,m,w,k]=seat?vinyl:surfaceData(hex)
     for(let j=i;j<i+3;j++){
       values[j*4]=Math.round(r*255);values[j*4+1]=Math.round(m*255)
       values[j*4+2]=Math.round(w*255);values[j*4+3]=k
     }
   }
   geo.setAttribute('panel',new T.BufferAttribute(values,4,true))
 }
 return mesh
}

const optics=`
  varying vec3 hullP;
  varying vec4 response;
  uniform sampler2D coachSky,sideMark;
  uniform vec4 roadState;
  // Use the same bearing as the sky sphere for sharp clearcoat highlights.
  vec3 marineReflection(vec3 r){
   vec3 ground=mix(vec3(.082,.081,.073),vec3(.169,.177,.182),smoothstep(-.79,-.08,r.y));
   ground=mix(ground,vec3(.026,.188,.248),roadState.z);
   vec3 sky=mix(vec3(.63,.771,.835),vec3(.144,.366,.686),smoothstep(.06,.47,r.y));
   #ifdef REAL_SKY
    float u=atan(r.x,-r.z)*.159154943+.95216;
    float v=asin(clamp(r.y,.0,1.0))*.63661977;
    sky=mix(sky,texture2D(coachSky,vec2(u,v-.0293*sin(v*3.14159)),1.4).rgb,.79);
   #endif
   // A dark break at the shoreline, with a bright horizon above it.
   float bank=sin(13.*r.x+5.*r.z)*.027+sin(8.*r.z+18.*r.x)*.022;
   vec3 band=mix(ground,vec3(.027,.052,.062),smoothstep(-.04,.021,r.y));
   return mix(band,sky,smoothstep(.064+bank,.098+bank,r.y));
  }
  float coatHash(vec3 q){
    vec3 r=fract(q*.1059);
    r+=dot(r,r.zxy+33.77);
    return fract((r.x+r.z)*r.y);
  }
  float salt(vec3 p){
   vec3 cell=floor(p),t=fract(p);t=t*t*(3.-2.*t);
   vec3 a=vec3(1.,0.,0.),b=a.yxz,c=a.yzx;
   return mix(mix(mix(coatHash(cell),coatHash(cell+a),t.x),
                  mix(coatHash(cell+b),coatHash(cell+b+a),t.x),t.y),
              mix(mix(coatHash(cell+c),coatHash(cell+c+a),t.x),
                  mix(coatHash(cell+c+b),coatHash(cell+c+b+a),t.x),t.y),t.z);
  }
`

let stencil
function tyreInk(){
 if(stencil||typeof document==='undefined')return stencil
 const c=document.createElement('canvas')
 c.width=c.height=512
 const k=c.getContext('2d')
 k.fillStyle='black';k.fillRect(0,0,512,512)
 k.translate(256,256)
 k.textAlign='center';k.textBaseline='middle'
 function text(line,bearing,step,size,grey){
    k.fillStyle=grey
    k.font='bold '+size+'px Arial, sans-serif'
    for(let j=0;j<line.length;j++){
      k.save();k.rotate(bearing+(j+.5-.5*line.length)*step)
      k.fillText(line[j],0,-184)
      k.restore()
    }
 }
 text('BAYTRAIL  A/T',0,.117,25,'#dedede')
 text('TERRAIN',Math.PI,.126,25,'#bababa')
 text('LT 315 / 70  R18',Math.PI*.5,.059,12,'#909090')
 text('HEAVY  LOAD',-Math.PI*.5,.076,14,'#999999')
 stencil=new T.CanvasTexture(c)
 stencil.anisotropy=4
 return stencil
}
const windshield=new T.MeshPhongMaterial({
  vertexColors:true,transparent:true,specular:0xd0ebff,shininess:135,
  side:T.DoubleSide,depthWrite:false
})
export function finish(boat){
 const mat=new T.MeshStandardMaterial({vertexColors:true})
 const state=new T.Vector4(0,0,boat?1:0,0)
 const sky=plate('sky')
 const uniforms={coachSky:{value:sky},roadState:{value:state},sideMark:{value:boat?null:tyreInk()}}
 mat.userData.coach=state
 function install(s,glass){
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 hullP; varying vec4 response; '+(glass?'':'attribute vec4 panel; ')+'\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n hullP=position;response='+(glass?'vec4(0.)':'panel')+';')
  s.fragmentShader=(sky?'#define REAL_SKY\n':'')+optics+s.fragmentShader
 }
 mat.onBeforeCompile=s=>{
  install(s,false)
  s.fragmentShader=s.fragmentShader
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float mId=floor(response.w*255.+.5);
    float tyre=1.-step(.5,abs(mId-6.));
    float rubber=1.-step(.5,abs(mId-2.))+tyre;
    float trim=1.-step(.5,abs(mId-3.));
    float brightwork=1.-step(.5,abs(mId-4.));
    float optic=1.-step(.5,abs(mId-5.));
    float coat=1.-step(.5,abs(mId));
    float resolve=1.-smoothstep(.007,.036,length(fwidth(hullP)));
    float particulate=(salt(hullP*86.)-.5)*resolve;
    float dirt=salt(hullP*vec3(12.,21.,11.));
    // A fine leather/foam grain and a broader band of road splash on the
    // underbody and side of the tread. Both are local, so the finish
    // travels with the part and dies out before reaching a pixel.
    float pores=(salt(hullP*237.)-.5)*(1.-smoothstep(.0028,.0075,length(fwidth(hullP))))*trim;
    float ground=1.-smoothstep(.32,.99,hullP.y+.14*(dirt-.5));
    float brine=roadState.z*(1.-smoothstep(.03,.455,hullP.y+particulate*.043-.025*dirt));
    float roadFilm=ground*(.052+.113*dirt+.086*particulate)*(1.-roadState.z)*(1.-trim)*(1.-optic);
    vec3 base=diffuseColor.rgb;
    if(tyre>.5&&hullP.x>.159){
       vec2 tyreUV=.5+vec2(-hullP.z,hullP.y)*1.145;
       float ink=texture2D(sideMark,tyreUV).r;
       diffuseColor.rgb+=vec3(.064,.064,.057)*ink;
    }
    float oxides=brightwork*max(.0,(dirt-.61)*1.37+particulate*.16);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.236,.136,.081),.075*oxides);
    diffuseColor.rgb*=1.+particulate*(.073+.155*rubber+.103*trim)+.047*(dirt-.5)+.33*pores;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.153,.119,.079),roadFilm*(.28+.43*coat+.092*rubber));
    diffuseColor.rgb*=1.-.25*brine;
    roughnessFactor=clamp(response.x+.152*pores+.067*particulate+.068*(dirt-.5)+roadFilm+.078*oxides-.136*brine,.157,.96);
    metalnessFactor=response.y;
   `)
   .replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float fresnel=pow(1.-max(.0,dot(eye,normal)),4.);
    vec3 environment=marineReflection(reflected);
    float glint=(1.-.4*roadFilm)*(response.z*(.049+.34*fresnel)+.37*brightwork);
    outgoingLight+=environment*glint;
    // Broad storefronts and street-level shadows break up the clearcoat
    // under the horizon, without a second reflection pass for every car.
    float reflection=(1.-roadState.z)*coat*smoothstep(.66,1.08,hullP.y);
    outgoingLight*=1.+reflection*.069*sin(reflected.x*11.5+reflected.z*8.4);
    if(optic>.5){
      float redLens=step(.33,base.r)*step(base.g,.035);
      float clearLens=step(.62,base.g);
      float ridges=.70+.16*sin(hullP.y*492.)+.14*cos(hullP.x*472.);
      float wink=roadState.y*hullP.x>0.?abs(roadState.y)*2.7:0.;
      float intensity=redLens*(.18+roadState.x*3.4)+clearLens*.396+(1.-clearLens-redLens)*(.22+wink);
      outgoingLight+=base*intensity*mix(.73,ridges,resolve);
    }
    #include <opaque_fragment>
   `)
 }
 const glass=windshield.clone()
 glass.onBeforeCompile=s=>{
   install(s,true)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    float fresnel=pow(1.-abs(dot(eye,normal)),3.);
    vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    vec3 sky=marineReflection(r);
    float edge=smoothstep(.75,1.4,hullP.y);
    outgoingLight=mix(vec3(.036,.108,.135),sky,.59+.26*fresnel)+reflectedLight.directSpecular;
    diffuseColor.a=.29+.095*edge+.36*fresnel;
    #include <opaque_fragment>
   `)
 }
 return {mat,glass,state}
}
