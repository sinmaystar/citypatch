import {stillWater} from '../render/water.js'
import {ShaderMaterial,DoubleSide} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {dragon,gallery,landing,lights,longyin,shelter,stage} from './lakefront.js'
import {edge,lake,terraces} from './spring.js'
import {C,palette,palaceFields,palaceVertex} from './pigments.js'

// A short reflection ray in the pool frame hits the actual three principal
// silhouettes and the low terrace. The distant slope and tree canopy use
// filtered relief. The apparent height changes as the viewer climbs.
const {centre,spacing,pavilions,h}=landing
const sill=terraces[1]-lake.y
const height=longyin.eave+longyin.rise
const eave=longyin.w/2+longyin.over
const fragmentShader=`
  ${palaceFields}
  const float mid=${centre.toFixed(2)};
  const float deck=${h};
  vec3 skyline(vec3 view){
    float h=smoothstep(.25,.77,view.y);
    vec3 sky=mix(sgAir,sgZenith,h);
    float altitude=.17+.25*smoothstep(-.52,.7,view.z);
    float forest=1.-smoothstep(altitude-.08,altitude+.08,view.y);
    vec3 leaves=vec3(.018,.021,.009)*(.11+.89*sgDay);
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
      float z=r.z>0.?${(longyin.v-longyin.d/2).toFixed(2)}:-50.;
      float t=(z-p.z)/r.z;
      float x=p.x+t*r.x-mid;
      float y=p.y+t*r.y;
      if(z>0.){
        float sill=${sill.toFixed(2)},span=${eave.toFixed(3)},high=${height.toFixed(2)};
        if(y<sill&&abs(x)<31.)c=vec3(.131,.114,.097)*day;
        if(y>=sill&&y<sill+high&&abs(x)<span*(1.-.387*smoothstep(.51,.729,(y-sill)/high))){
          c=swatch(x,y,span,sill,high)*day;
          c+=vec3(.66,.29,.084)*sgNight*exp(-abs(sill+3.61-y)*.917);
        }
        float k=(${pavilions}-p.z)/r.z;
        x=abs(abs(p.x+r.x*k-mid)-${spacing});
        y=p.y+r.y*k-deck;
        float eave=${shelter.eave};
        float peak=eave+${shelter.rise};
        if(y>eave-.28&&y<peak){
          float roof=max(3.83-1.94*(y-eave),2.17-1.143*max(0.,y-eave-1.59));
          if(x<roof)c=vec3(.071,.113,.063)*day;
        }
        if(y>0.&&y<eave){
          if(min(abs(x-${shelter.r*.5}),abs(x-${shelter.r}))<.17)c=vec3(.177,.034,.021)*day;
          if(x<2.29)c+=vec3(.711,.237,.058)*sgNight*exp(-abs(y-3.05)*1.67);
        }
        vec3 wall=p+r*((${landing.front}-p.z)/r.z);
        if(abs(wall.x-mid)<${((landing.right-landing.left)/2).toFixed(2)}){
          float post=step(.431,abs(fract((wall.x-mid)/1.75)-.5));
          if(wall.y<deck)c=vec3(.24,.197,.135)*day*(.88+d*.71);
          else if(wall.y<deck+1.03&&(post>.5||wall.y<deck+.62))c=vec3(.452,.417,.338)*day;
        }
      }else if(y<9.52&&abs(x+35.)<15.)c=swatch(x+35.,y,15.,.08,9.44)*day;
    }
    if(r.x>.01){
      vec3 point=p+r*(32.84-p.x)/r.x;
      if(abs(point.z-28.85)<9.74&&point.y<15.28)c=swatch(point.z-28.85,point.y,10.,1.91,13.47)*day;
    }
    if(r.x<-.01){
      vec3 point=p+r*((${(gallery.u+gallery.w/2).toFixed(2)}-p.x)/r.x);
      float side=point.z-${gallery.v};
      float high=${(gallery.eave+gallery.rise).toFixed(2)};
      if(abs(side)<5.84&&point.y<high+.15)c=swatch(side,point.y,5.84,.15,high)*day;
    }
    if(abs(r.z)>.012){
      float reach=(${dragon.v}-p.z)/r.z;
      vec3 crest=p+r*reach;
      float x=crest.x-(${dragon.u});
      float head=1.-smoothstep(.18,1.32,abs(x+1.15));
      if(reach>0.&&abs(x)<${dragon.w/2}&&crest.y<.81+.882*head)c=vec3(.481,.461,.415)*day;
    }
    // Willow beside the east shelter.
    vec2 axis=vec2(22.46,28.9)-p.xz;
    float depth=dot(axis,r.xz);
    vec2 cut=axis-r.xz*depth;
    float radius=length(vec3(cut,p.y+depth*r.y-8.19));
    if(radius<6.32+d*5.8&&depth>0.)c=vec3(.088,.096,.021)*day*(.851+d*2.33);
    if(abs(r.z)>.012){
      ${lights.map(([x,z])=>`{
        float k=(${z.toFixed(2)}-p.z)/r.z;
        float y=p.y+r.y*k;
        float x=abs(abs(p.x+r.x*k-mid)-${x.toFixed(2)});
        if(k>0.&&y<.131&&x<(y>-.04?.348:.059))c=vec3(.015,.013,.011)*day;
      }`).join('\n')}
    }
    return c;
  }
  void main(){
    vec3 p=frame(wp);
    vec3 eye=normalize(frame(cameraPosition-centre)-p);
    vec2 drift=vec2(.012,-.022)*sgTime;
    vec2 m=texture2D(rock,p.xz*.138+drift).rg-.5;
    vec2 n=texture2D(rock,p.xz*vec2(.43,.78)-drift*2.+m*.267).rg-.5;
    vec3 normal=normalize(vec3(m.x+n.x,.93,m.y+n.y)*vec3(.133,1.,.097)*(1.+sgRain*vec3(2.4,0.,2.4)));
    vec3 r=reflect(-eye,normal);
    vec3 green=vec3(.013,.018,.008)*(.091+.91*sgDay);
    vec3 image=reflectView(p,r);
    float reflection=.124+.54*pow(1.-max(dot(normal,eye),0.),2.48);
    vec3 colour=mix(green,image,reflection);
    vec3 sun=frame(sgLightDir);
    float glint=pow(max(0.,dot(normal,normalize(eye+sun))),643.);
    colour+=sgSunTint*glint*sgDirect;
    if(p.x<108.){
      float distanceToEdge=max(abs(p.x-mid)-${stage.half},p.z-${stage.end});
      ${stage.aprons.map(([z,d])=>`distanceToEdge=min(distanceToEdge,abs(p.z-(${z.toFixed(2)}))-${(d/2).toFixed(2)});`).join('\n')}
      colour*=.43+.57*smoothstep(.0,.56,distanceToEdge);
    }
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
