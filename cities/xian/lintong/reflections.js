import {stillWater} from '../render/water.js'
import {ShaderMaterial,DoubleSide} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {edge} from './spring.js'
import {C,palette,palaceFields,palaceVertex} from './pigments.js'

// A short reflection ray in the pool frame hits the actual three principal
// silhouettes and the low terrace. The distant slope and tree canopy use
// filtered relief. The apparent height changes as the viewer climbs.
const fragmentShader=`
  ${palaceFields}
  vec3 skyline(vec3 view){
    float h=smoothstep(.25,.77,view.y);
    vec3 sky=mix(sgAir,sgZenith,h);
    float altitude=.17+.25*smoothstep(-.52,.7,view.z);
    float forest=1.-smoothstep(altitude-.08,altitude+.08,view.y);
    vec3 leaves=vec3(.047,.081,.038)*(.11+.89*sgDay);
    return mix(sky*.57,leaves,forest);
  }
  vec3 swatch(float x,float y,float halfWidth,float base,float high){
    float u=abs(x)/halfWidth;
    float t=(y-base)/high;
    float eave=.429+.044*pow(u,6.);
    float strut=step(.084,abs(fract(x*.357)-.5));
    vec3 plaster=vec3(.41,.368,.29);
    vec3 ink=vec3(.033,.028,.021);
    vec3 jamb=vec3(.226,.037,.017);
    vec3 wood=mix(jamb,mix(plaster,ink,.72),strut);
    if(t<.096)return vec3(.127,.122,.104);
    if(t<eave-.13)return wood;
    if(t<eave)return jamb*.61;
    if(t>.587&&t<.683&&u<.626)return wood*.62;
    return vec3(.047,.044,.04);
  }
  vec3 reflectView(vec3 p,vec3 r){
    vec3 c=skyline(r);
    if(p.x>108.){
      float k=(r.z>0.?104.-p.z:82.-p.z)/max(.016,abs(r.z))*sign(r.z);
      vec3 at=p+r*k;
      float u=r.z>0.?115.:134.6;
      if(abs(at.x-u)<(r.z>0.?13.:4.5)&&at.y<17.)c=swatch(at.x-u,at.y,13.,10.3,7.)*(.14+.86*sgDay);
      if(at.y<10.)c=vec3(.073,.11,.072)*(.11+.89*sgDay);
      return c;
    }
    float d=texture2D(rock,r.xz*2.515+r.y*6.9).r-.5;
    float day=.124+.876*sgDay;
    if(abs(r.z)>.012){
      float z=r.z>0.?46.33:-50.;
      float t=(z-p.z)/r.z;
      float x=p.x+t*r.x+4.;
      float y=p.y+t*r.y;
      if(z>0.){
        if(y<4.41&&abs(x)<31.)c=vec3(.131,.114,.097)*day;
        if(y>=4.41&&y<14.96&&abs(x)<9.36*(1.-.418*smoothstep(12.,14.64,y))){
          c=swatch(x,y,9.36,4.31,10.65)*day;
          c+=vec3(.66,.29,.084)*sgNight*exp(-abs(8.84-y)*.917);
        }
        float k=(34.63-p.z)/r.z;
        x=abs(abs(p.x+r.x*k+4.)-17.66);
        y=p.y+r.y*k;
        if(y<7.87){
          if(y>3.54&&x<3.52*(1.-.884*smoothstep(5.1,7.94,y)))c=vec3(.041,.11,.063)*day;
          if(y<3.54&&abs(x-2.04)<.27)c=vec3(.239,.039,.019)*day;
          if(x<2.29)c+=vec3(.711,.237,.058)*sgNight*exp(-abs(y-3.05)*1.67);
        }
      }else if(y<9.52&&abs(x+35.)<15.)c=swatch(x+35.,y,15.,.08,9.44)*day;
    }
    if(r.x>.01){
      vec3 point=p+r*(32.84-p.x)/r.x;
      if(abs(point.z-28.85)<9.74&&point.y<15.28)c=swatch(point.z-28.85,point.y,10.,1.91,13.47)*day;
    }
    // Willow beside the east shelter.
    vec2 axis=vec2(22.4,28.9)-p.xz;
    float depth=dot(axis,r.xz);
    vec2 cut=axis-r.xz*depth;
    float radius=length(vec3(cut,p.y+depth*r.y-7.39));
    if(radius<5.5+d*5.8&&depth>0.)c=vec3(.092,.171,.046)*day*(.851+d*2.33);
    return c;
  }
  void main(){
    vec3 p=frame(wp);
    vec3 eye=normalize(frame(cameraPosition-centre)-p);
    vec2 drift=vec2(.012,-.022)*sgTime;
    vec2 m=texture2D(rock,p.xz*.138+drift).rg-.5;
    vec2 n=texture2D(rock,p.xz*vec2(.43,.78)-drift*2.+m*.267).rg-.5;
    vec3 normal=normalize(vec3(m.x+n.x,.93,m.y+n.y)*vec3(.273,.98,.314)*(1.+sgRain*vec3(.64,0.,.64)));
    vec3 r=reflect(-eye,normal);
    vec3 green=vec3(.022,.048,.027)*(.091+.91*sgDay);
    vec3 image=reflectView(p,r);
    float reflection=.167+.62*pow(1.-max(dot(normal,eye),0.),2.48);
    vec3 colour=mix(green,image,reflection);
    vec3 sun=frame(sgLightDir);
    float glint=pow(max(0.,dot(normal,normalize(eye+sun))),643.);
    colour+=sgSunTint*glint*sgDirect;
    float shadow=1.-smoothstep(.733,1.97,abs(abs(p.x+4.)-1.69));
    colour*=1.-shadow*.29;
    gl_FragColor=vec4(air(colour),1.);
    #ifndef TONE_MAPPING
      gl_FragColor.a=${stillWater};
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const cache=new WeakMap()
export function water(root,p,u){
  if(!cache.has(u))cache.set(u,new ShaderMaterial({
    vertexShader:palaceVertex,fragmentShader,uniforms:palette(u),side:DoubleSide
  }))
  const batch=new Masonry(0)
  const small=p.kind==='lotusPond'
  if(small)batch.facade(p).floor(-p.w/2,-p.d/2,p.w/2,p.d/2,0,C.shallow)
  else batch.facade(p).floor(edge.left,edge.back,edge.right,edge.front,0,C.shallow)
  const mesh=batch.mesh(cache.get(u))
  mesh.name=small?'Huanyuan garden pond':'Nine Dragons Lake'
  mesh.castShadow=false
  root.add(mesh)
}
