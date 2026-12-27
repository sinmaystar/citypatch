// Jewel's motion is evaluated in the local survey frame. Carry each
// parcel by time-of-flight from the weir, rather than scrolling a fixed
// image down a tube. Subpixel drops and spray share the ballistic phase.
import * as T from 'three'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import {shading} from '../../art/sg-resort/jewel.js'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from '../buildings/glass.js'
import {landmarkTime} from '../landmarks/model.js'
import {droplets} from './droplets.js'
import {myrtle,topiary,granitePavers} from './topiary.js'
import {treadFinish} from './escalator.js'
let energy
function bouncedLight(){
 if(energy)return energy
 const [w,h,encoded]=shading
 const masks=unzlibSync(Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)))
 const layers=masks.length/(3*w*h)
 const rgba=new Uint8Array(w*h*layers*4)
 for(let j=0,i=0;j<rgba.length;j+=4,i+=3){
   rgba[j]=masks[i];rgba[j+1]=masks[i+1];rgba[j+2]=masks[i+2]
   rgba[j+3]=255
 }
 const tex=new T.DataArrayTexture(rgba,w,h,layers)
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.needsUpdate=true
 energy=tex
 return tex
}
import {cascade,sleeve,waterLight,jetTexture} from './rainfall.js'
import {waterFinish} from './water-finish.js'
const pulse=`
 vec3 reflectedSource(vec3 origin,vec3 ray,vec2 bump,float roughness){
   // Intersect a reflected sightline with the falling stream's envelope.
   // Radius follows time of flight, so the image narrows at the plinth.
   vec2 aim=vec2(dot(ray.xz,vec2(.91964,.39275)),dot(ray.xz,vec2(-.39275,.91964)));
   float d=-dot(origin.xz,aim)/max(.002,dot(aim,aim));
   vec2 hit=origin.xz+d*aim;
   float y=origin.y+ray.y*d;
   float plume=smoothstep(0.,1.03,d)*(1.-smoothstep(32.76,35.41,y));
   float t=(sqrt(.568516+19.62*max(0.,33.78-y))-.754)*.101936799;
   float w=5.448-1.714*t+.083*t*t;
   float jitter=.156*sin(17.761*(t-rainTime)+.34*hit.x);
   float streak=length(hit+roughness*(bump+vec2(.06,.031)*jitter));
   float mask=1.-smoothstep(-.33-.12*roughness,.52+roughness*.141,streak-w);
   float flash=.731+.478*bump.x+.49*bump.y+.166*jitter;
   vec3 cold=vec3(.653,.819,.892)*(.76+.429*flash);
   vec3 luminous=vapourLight(vec3(hit.x,y,hit.y))*(.614+flash*.763);
   return mask*plume*mix(cold,luminous,sgNight);
 }
`
export function coat(sg,name,fragment,{transparent=false,side=T.DoubleSide,warp='',alpha=1,spec=0x202324,hardness=47,
 vertexInputs='',fragmentInputs='',uniforms={},localView=false,deformedWorld=false}={}){
 const resolvesDepth=name==='cloud'||name==='glass vortex'
 const m=new T.MeshPhongMaterial({vertexColors:true,side,transparent,opacity:alpha,depthWrite:!transparent||resolvesDepth,
     specular:spec,shininess:hardness})
 // Keep the nearest depth for the late rail glass. The free jet uses
 // two passes. Its acrylic enclosure is split across the jet's order.
 m.forceSinglePass=!resolvesDepth
 const finish=waterFinish(sg)
 finish.material(m)
 m.customProgramCacheKey=()=> 'Changi / '+name+'/'+(finish.current?.id??'permanent')
 m.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.uniforms.rainTime=landmarkTime
   const treatment=finish.current
   Object.assign(s.uniforms,treatment?.uniforms)
   if(name==='cloud'||name==='glass vortex')s.uniforms.jetCells={value:jetTexture()}
   Object.assign(s.uniforms,uniforms)
   if(name==='travertine'||name==='myrtle')s.uniforms.jewelIrradiance={value:bouncedLight()}
   if(name==='myrtle')s.uniforms.myrtle={value:myrtle()}
   s.vertexShader=blockVertex+`
    attribute float surface;
    ${vertexInputs}
    ${localView?'varying vec3 localEye,coachNormal;':''}
    ${name==='vault'?'attribute vec4 fritCorner; varying vec4 panelEdge;':''}
    varying float cladding;
    varying vec3 interior;
    uniform float rainTime;
   `+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ${warp}
      ${name==='vault'?'panelEdge=fritCorner;':''}
      interior=transformed;
      cladding=surface;
   `).replace('#include <project_vertex>',`
      #include <project_vertex>
      ${deformedWorld?blockWorld.replace('vec4(position,','vec4(transformed,'):blockWorld}
      ${localView?`
       coachNormal=normal;
       #ifdef USE_INSTANCING
          localEye=(cameraPosition-worldBlock)*mat3(modelMatrix)*mat3(instanceMatrix);
       #else
          localEye=(cameraPosition-worldBlock)*mat3(modelMatrix);
       #endif`:''}
   `)
   if(name==='travertine')s.vertexShader=s.vertexShader.replace('#include <shadowmap_vertex>',`
     // The bus decks have large, continuous sunlit surfaces. Offset
     // only their upward shadow probe to avoid sampling the deck itself
     // in the outer taps of the sun's PCF kernel.
     #if defined(USE_SHADOWMAP)
        float probe=(surface==26. && abs(normal.y)>.944 && transformed.z>317.)?.087:0.;
        worldPosition.y+=probe;
     #endif
     #include <shadowmap_vertex>
     #if defined(USE_SHADOWMAP)
        worldPosition.y-=probe;
     #endif
   `)
   s.fragmentShader=blockFragment+`
      varying float cladding;
      varying vec3 interior;
      uniform float rainTime;
      uniform highp sampler2DArray jewelIrradiance;
      ${name==='vault'?'varying vec4 panelEdge;':''}
      uniform sampler2D myrtle;
      ${fragmentInputs}
      ${localView?'varying vec3 localEye,coachNormal;':''}
      uniform sampler2D jetCells;
      ${waterLight(treatment)}
      ${pulse}
   `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=interior;
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 eye=normalize(cameraPosition-worldBlock);
      float incidence=abs(dot(n,eye));
      float distanceEye=length(vViewPosition);
      vec3 raw=diffuseColor.rgb;
      ${fragment}
      ${name==='cloud'?treatment?.sheet??'':''}
      #include <opaque_fragment>
   `)
 }
 return m
}
const lighting=`
  float r=length(p.xz);
  float shade=smoothstep(18.,74.,r);
  float floorSide=abs(n.y);
  float garden=smoothstep(.0,7.,p.y);
  vec2 xy=mix(vec2(dot(p.xz,vec2(.62,.784)),p.y),p.xz,floorSide);
  vec2 tile=texture2D(sgGrain,xy*vec2(.144,.247)).rg-.5;
  vec3 cove=vec3(1.,.833,.634);
  vec3 wash=vec3(.49,.612,.673);
  float art=.118+.033*shade+.039*cos(p.x*.49+p.z*.59);
  float bounce=1.-smoothstep(7.,36.,r);
  vec3 sky=mix(cove,wash,garden*.84);
  float basement=1.-smoothstep(2.,4.,p.y);
  vec3 levelLight=vec3(.812,.725,.629)*basement*(.127+.052*cos(r*1.22));
  vec3 colour=outgoingLight+raw*(art*sky+levelLight);
  colour+=raw*sgNight*cove*(.143+shade*.182+art*.347)*(1.-.554*basement);
  colour*=1.-.296*basement;
  colour+=vapourLight(p)*bounce*sgNight*.098*raw;
  if(cladding==26.){
    vec2 q=xy/1.15;
    float grid=max(abs(fract(q.x)-.5),abs(fract(q.y)-.5));
    float blur=max(fwidth(q.x),fwidth(q.y));
    float reveal=smoothstep(.495-.5*blur,.499+.023*blur,grid);
    float seam=(1.-smoothstep(.001,.077,blur))*reveal;
    colour*=.941+.207*tile.x+.162*tile.y-.396*seam;
    colour+=.052*pow(1.-incidence,3.)*vec3(.763,.852,.781);
  }else if(cladding==27.){
    vec2 veins=texture2D(sgGrain,xy*vec2(.06,.242)).rg-.5;
    float line=pow(.5+.5*cos(veins.x*15.+xy.x*4.31-xy.y*3.87),11.);
    colour*=.87+.19*line+.621*veins.y;
  }else if(cladding==32.){
    ${granitePavers}
  }else if(cladding==37.){
    // Hand-glazed ceramic tiles with a shallow rolled edge. At a
    // distance the grout and edge disappear into their area average.
    vec2 tileUV=floorSide>.83?p.xz:vec2(abs(n.x)>.56?p.z:p.x,p.y);
    vec2 coord=tileUV*vec2(5.882353,8.33333);
    vec2 xyEdge=fract(coord)-.5;
    vec2 dist=(.5-abs(xyEdge))*vec2(.17,.12);
    float d=min(dist.x,dist.y);
    float dd=max(fwidth(tileUV.x),fwidth(tileUV.y));
    float edge=1.-smoothstep(.0009-.52*dd,.0019+.52*dd,d);
    float roll=exp(-380.*d);
    float mineral=texture2D(sgGrain,(floor(coord)+.5)*.0957).g-.5;
    float face=1.-smoothstep(.009,.033,dd);
    colour*=.961+face*(.175*mineral-.287*edge)+.338*tile.y;
    colour+=face*(roll*(1.-edge)*(.082+.174*xyEdge.y)+.054*edge);
    colour+=vec3(.067,.056,.04)*pow(1.-incidence,2.72);
  }else if(cladding==14.){
    vec2 planks=vec2(dot(p.xz,vec2(.75,.66)),dot(p.xz,vec2(-.66,.75))+.772*p.y);
    vec2 grain=texture2D(sgGrain,planks*vec2(.094,4.374)).rg-.5;
    colour*=.963+.58*grain.x+.117*grain.y;
  }else if(cladding==2.){
    vec3 v=reflect(-eye,n);
    vec3 sky=mix(vec3(.056,.116,.081),vec3(.684,.771,.876),smoothstep(.031,.716,v.y));
    float arc=pow(.5+.5*cos(dot(v,vec3(7.36,8.46,-3.81))),3.71);
    colour=mix(colour,sky*raw*(1.-sgNight*.72),.263+.162*arc);
    colour+=raw*arc*.069;
  }
  bool arrival=abs(p.x)<69.&&p.z< -92.1&&p.z> -184.77&&p.y<10.06;
  bool interchange=abs(p.x)>76.21&&abs(p.x)<151.36&&p.z>236.&&p.z<371.1&&p.y<18.62;
  if((abs(p.x)<107.5&&abs(p.z+10.)<83.91&&p.y<31.2)||arrival||interchange){
    // R is contact occlusion, G is the diffuse aperture of the slab
    // above this one, B is warm spill from the fitted shops and lamps.
    float y=p.y+.129;
    float k=y< -1.02?0.:y<4.18?1.:y<10.1?2.:y<15.98?3.:y<21.24?4.:y<27.18?5.:6.;
    float level=y< -1.02?-6.22:y<4.18?-1.02:y<10.1?4.18:y<15.98?10.1:y<21.24?15.98:y<27.18?21.24:27.18;
    vec2 uvBase=p.xz;
    if(arrival){
       uvBase.y+=151.;k=7.;level=4.18;
    }else if(interchange){
       uvBase-=vec2(sign(p.x)*58.,301.);
       k=y<10.1?8.:9.;level=y<10.1?4.18:10.1;
    }
    float feet=max(0.,p.y-level);
    vec2 dims=vec2(216.,168.);
    vec2 mapuv=(uvBase+vec2(108.,94.))/dims;
    vec3 ambient=texture(jewelIrradiance,vec3(mapuv,k)).rgb;
    float reach=ambient.g*.99;
    float occ=ambient.r*(.948-.833*smoothstep(.015,1.313,feet));
    float pale=clamp(1.08*reach,0.,1.);
    float under=clamp(.42+.53*pale+sgNight*.081,0.,1.);
    float beside=ambient.b*(.88+.09*tile.x);
    colour*=under;
    colour+=raw*cove*(.060*(1.-pale)+beside*(floorSide>.71?.526:.845));
    colour+=raw*vec3(.119,.142,.152)*pale*(1.-sgNight);
    if(p.y< -1.01&&r<38.){
       // Bounce from both recessed rings around the B2 opening.
       // Separate the warm soffit from the cooler return trough.
       float open=1.-smoothstep(13.1,29.17,r);
       float ledge=1.-smoothstep(.0,4.06,abs(r-10.64));
       float spillLight=.159*open+.137*ledge+.137*beside;
       // The light striking the acrylic comes from the atrium above
       // and is scattered sideways into the room behind it.
       float wrap=1.-smoothstep(5.09,19.7,r);
       float foot=smoothstep(.012,.611,p.y+6.22);
       float accent=smoothstep(11.39,17.25,r)*(1.-smoothstep(26.6,37.,r));
       vec3 fallColour=mix(vec3(.684,.712,.821),vapourLight(p)*.911,sgNight);
       colour+=raw*(.294*wrap*fallColour+vec3(1.,.722,.437)*.439*accent)*(.64+.58*foot);
       colour+=raw*.391*cove*exp(-1.37*abs(p.y+1.64))*ledge;
       colour+=raw*mix(vec3(.732,.871,.934),vec3(1.,.848,.691),smoothstep(5.,9.,r))
                *spillLight*(1.-.218*sgNight);
    }
    if(p.y<3.77&&p.z< -15.8&&p.z> -32.31&&p.x> -1.7&&p.x<19.1){
       // Two rows of menu luminaires and a warmer LED strip set
       // below the glass shelf. The serving bowl, cutlery and tiles
       // receive light from both, including after the sun goes down.
       float west=level< -2.?5.18:2.44;
       float dx=max(14.974-p.x,.0)*step(8.4,p.x)+max(p.x-west,.0)*step(p.x,8.4);
       float xfade=1.-smoothstep(.04,2.775,dx);
       float nearEnd=smoothstep(-31.12,-29.89,p.z);
       float farEnd=1.-smoothstep(-20.033,-18.718,p.z);
       if(level< -2.&&p.x<8.4)farEnd=1.-smoothstep(-24.79,-23.84,p.z);
       float foot=p.y-level;
       float low=exp(-3.279*abs(foot-1.461));
       float high=exp(-1.883*abs(foot-2.516));
       float edge=exp(-4.277*abs(foot-4.351));
       float spill=(.186+.843*low+.491*high+.663*edge)*xfade*nearEnd*farEnd;
       // The end panels face along the aisle, away from the service
       // lights. Two slim LED housings illuminate the recessed brass.
       float panelX=1.-smoothstep(1.405,3.081,min(abs(p.x-west+1.475),abs(p.x-16.455)));
       float wall=exp(-.798*abs(p.z+30.126));
       spill+=.722*panelX*wall*(.214+.616*exp(-.613*abs(foot-2.897)));
       colour+=raw*vec3(.973,.821,.606)*spill;
       if(cladding==62.){
         // A saucer shadows the counter even after it has dropped
         // below the resolution of the building-shadow map.
         float inCase=p.x<8.4?west-p.x:p.x-14.974;
         float middle=level< -2.?(p.x<8.4?-27.14:-27.53):-27.43;
         float u=mod(p.z-middle+2.693,5.38)-2.693;
         float pitch=level< -2.?(p.x<8.4?.63217:.604):.61317;
         vec2 delta=vec2(inCase-.36,mod(u+.5*pitch,pitch)-.5*pitch);
         float radius=length(delta);
         float shadow=(1.-smoothstep(.091,.249,radius))*(1.-smoothstep(1.915,2.131,abs(u)));
         vec2 grit=texture2D(sgGrain,mix(p.zy,p.xz,floorSide)*.646).rg-.5;
         float shelf=.353*exp(-4.64*abs(inCase-.184));
         float gloss=.071*pow(.5+.5*cos(u*6.116),4.72);
         colour*=.877+.374*grit.x+.531*grit.y;
         colour+=cove*(shelf+gloss)*(.411+.571*pow(1.-incidence,2.6));
         colour*=1.-.692*shadow*floorSide;
       }
    }
    if(cladding==60.||cladding==61.){
        vec2 uv=mix(p.xy+p.zy*vec2(.829,.437),p.xz,abs(n.y));
        vec2 pores=texture2D(sgGrain,uv*2.276).rg-.5;
        if(cladding==60.){
            float tone=texture2D(sgGrain,uv*.921,.65).g-.5;
            float crust=smoothstep(.28,.54,raw.r-raw.b);
            float grid=dot(p.xz,vec2(.828,.561))*192.+4.61*tone;
            float heat=.5+.5*cos(grid);
            float band=pow(heat,5.71)*crust*(1.-smoothstep(.11,2.572,fwidth(grid)));
            vec3 scorch=vec3(.232,.456,.621)*band;
            colour*=max(vec3(.126),vec3(.931+1.124*tone+1.581*pores.g+.414*pores.r)-scorch);
            colour+=raw*.047*(1.-crust);
        }else{
            vec3 r=reflect(-eye,n);
            float band=pow(max(0.,r.y),5.18);
            float shine=pow(max(0.,dot(r,vec3(.861,.478,-.179))),28.47);
            shine+=pow(max(0.,dot(r,vec3(-.727,.489,.475))),24.);
            colour*=.92+.115*pores.g-.29*smoothstep(.167,.779,-n.y);
            colour+=vec3(1.,.907,.771)*(.082*band+.436*shine+.057*pow(1.-incidence,3.65));
        }
    }
    if(cladding==26.&&floorSide>.83&&feet<.13){
       // Rough reflected light from actual sources above the slab.
       vec3 ray=reflect(-eye,n);
       vec2 aim=vec2(dot(ray.xz,vec2(.91964,.39275)),dot(ray.xz,vec2(-.39275,.91964)));
       vec2 target=uvBase+aim*(4.21/(.19+abs(ray.y)))+.271*tile;
       vec3 m=texture(jewelIrradiance,vec3((target+vec2(108.,94.))/dims,k)).rgb;
       float fresnel=.14+.267*pow(1.-incidence,3.);
       vec3 energy=vec3(.653,.766,.814)*m.g*(1.-.821*sgNight)+cove*(m.b+.116);
       colour+=energy*fresnel*(.684+tile.x*.82)*(.861-.61*ambient.r);
       colour*=1.-.171*(1.-smoothstep(0.,.717,abs(r-(p.y<0.?5.46:10.76))));
       if(arrival||interchange){
           // Reflect the actual suspended rows of LEDs. The ceiling
           // over the T2/T3 departure halls is almost two metres taller
           // than in T1. This separation matters at low viewing angles.
           bool upstairs=interchange&&k>8.5;
           float rise=(upstairs?17.43:9.337)-level;
           float slant=rise/(.037+abs(ray.y));
           float glancing=1.-smoothstep(32.,74.,slant);
           vec2 scuff=texture2D(sgGrain,p.xz*.593).rg-.5;
           vec2 ceiling=p.xz+aim*slant+(scuff*.547+tile)*(.226+.037*slant);
           float hall=(p.x>0.?82.72:86.92);
           float u=abs(ceiling.x)-hall;
           float line=upstairs?u/6.071:(ceiling.y+134.30)/2.166;
           float slats=upstairs?.5+.5*cos(u*13.455):.61+.39*cos(ceiling.x*3.182);
           float band=abs(fract(line+.5)-.5);
           float stripe=1.-smoothstep(.013,.119+.002*slant,band);
           float below=abs(ceiling.y-351.44);
           if(interchange&&!upstairs)stripe=1.-smoothstep(.071,.476,min(below,min(abs(ceiling.y-334.91),abs(ceiling.y-359.771))));
           float border=arrival?min(min(ceiling.y+179.129,-132.218-ceiling.y),62.-abs(ceiling.x)):
              min(min(ceiling.y-(p.x>0.?238.98:292.65),369.42-ceiling.y),min(u,(p.x>0.?142.24:149.41)-abs(ceiling.x)));
           float limit=smoothstep(-.22,2.24,border)*glancing;
           float wear=.426+.26*smoothstep(-.211,.246,tile.x)+.543*scuff.y;
           vec2 decor=uvBase+aim*1.266/(.05+abs(ray.y))+.585*(tile+scuff);
           float furniture=texture(jewelIrradiance,vec3((decor+vec2(108.,94.))/dims,k)).r;
           float floorAccent=(.123+.033*slats+.751*stripe)*limit*(1.-.786*furniture);
           colour+=cove*fresnel*wear*floorAccent;
           colour*=.841+.107*ambient.g-.353*furniture*fresnel;
           if(arrival&&abs(p.x)<9.2&&p.z> -134.2){
              // The T1 passage is a separate low roof below the
              // departures ramp. Its two 91 mm strips run lengthwise.
              vec2 cap=p.xz+aim*slant*.873+(scuff+tile)*(.126+.023*slant);
              float bevel=abs(abs(cap.x)-5.507);
              float strip=1.-smoothstep(.05,.264+.019*slant,bevel);
              float mask=smoothstep(-.54,1.03,min(9.19-abs(cap.x),22.802-abs(cap.y+110.12)));
              float post=pow(.5+.5*cos((cap.y+89.58)*1.307665),14.);
              colour+=cove*mask*wear*fresnel*(.106+.711*strip+.129*post);
              colour*=1.-smoothstep(7.087,9.174,abs(p.x))*.242;
           }
       }else if(k==3.&&abs(p.z-17.295)<5.152&&abs(abs(p.x)-61.304)<19.458){
           // The two terminal links sit under a low slatted soffit,
           // not the central dome. Project the view ray to the actual
           // L2 light channels and crop each row at the return wall.
           float mask=smoothstep(0.,1.04,min(5.152-abs(p.z-17.295),19.458-abs(abs(p.x)-61.304)));
           vec2 patina=texture2D(sgGrain,p.xz*vec2(.51,.74)).rg-.5;
           float run=5.168/max(.054,abs(ray.y));
           vec2 hit=p.xz+run*aim+(patina+tile)*(.296+.028*run);
           float across=abs(hit.y-17.295);
           float offset=min(abs(across-.881),abs(across-3.31));
           float channel=1.-smoothstep(.027,.252+.021*run,offset);
           float stop=smoothstep(0.,1.065,min(4.89-across,18.94-abs(abs(hit.x)-61.304)));
           float slats=.5+.5*cos((abs(hit.x)-42.371)*13.44);
           float polish=.763+.605*patina.x+.433*tile.y;
           // Look for a shopfront before the ceiling. The south side
           // ends one bay sooner at the freestanding directory.
           float side=sign(aim.y);
           float span=((side>0.?21.896:12.716)-p.z)*side/max(.02,abs(aim.y));
           float u=abs(p.x+span*aim.x+(.351+.069*span)*patina.y);
           float h=span*abs(ray.y)+(.524+.047*span)*patina.x;
           float bay=smoothstep(42.25,46.64,u)*(1.-smoothstep(-1.2,1.6,u-(side>0.?68.61:76.82)));
           float wall=bay*smoothstep(.02,.46,span)*(1.-smoothstep(3.82,5.64,h));
           float jamb=1.-smoothstep(.013,.528+.032*span,abs(fract((u-48.573)/8.211)-.5)*8.211);
           float foot=stop*(.054+.032*slats+.486*channel)+wall*(.059+.479*jamb);
           colour*=1.-mask*(.069+.251*wall);
           colour+=cove*mask*foot*polish*fresnel*(1.-.7*ambient.r);
       }else if(r<86.78&&p.y<10.3){
           float gloss=(1.-smoothstep(26.,81.1,r))*(.154+.581*pow(1.-incidence,3.41));
           vec2 ripples=texture2D(sgGrain,p.xz*vec2(.643,.817)).rg-.5;
           vec3 image=reflectedSource(p,ray,tile+.54*ripples,6.12);
           float glossTile=.622+.789*ripples.x+.648*tile.y;
           float caustic=pow(max(.0,cos(atan(p.x,p.z)*44.+1.478*ripples.y)),17.);
           float ring=r-10.958;
           float ringLight=p.y<0.?0.:exp(-1.942*abs(ring))*(.033+.068*pow(caustic,.41));
           vec3 mirrored=vec3(.0);
           if(p.y<0.){
              // Reflection of the B2 curved ceiling cove and spot
              // lights is clipped by the black base of the water wall.
              vec2 sight=p.xz+aim*4.62/max(.09,abs(ray.y))+.923*tile+.336*ripples;
              float k=length(sight);
              float tint=pow(max(.0,cos(52.*atan(sight.x,sight.y))),7.);
              float light=1.-smoothstep(.08,.587,abs(k-12.733));
              float shoulder=1.-smoothstep(.036,.264,abs(k-9.391));
              mirrored=cove*(shoulder*.311+light*tint*.446);
              if(p.y< -5.8){
                 // Polished mineral floor. Ray height at the first hit
                 // on the return cylinder clips the reflection at the
                 // B1 soffit, fading into veins and grouted tile joints.
                 vec2 dir=normalize(aim+vec2(.0001));
                 float b=dot(p.xz,dir);
                 float across=length(p.xz-b*dir);
                 float envelope=smoothstep(4.831,5.387,across+.226*ripples.y);
                 float travel=-b-sqrt(max(.01,26.194-across*across));
                 float reflectedHeight=ray.y*travel/max(.01,length(aim));
                 float sheen=(1.-envelope)*smoothstep(.0,.41,travel)
                   *(1.-smoothstep(4.1,5.16,reflectedHeight+.749*tile.x));
                 vec3 wall=mix(vec3(.512,.537,.791),vapourLight(p)*.811,sgNight);
                 mirrored=mix(mirrored,wall*(.721+.337*ripples.y),sheen);
                 vec2 seam=abs(fract(p.xz/1.178)-.5);
                 float grout=smoothstep(.493,.499,max(seam.x,seam.y));
                 colour*=(.986-.216*grout+.107*tile.y)*(.614+.386*smoothstep(5.177,5.641,r));
                 glossTile=(.803+.313*ripples.x+.468*tile.y)*(1.-.691*grout);
              }else glossTile*=.862;
           }else{
              // The canopy lattice breaks up in the semi-polished
              // stone. Re-aim each reflection by its local roughness.
              vec2 sight=p.xz+aim*27.65/max(.15,abs(ray.y))+7.64*tile+4.47*ripples;
              vec2 net=sight*vec2(.188,.216);
              vec3 crossLine=abs(fract(vec3(net,net.x-net.y)+.5)-.5);
              float lattice=1.-smoothstep(.002,.163,min(min(crossLine.x,crossLine.y),crossLine.z));
              float vault=(1.-smoothstep(42.,103.,length(sight)))*sgDay;
              mirrored=vec3(.243,.337,.413)*vault*(.747-.431*lattice);
           }
           float mask=(1.-smoothstep(49.,86.,r))*(1.-smoothstep(7.,10.,p.y));
           float interior=mix(.49,.365,sgNight)*(.81+.203*reach);
           if(p.y<0.)interior*=p.y< -1.01?1.768:1.42;
           colour*=mix(1.,interior,mask);
           colour+=(image*(.387+.518*sgNight)+mirrored)*gloss*glossTile;
           colour+=cove*(.362+.561*sgNight)*ringLight;
       }
    }
    colour*=1.-.877*occ;
    colour+=raw*.049*ambient.r;
    // At night the light atlas and the strip-light reflection both reach
    // the floor. Keep the bright stripe but compress its broad stone return.
    if(arrival||interchange||(k==3.&&abs(p.z-17.295)<6.2&&abs(p.x)>41.9)){
       float slab=floorSide*(1.-smoothstep(.043,.182,feet));
       colour*=1.-sgNight*(arrival||interchange?.292:.21)*slab;
    }
    if(!arrival&&!interchange){
       // The array bake captures self-shadowing. A warm splash from
       // accent lamps on a dark plinth gives a separate local scale.
       float lower=1.-smoothstep(.2,4.06,p.y);
       float wall=1.-floorSide;
       float tall=1.-smoothstep(19.,39.,r);
       float sn=sgNight*tall;
       colour*=1.-.173*lower*sgNight-.149*lower-.093*wall-.192*sn;
       if(cladding==26.&&p.y>26.8&&p.y<27.361)colour*=.614-.143*sgNight;
    }
  }
  // Passenger forecourts sit beyond the interior light atlas. Use
  // four narrow strips of the same volume to preserve the shadow of
  // the upper carriageway, contact under seats and the bus beacons.
  bool t2=p.z>358.&&p.z<692.&&p.x>47.&&p.x<82.;
  bool t3=p.z>358.&&p.z<687.&&p.x< -29.&&p.x> -88.;
  bool t4=p.z>2384.&&p.z<2658.&&p.x>221.&&p.x<249.;
  if((t2||t3||t4)&&p.y>3.86&&p.y<14.32){
    float y=p.y>10.02?10.213:4.18;
    float s=p.z-(t4?2026.:0.);
    float k=(y>7.?11.:10.)+(s>525.?2.:0.);
    vec2 q=vec2(p.x+(t2?-128.:t3?56.:-165.),s-(s>525.?618.:452.));
    vec3 a=texture(jewelIrradiance,vec3((q+vec2(108.,94.))/vec2(216.,168.),k)).rgb;
    float floorMask=1.-smoothstep(.001,1.19,abs(p.y-y));
    float shelter=smoothstep(354.,392.,s);
    float depth=t2?p.x-51.:t3?-p.x-53.:p.x-238.;
    float shade=smoothstep(-1.761,9.11,depth)*shelter;
    colour*=1.-shade*(y>7.?.076:.281);
    colour+=raw*a.b*cove*(.142+.218*sgNight)*shelter;
    if(cladding==26.&&floorSide>.83&&floorMask>.09){
       float wet=pow(1.-incidence,2.)*(.097+.148*sgNight);
       float lamp=(y>7.?.17:1.)*(.19+a.b*1.081);
       colour+=cove*wet*lamp*(.588+.683*tile.x)*(1.-.652*a.r);
    }
    colour*=1.-.728*floorMask*a.r;
  }
  bool retailL1=abs(p.y-6.251)<2.111&&abs(abs(p.x)-24.01)<2.933&&abs(p.z+27.636)<15.452;
  if(retailL1||(abs(p.y-12.17)<2.145&&abs(abs(p.x)-60.914)<16.803&&abs(p.z-17.306)<9.25)){
     // The short track spotlights hang above the actual display
     // counters. Each cone has a warmer core and a weak return from
     // its soffit. Preserve the shadow between adjacent shop bays.
     float row=retailL1?abs(p.x)-22.36:abs(p.z-17.306)-4.59;
     float bay=round(retailL1?(p.z+39.166)/7.686:(abs(p.x)-48.573)/8.211);
     float delta=retailL1?p.z+39.166-bay*7.686:abs(p.x)-(48.573+bay*8.211);
     float hi=p.y-(retailL1?4.18:10.1);
     bool shops=(retailL1||p.z<17.306||bay<3.);
     if(shops){
        float offset=abs(abs(delta)-(retailL1?2.485:2.66));
        float shelf=1.-smoothstep(.829,1.33,offset);
        float recess=1.-smoothstep(.742,2.81,abs(row-1.283));
        float aim=abs(offset-.823);
        float da=3.306-hi;
        float spot=1.-smoothstep(.036,.401+.28*max(0.,da),length(vec2(aim,row-1.55)));
        float kick=abs(row-3.71);
        float wall=1.-smoothstep(.156,1.152,kick);
        float spill=.41*spot+.233*recess*shelf+.181*wall+.078*recess;
        float mask=(1.-smoothstep(3.181,3.889,hi))*smoothstep(-1.612,.411,row);
        colour+=raw*spill*mask*vec3(1.,.871,.697)*(.827+.216*sgNight);
        if(cladding>37.5&&cladding<39.5){
           // Ridges on the travel cases, brass handles, watch faces,
           // glass closures and the linen of the book spines.
           float gloss=cladding>38.5?.183:.047;
           vec3 v=reflect(-eye,n);
           float band=pow(.5+.5*cos(v.x*11.64+v.z*16.81),8.93);
           colour+=raw*vec3(.157,.144,.121)*(.676+.344*sgNight);
           colour+=gloss*mix(vec3(.413,.498,.523),vec3(.987,.837,.694),band)*(.14+.609*band+.51*pow(1.-incidence,2.311));
        }
     }
  }
  // Diffuse return from the glasshouse. A dome above the forest is
  // brighter than a horizontal wall. Keep this out of retail ceilings,
  // the basement and the separate airport terminals.
  if(p.y>18.1&&r<108.){
    float scatter=smoothstep(18.1,32.1,p.y)*(1.-smoothstep(86.,108.,r));
    float light=sgDay*(.128+.232*sgDirect+.089*sgOvercast);
    colour+=raw*scatter*light*vec3(.78,.91,1.)*(.854-.273*n.y);
  }
  // Sunlight is strongest in the open throat and along the rail.
  // The stepped garden screens the gallery, particularly on the lower decks.
  float atrium=sgDay*smoothstep(2.3,4.19,p.y)*(1.-smoothstep(41.,79.,r));
  float wall=1.-smoothstep(14.,36.,p.y);
  float lightWell=(1.-smoothstep(11.,24.,r))*max(n.y,.0);
  float gain=.619+.264*(1.-wall)+.586*lightWell-.136*shade;
  colour*=mix(vec3(1.),vec3(1.148,1.039,.822)*gain,atrium);
  outgoingLight=colour;
`
const solar=`
  vec3 ray=reflect(-eye,n);
  vec3 clouds=reflectedGlazing(ray,worldBlock,distanceEye,.54);
  float fresnel=pow(1.-incidence,2.831);
  float exterior=smoothstep(92.,137.,length(cameraPosition.xz-vec2(11986.86,-9412.20)));
  exterior=max(exterior,smoothstep(29.9,43.3,cameraPosition.y));
  vec3 veil=mix(vec3(.061,.151,.174),vec3(.084,.098,.116),sgNight);
  float plane=lot(floor(vec2(n.x*54.,n.z*55.)));
  vec3 glass=clouds*vec3(.69,.84,.902)*(.724+.427*plane);
  float level=smoothstep(8.,31.,p.y);
  vec3 film=mix(veil,glass,.589+.335*fresnel);
  float glint=pow(max(0.,dot(ray,sgLightDir)),334.);
  outgoingLight=film+glint*sgSunTint*sgDirect+.139*outgoingLight;
  diffuseColor.a=.162+.286*fresnel+exterior*(.252+.217*level)+.103*plane;
  float vault=(1.-exterior)*smoothstep(26.4,31.2,p.y);
  vec3 frost=mix(vec3(.464,.637,.689),vec3(.754,.846,.871),.5+.5*plane);
  frost*=.062+.938*sgDay;
  outgoingLight=mix(outgoingLight,frost,vault*.931);
  diffuseColor.a=mix(diffuseColor.a,.683+.144*plane,vault);
  float curved=exterior*smoothstep(1.,4.,p.y)*float(abs(p.x)<105.&&abs(p.z+12.36)<79.);
  diffuseColor.a=mix(diffuseColor.a,.878+.079*plane,curved);
  outgoingLight+=curved*vec3(.139,.172,.184)*(.271+.493*plane)*sgDay;
  diffuseColor.a*=1.-.413*sgNight;
`
// Silk-screened ceramic bands stop short of the silicone pressure
// seals. The frit covers more of the upper shell at high sun angles,
// leaving a cooler view out through the smaller central triangles.
const ceramic=`
  float closeEdge=min(panelEdge.x,min(panelEdge.y,panelEdge.z));
  float fleck=panelEdge.w;
  vec2 radius=p.xz+vec2(.0,12.36);
  float ring=length(radius*vec2(.01007,.01343));
  float inside=1.-exterior;
  float opening=smoothstep(5.99,16.1,length(p.xz));
  float ceiling=smoothstep(29.7,37.4,p.y);
  float width=(.043+.052*ceiling+.028*fleck)*(.587+.413*opening);
  float blur=max(.0001,.56*fwidth(closeEdge));
  float trim=smoothstep(.014-blur,.019+blur,closeEdge);
  float frit=(1.-smoothstep(width-blur,width+blur,closeEdge))*trim;
  float dots=smoothstep(.167,.303,closeEdge)*(.056+.106*fleck);
  float white=clamp(frit*.929+dots,0.,1.);
  vec3 inner=vec3(.166,.311,.414);
  vec3 skyPane=mix(inner,vec3(.389,.524,.603),opening*.91+.039*plane);
  skyPane*=.717+.269*fleck+.137*dot(normalize(vec3(radius.x,9.,radius.y)),sgLightDir);
  vec3 ceramic=mix(vec3(.624,.674,.679),vec3(.884,.887,.845),.193+.707*fleck);
  float rib=1.-smoothstep(.016-blur,.042+blur,closeEdge);
  float glow=1.-smoothstep(6.344,19.6,length(p.xz));
  float lamp=.68+.27*sin(atan(p.x,p.z)*12.+.83+rainTime*.36);
  vec3 pearl=mix(vec3(.007,.015,.029),vec3(.068,.077,.098),white);
  pearl+=glow*lamp*(vec3(.026,.014,.024)+.56*vapourLight(p));
  vec3 dayGlass=mix(skyPane,ceramic,white);
  // Transmitted sky and reflected sky are different rays. Sample the
  // same sky atlas as the office glass, aligned to compass and wind.
  // The frit scatters the direct sun over an angle. Avoid a hard solar
  // disc on the inside of every tessellated pane.
  vec3 dayRay=-eye;
  float alt=asin(clamp(dayRay.y,0.,1.))*.63661977;
  vec2 apertureUV=vec2(atan(dayRay.x,-dayRay.z)*.15915494+.95216,alt-.0293*sin(alt*3.14159));
  apertureUV.x+=.000083*sgTime*smoothstep(.0,.16,dayRay.y)*(.531+.469*max(.12,dayRay.y))
               +dot(cameraPosition.xz,vec2(-dayRay.z,-dayRay.x))*.000017*max(.12,dayRay.y);
  vec3 transmission=textureLod(sgSky,apertureUV,3.56+1.27*white).rgb;
  float milk=smoothstep(.157,.632,transmission.r);
  float distanceToSun=max(.0,dot(dayRay,sgSolar));
  float corona=sgDirect*(.361*pow(distanceToSun,5.)+1.793*pow(distanceToSun,37.));
  float skylight=smoothstep(-.22,.57,dayRay.y)*smoothstep(-.14,.17,sgSolar.y);
  vec3 filmSky=mix(vec3(.384,.612,.755),vec3(.847,.952,.988),milk*.78+.22*white)
    +sgSunTint*corona*(1.-.41*white);
  filmSky=mix(filmSky,vec3(.592,.669,.707),.78*sgOvercast);
  float solidAngle=clamp(.362+.72*max(.0,-n.y),.0,1.);
  dayGlass+=filmSky*skylight*(.452+.587*solidAngle)*(1.-.357*white)*(.923+.107*fleck);
  float cloudTone=textureLod(sgGrain,(radius+vec2(.008*sgTime,0.))*.0087,2.1).r;
  dayGlass*=vec3(.91,.955,.94)*(.824+.235*cloudTone);
  dayGlass*=mix(vec3(1.),vec3(1.057,1.002,.839),.807*inside);
  vec3 canopy=mix(pearl,dayGlass,sgDay);
  canopy*=.846+.154*trim-.139*ceiling*ring;
  canopy+=sgSunTint*sgDirect*.17*glint*(.733-.523*white);
  outgoingLight=mix(outgoingLight,canopy,inside*.936);
  diffuseColor.a=mix(diffuseColor.a,.852+.114*white+.029*rib,inside);
  outgoingLight=mix(outgoingLight,ceramic*sgDay*.737,white*exterior*.421);
`
const metalMesh=`
  if(cladding==35.){
    // Two families of fine wires cross on the lower 75 cm of the
    // balustrade. Screen-space derivatives soften them into a light
    // haze at distance without touching the clear viewing panel.
    vec2 uv=vec2(p.x*11.471,p.y*13.649);
    vec2 mesh=vec2(uv.x+uv.y,uv.x-uv.y);
    vec2 aa=clamp(fwidth(mesh),vec2(.0001),vec2(.51));
    vec2 band=1.-smoothstep(-aa*.34,aa*.624+.03,abs(fract(mesh)-.5));
    float amount=1.-smoothstep(.063,.463,max(aa.x,aa.y));
    float screen=mix(.049,max(band.x,band.y),amount);
    diffuseColor.a=screen*.822;
    outgoingLight=(.235+.319*incidence)*mix(vec3(.208,.229,.244),vec3(.77,.813,.833),sgDay);
  }
`
const envelope=`
   vec2 facet=n.xz;
   vec2 oriented=normalize(vec2(.91964*facet.x+.39275*facet.y,.91964*facet.y-.39275*facet.x)+.0001);
   vec2 run=vec2(dot(p.xz,vec2(-oriented.y,oriented.x)),p.y);
   if(abs(n.y)>.817)run=p.xz;
   vec2 seam=run/vec2(2.717,1.637);
   vec2 aa=clamp(fwidth(seam),vec2(.0001),vec2(.34));
   vec2 edges=abs(fract(seam)-.5);
   vec2 joint=smoothstep(vec2(.478)-aa*.416,vec2(.489)+aa*.713,edges);
   float frame=max(joint.x,joint.y)*(1.-smoothstep(.019,.271,max(aa.x,aa.y)));
   vec2 grit=texture2D(sgGrain,run*vec2(.053,.136)).rg-.5;
   float pane=lot(floor(seam));
   if(cladding==28.){
     vec3 ray=reflect(-eye,n);
     vec3 view=reflectedGlazing(normalize(ray+vec3(.003,(pane-.5)*.012,.004)),worldBlock,distanceEye,.48);
     float blue=.687+.17*pane;
     float blind=lot(floor(run/vec2(5.434,5.224)));
     float shadow=smoothstep(.513,.541,fract((run.y-.47)*.173));
     vec3 cabin=vec3(.024,.046,.052)+.194*blind*vec3(.409,.392,.331)*(.187+.761*shadow);
     float cove=pow(max(0.,cos(run.y*1.246)),133.);
     vec3 interior=cabin*sgDay+vec3(.474,.387,.261)*(sgNight+.029)*(.143+.684*blind+.341*cove);
     vec3 reflection=view*vec3(.526,.682,.711)*blue;
     float fresnel=pow(1.-incidence,2.27);
     vec3 colour=mix(interior,reflection,.363+.513*fresnel);
     if(abs(n.y)>.54)colour+=.102*sgNight;
     outgoingLight=mix(colour,outgoingLight*.712+.041,frame)*(.97+.211*grit.r);
   }else if(cladding==29.){
     float ribs=.5+.5*cos(run.x*23.3);
     float near=1.-smoothstep(.017,.091,aa.x);
     outgoingLight*=.869+.082*pane+.081*ribs*near+.186*grit.r+.216*grit.g-.316*frame;
   }else if(cladding>=56.&&cladding<=59.){
     // The T3 hotel has a satin woven metal veil in front of much
     // darker guest glazing. BRDF highlights track each twisted blade.
     float roomH=p.z<141.?3.503:3.805;
     vec2 hotelGrid=vec2(run.x*.247,(p.y-(p.z<141.?8.67:13.287))/roomH);
     float occupancy=lot(floor(hotelGrid));
     float uplight=.157+.843*pow(max(0.,cos(1.67*run.x+.761)),6.);
     float base=1.-smoothstep(2.265,11.673,abs(p.y-8.58));
     if(cladding==56.){
        vec3 reflected=reflect(-eye,n);
        float sheen=.5+.5*reflected.y;
        float glint=pow(max(0.,dot(reflected,sgLightDir)),81.);
        float detail=1.-smoothstep(42.,266.,distanceEye);
        vec3 hue=mix(vec3(.49,.432,.39),vec3(.782,.861,.949),sheen);
        outgoingLight=mix(outgoingLight,raw*hue*(.477+.234*sgDay),.473);
        outgoingLight+=sgSunTint*sgDirect*glint*(.147+.407*detail);
        outgoingLight+=sgNight*raw*vec3(.689,.516,.376)*(.176+.136*sheen);
     }else if(cladding==57.){
        outgoingLight*=.956+.138*grit.g;
        outgoingLight+=raw*vec3(1.,.61,.289)*sgNight*(.079+1.612*uplight*base);
     }else if(cladding==58.){
        vec3 r=reflect(-eye,n);
        vec3 image=reflectedGlazing(r,worldBlock,distanceEye,.54);
        float reflectance=pow(1.-incidence,2.76);
        vec2 f=fract(hotelGrid);
        float occupied=smoothstep(.39,.614,occupancy);
        float strip=smoothstep(.087,.135,f.x)*(1.-smoothstep(.936,.967,f.x));
        float light=.407+.457*occupancy+.127*cos(f.x*48.);
        float blind=step(.19+f.y*.74,occupancy);
        vec3 upper=vec3(.697,.482,.271)*(.163+.837*light)*(.351+.461*blind);
        vec3 glow=mix(raw*.473,upper,sgNight*occupied*strip);
        glow+=vec3(.048,.043,.031)*sgDay*strip*occupancy;
        vec3 view=image*vec3(.516,.676,.743);
        outgoingLight=mix(glow,view,.256+.577*reflectance);
     }else{
        // The pool sees the gallery walls before any outside skyline.
        // Trace the reflected sightline in the courtyard's own frame,
        // using the dimensions and storey pitch of both room galleries.
        vec2 rel=p.xz-vec2(-115.932,221.444);
        vec2 water=vec2(dot(rel,vec2(.99973,.023218)),dot(rel,vec2(-.023218,.99973)));
        vec2 wave=texture2D(sgGrain,water*vec2(.061,.079)+rainTime*vec2(.009,-.011),1.5).rg-.5;
        wave+=.424*(texture2D(sgGrain,water.yx*vec2(.137,.038)+rainTime*vec2(.016,.009),1.4).bg-.5);
        wave+=.38*(texture2D(sgGrain,water*vec2(.025,.054)-rainTime*vec2(.023,-.013),.766).gr-.5);
        wave+=.068*sin(water.yx*vec2(4.28,10.26)+rainTime*vec2(.78,-1.13)+17.71*wave.yx);
        vec3 r=reflect(-eye,normalize(vec3(.101*wave.x,1.,.067*wave.y)));
        vec2 heading=vec2(dot(r.xz,vec2(.91027,.41398)),dot(r.xz,vec2(-.41398,.91027)));
        vec2 reach=(vec2(11.216,41.41)-water*sign(heading))/max(abs(heading),vec2(.0001));
        float wall=min(reach.x,reach.y);
        vec3 point=vec3(water,p.y)+wall*vec3(heading,r.y);
        float across=reach.x<reach.y?point.y:point.x;
        vec2 panel=vec2(across/4.194,(point.z-13.287)/3.805);
        vec2 f=fract(panel);
        float variation=lot(floor(panel));
        float parapet=1.-smoothstep(.141,.251,f.y);
        float trim=1.-smoothstep(.047,.127,abs(f.y-.924));
        float teak=1.-smoothstep(.07,.163,abs(f.x-.487));
        vec3 gallery=mix(vec3(.034,.05,.064),vec3(.132,.071,.048),teak);
        gallery+=vec3(.326,.285,.233)*trim+parapet*vec3(.176,.19,.204)*variation;
        gallery*=.173+.891*sgDay;
        gallery+=sgNight*vec3(.218,.137,.053)*(1.-smoothstep(.073,.215,abs(f.y-.856)));
        vec3 skylight=mix(vec3(.017,.026,.057),vec3(.429,.614,.791),sgDay);
        vec3 reflected=mix(gallery,skylight,smoothstep(38.655,40.452,point.z));
        // Four planting islands interrupt the sky at the trunk and
        // crown heights. The mask gets broader close to the horizon.
        float crown=0.,shadow=0.;
        for(int j=0;j<4;j++){
           float odd=float(j%2),row=float(j/2);
           vec2 island=vec2(-3.11+7.988*odd,-20.346+23.481*row+7.827*odd);
           vec2 toTree=island-water;
           float d=clamp(dot(heading,toTree)/max(.0001,dot(heading,heading)),.0,wall);
           float width=length(heading*d-toTree);
           float h=r.y*d;
           float trunk=(1.-smoothstep(.049,.247+.008*h,width))*(1.-smoothstep(11.613,13.41,h));
           vec2 delta=heading*12.061/max(.012,r.y)-toTree;
           float bearing=atan(delta.y,delta.x)+float(j);
           float radius=length(delta);
           float leaves=1.-smoothstep(1.31,2.69+.79*sin(11.*bearing)+.24*sin(29.*bearing),radius);
           crown=max(crown,max(trunk,leaves));
           shadow=max(shadow,1.-smoothstep(1.581,2.224,length(toTree)));
        }
        reflected=mix(reflected,vec3(.042,.073,.031)*(.536+.464*sgDay),.873*crown);
        float edge=min(7.607-abs(water.x-1.217),26.253-abs(water.y+4.669));
        float fresnel=.231+.584*pow(1.-incidence,2.56);
        float shimmer=.5+.5*sin(3.631*water.x-2.167*water.y+rainTime*.393+5.81*wave.x);
        float lobe=pow(max(0.,dot(r,sgLightDir)),168.);
        vec3 bed=vec3(.009,.171,.169)*(.88+.16*shimmer+.36*wave.y)*(.164+.836*sgDay);
        bed+=vec3(.037,.132,.171)*sgNight*exp(-.431*max(0.,edge));
        outgoingLight=mix(bed,reflected,fresnel)+sgSunTint*sgDirect*lobe*.673;
        outgoingLight*=.657+.343*smoothstep(0.,1.718,edge)-.44*shadow;
     }
   }else outgoingLight*=.987+.123*grit.r;
   if(p.x> -131.&&p.x< -101.&&p.y>=13.2&&p.y<40.16&&p.z>175.&&p.z<264.&&cladding!=59.){
      vec2 rel=p.xz-vec2(-115.932,221.444);
      vec2 v=abs(vec2(dot(rel,vec2(.99973,.023218)),dot(rel,vec2(-.023218,.99973))));
      float fromWall=min(12.651-v.x,42.997-v.y);
      float room=1.-smoothstep(1.351,3.253,fromWall);
      float shelf=fract((p.y-13.287)/3.805);
      float energy=.086+.361*room+.137*cos(shelf*4.77);
      float leaf=1.-smoothstep(0.,.31,shelf);
      outgoingLight+=sgNight*raw*max(.0,energy)*vec3(1.,.757,.46);
      outgoingLight*=1.-sgDay*.395*room*smoothstep(.634,.943,shelf);
      outgoingLight+=sgNight*leaf*raw*vec3(.081,.047,.023);
   }
   if(p.x< -95.&&p.x> -145.&&p.z>254.&&p.z<293.&&p.y<13.654){
       // Airport hotel lobby at the T3 connector. Lighting comes from
       // the entry canopy, ceiling coves and six pendants over the seats.
       vec2 v=p.xz-vec2(-121.655,274.689);
       vec2 a=-vec2(dot(v,vec2(.99973,.023218)),dot(v,vec2(-.023218,.99973)));
       vec2 bound=abs(a-vec2(0.,5.659));
       float under=(1.-smoothstep(10.82,11.18,bound.x))*(1.-smoothstep(10.471,11.055,bound.y));
       if(a.y<.35&&a.y> -18.48&&abs(a.x-6.131)<3.225&&p.y>4.111){
          // A lower arrival path sits directly below the L2 glazed
          // pedestrian bridge. Shade each slab from its own soffit.
          bool upper=p.y>10.009;
          float y=upper?10.1:4.18;
          float cap=upper?13.169:9.458;
          float x=abs(a.x-6.131);
          float z=a.y;
          float edge=1.-smoothstep(upper?2.661:2.971,upper?2.841:3.214,x);
          float mask=edge*smoothstep(-18.519,-17.911,z)*(1.-smoothstep(upper?-.987:-6.217,upper?.351:-3.583,z));
          float cell=mod(-z,2.289125)-1.14456;
          float lamp=1.-smoothstep(.113,1.513,length(vec2(x-1.423,cell)));
          float stud=1.-smoothstep(.036,.711,length(vec2(x-2.703,mod(-z+.154,2.289125)-.0)));
          float contact=1.-smoothstep(.041,.852,p.y-y);
          float fall=clamp((p.y-y)/(cap-y),0.,1.);
          vec3 warm=vec3(1.,.834,.654);
          float gain=(.393+.264*sgNight+.164*lamp+.136*fall)*(1.-.671*stud*contact);
          float slab=abs(n.y);
          vec3 bounce=(raw*.873+vec3(.074,.063,.051))*gain*warm*mix(.611,1.,slab);
          if(p.y<y+.073&&slab>.671){
             vec2 grain=texture2D(sgGrain,a*vec2(.211,.693)).rg-.5;
             vec2 uv=a/vec2(.925,1.147);
             float dd=max(fwidth(uv.x),fwidth(uv.y));
             vec2 edgeTile=abs(fract(uv)-.5);
             float grout=smoothstep(.497-dd*.55,.501+dd*.55,max(edgeTile.x,edgeTile.y));
             vec3 rr=reflect(-eye,n);
             vec2 aim=vec2(dot(rr.xz,vec2(-.91027,-.41398)),dot(rr.xz,vec2(.41398,-.91027)));
             float run=(cap-y)/max(.091,rr.y);
             vec2 hit=a+run*aim+(grain+.44*grit)*(.183+.027*run);
             float wall=abs(abs(hit.x-6.131)-2.698);
             vec2 q=vec2(abs(hit.x-6.131)-1.423,mod(-hit.y,2.289125)-1.14456);
             float disc=1.-smoothstep(.037,.268+.021*run,length(q));
             float line=1.-smoothstep(.022,.144+.021*run,wall);
             float roof=smoothstep(-.113,.318,min(hit.y+18.313,-hit.y));
             bounce+=(.101+.238*pow(1.-incidence,1.95))*warm*roof*(.58*disc+.85*line);
             bounce*=.986+.281*grain.g+.212*grain.r-.223*grout;
          }
          outgoingLight+=mask*bounce;
       }
       if(under>.0&&p.y<8.546){
          vec2 lamp=vec2(abs(a.x)-6.337,mod(a.y-1.2465,4.445)-2.2225);
          float light=1.-smoothstep(.761,2.141,length(lamp));
          float edge=1.-smoothstep(8.54,10.734,abs(a.x));
          float high=1.-smoothstep(7.82,8.44,p.y);
          float desk=.338/(1.+.217*dot(vec2(.541*a.x,a.y-13.452),vec2(.541*a.x,a.y-13.452)));
          float contact=.497+.503*smoothstep(.134,1.116,p.y-4.158);
          float ambient=(.298+.217*edge+desk+.658*light)*(.594+.406*high);
          float shade=smoothstep(3.74,4.133,p.y);
          outgoingLight+=raw*under*shade*vec3(1.,.786,.546)*ambient*(abs(n.y)>.739?1.:contact);
          if(a.y>15.909){
             float lightBar=.504*exp(-2.39*abs(p.y-8.043))+.412*exp(-2.67*abs(p.y-4.438));
             float spot=.614/(1.+.366*pow(abs(p.y-6.781),2.));
             float array=.373+.597*pow(.5+.5*cos(a.x*2.411),2.);
             float recess=smoothstep(16.052,16.141,a.y);
             outgoingLight=(outgoingLight+raw*vec3(1.,.78,.437)*(lightBar+spot*array))*(1.-.44*recess);
          }
          if(p.y<4.271&&a.y>.01){
             vec2 seat=vec2(abs(a.x)-7.916,mod(a.y-1.2465,4.445)-2.2225);
             float soft=1.-smoothstep(.029,.818,length(max(vec2(0.),abs(seat)-vec2(.413,1.38))));
             soft+=.671*(1.-smoothstep(.113,.493,length(lamp)));
             float underDesk=(1.-smoothstep(4.086,5.367,abs(a.x)))*(1.-smoothstep(.571,1.55,abs(a.y-12.687)));
             vec3 ray=reflect(-eye,n);
             vec2 aim=vec2(dot(ray.xz,vec2(-.91027,-.41398)),dot(ray.xz,vec2(.41398,-.91027)));
             vec2 rough=texture2D(sgGrain,a*vec2(.086,.54)).rg-.5;
             vec2 hit=a+aim*4.109/max(.061,ray.y)+.263*grit+.31*rough;
             float limit=(1.-smoothstep(9.623,11.442,abs(hit.x)))*(1.-smoothstep(7.783,9.834,abs(hit.y-8.15)));
             float wash=pow(max(0.,cos((hit.x+2.037)*1.545)),11.);
             float bright=pow(wash,4.)*.314+wash*.146;
             vec2 shadeLamp=vec2(abs(hit.x)-6.34,mod(hit.y-1.2465,4.445)-2.2225);
             bright+=.305*(1.-smoothstep(.081,.857,length(shadeLamp)));
             vec3 polish=vec3(1.,.793,.543)*bright*limit*(.567+.841*incidence);
             float returnLamp=.383*light;
             float veins=cos(rough.r*11.721+a.x*1.19-a.y*3.68);
             float line=pow(.5+.5*veins,7.84);
             float stone=.813+.331*rough.g+.211*grit.g+.113*line;
             float skirting=min(10.883-abs(a.x),16.311-a.y);
             float wallAO=.62+.38*smoothstep(.029,1.26,skirting);
             outgoingLight=(outgoingLight*stone+polish+vec3(.073,.049,.028)*returnLamp)
                         *(.931-.646*underDesk-.562*soft)*wallAO;
          }else if(p.y<4.271&&a.y<=.01){
             vec2 bed=vec2(mod(abs(a.x)-4.418,1.49)-.745,a.y+1.216);
             float shade=(1.-smoothstep(.36,1.073,length(bed)))*smoothstep(4.059,4.673,abs(a.x));
             vec2 grout=abs(fract(a/vec2(1.212,.763))-.5);
             float seam=smoothstep(.486,.501,max(grout.x,grout.y));
             vec2 speckle=texture2D(sgGrain,a*vec2(.181,.336)).rg-.5;
             outgoingLight*=(.891+.336*speckle.x+.283*speckle.g-.148*seam)*(1.-.709*shade);
          }
       }
       if(a.x>2.23&&a.x<14.501&&a.y>-.283&&a.y<16.64&&p.y<12.946){
          float upper=smoothstep(9.157,10.057,p.y);
          float stair=smoothstep(10.912,11.147,a.x);
          float lamps=.756+.22*cos(a.y*4.689);
          float wash=.473+.188*cos(a.x*2.314);
          float amount=mix(upper*wash,.418+.314*lamps,stair);
          outgoingLight+=raw*vec3(1.,.793,.58)*amount;
          if(upper>.0){
             vec2 printCentre=vec2(a.x-2.688,mod(a.y-3.722,3.838)-1.919);
             float row=smoothstep(3.78,4.681,a.y)*(1.-smoothstep(14.793,15.31,a.y));
             float lamp=row*exp(-1.791*abs(p.y-12.412)-.623*dot(printCentre,printCentre));
             outgoingLight+=raw*vec3(1.,.838,.624)*lamp*1.413;
             if(p.y<10.167&&a.x<10.863&&a.y>.0){
                float run=mod(a.y-3.011,5.214)-2.607;
                vec2 corner=max(vec2(.0),abs(vec2(a.x-8.756,run))-vec2(.423,1.539));
                float shadow=(1.-smoothstep(.029,.516,length(corner)))*step(3.147,a.y)*step(a.y,13.173);
                shadow=max(shadow,.917*(1.-smoothstep(.126,.463,length(vec2(a.x-7.093,run)))));
                float edges=min(min(a.x-2.598,10.78-a.x),16.21-a.y);
                float contact=.616+.384*smoothstep(.041,1.42,edges);
                outgoingLight*=contact*(1.-.718*shadow);
             }
          }
          if(stair>.5&&n.y>.74){
             float toe=abs(fract((a.y-2.437)/.31857)-.5);
             outgoingLight*=.711+.261*smoothstep(.083,.411,toe);
          }
       }
       if(cladding>=63.&&cladding<=66.){
          // Tailor the grain to the fabric, turned metal and quarter-
          // sawn panels. Keep texture coordinates fixed in the foyer,
          // including the curved returns where a normal varies.
          vec2 h=abs(n.y)>.68?a:vec2(a.x+.73*a.y,p.y);
          vec3 r=reflect(-eye,n);
          if(cladding==63.){
             vec2 knit=texture2D(sgGrain,h*vec2(.952,1.827)).rg-.5;
             vec2 threads=h*148.51;
             float warp=.5+.5*cos(threads.x)*sin(threads.y);
             float yarn=warp*(1.-smoothstep(.42,2.69,length(fwidth(threads))));
             float rim=pow(max(0.,1.-incidence),2.6);
             float depth=1.-smoothstep(.271,.829,abs(n.y));
             outgoingLight*=.916+.611*knit.r+.294*knit.g+.183*yarn-.113*depth;
             outgoingLight+=vec3(.084,.063,.058)*rim*(.297+.703*max(0.,r.y));
          }else if(cladding==64.){
             vec2 fibres=texture2D(sgGrain,h*vec2(.786,.038)).rg-.5;
             vec2 grain=texture2D(sgGrain,h*vec2(.224,.11)+fibres*.004).bg-.5;
             float ring=.5+.5*sin(h.x*41.23+12.41*fibres.r+23.64*grain.y);
             outgoingLight*=.976+.516*fibres.g+.251*grain.g+.163*ring;
             outgoingLight+=vec3(.062,.042,.028)*pow(1.-incidence,2.463);
          }else if(cladding==65.){
             float spec=pow(max(0.,dot(r,vec3(.46,.82,-.341))),29.);
             spec+=.63*pow(max(0.,dot(r,vec3(-.623,.759,.189))),17.);
             float halo=pow(1.-incidence,4.476);
             outgoingLight*=.713+.204*max(0.,n.y)+.341*grit.y;
             outgoingLight+=vec3(.451,.354,.187)*(.247*halo+.711*spec);
          }else{
             vec2 m=texture2D(sgGrain,h*vec2(.177,.54)).rg-.5;
             float ribbon=pow(.5+.5*cos(h.y*9.45+12.73*m.r),8.);
             vec2 uv=(a-vec2(2.498,0.))/vec2(.702,.714);
             vec2 footprint=max(vec2(.0004),fwidth(uv));
             vec2 edges=abs(fract(uv)-.5);
             vec2 cracks=smoothstep(.489-.41*footprint,.498+.594*footprint,edges);
             vec2 coverage=cracks*(1.-smoothstep(vec2(.023),vec2(.174),footprint));
             outgoingLight*=.903+.562*m.y+.197*m.r+.093*ribbon-.261*max(coverage.x,coverage.y);
             vec2 aim=vec2(dot(r.xz,vec2(-.91027,-.41398)),dot(r.xz,vec2(.41398,-.91027)));
             vec2 hit=a+aim*2.554/max(.112,r.y)+.23*m;
             float limit=(1.-smoothstep(3.731,4.731,abs(hit.x-6.673)))*(1.-smoothstep(7.7,8.703,abs(hit.y-8.346)));
             float line=abs(fract((hit.x-2.914)/2.713+.5)-.5);
             outgoingLight+=vec3(.317,.263,.208)*limit*(1.-smoothstep(.036,.159,line));
          }
       }
   }
`
const water=`
  vec2 st=p.xz;
  float r=length(st);
  vec2 rip=texture2D(sgGrain,st*.263+vec2(.016,-.062)*rainTime).rg-.5;
  vec2 crosswave=texture2D(sgGrain,st*.873+vec2(-.091,.042)*rainTime).rg-.5;
  float phase=9.73*r-rainTime*5.632+rip.x*2.78;
  float fall=.5+.5*cos(phase);
  vec2 radial=st/(.00001+r);
  float footprint=fwidth(phase);
  vec2 offset=rip*.093+crosswave*.052+radial*(fall-.5)*.049/(1.+footprint*footprint);
  if(p.y<0.)offset*=2.17;
  vec2 tilt=vec2(.91964*offset.x-.39275*offset.y,.39275*offset.x+.91964*offset.y);
  vec3 ray=reflect(-eye,normalize(vec3(tilt.x,1.,tilt.y)));
  float zenith=clamp(ray.y,.031,1.);
  vec2 aim=vec2(dot(ray.xz,vec2(.91964,.39275)),dot(ray.xz,vec2(-.39275,.91964)));
  // Reflect the three architectural layers under the dome. The upper
  // floor is alternately open to the sky and crossed by the steel grid.
  vec2 hit=st+aim*(33.81/zenith);
  float outer=length(hit);
  vec2 tri=vec2(dot(hit,vec2(.278,-.086)),dot(hit,vec2(.161,.326)));
  vec3 line=abs(fract(vec3(tri,tri.x-tri.y)+.5)-.5);
  float seal=1.-smoothstep(.004,.057,min(min(line.x,line.y),line.z));
  float blur=1.-smoothstep(.046,.469,max(fwidth(tri.x),fwidth(tri.y)));
  vec3 cool=vec3(.541,.704,.761)*(.673-seal*blur*.44);
  vec2 arbours=(st+aim*29./zenith)*vec2(.153,.14);
  vec2 foliage=texture2D(sgGrain,arbours).rg-.5;
  float shade=.468+.216*sin(dot(arbours,vec2(.726,.366)))+.419*foliage.x+.247*foliage.y;
  vec3 green=mix(vec3(.022,.057,.033),vec3(.129,.207,.119),clamp(shade,.0,1.));
  float garden=smoothstep(26.,54.,outer+14.31*foliage.x);
  vec3 hull=mix(cool,green,garden);
  // The shop arcades and changing track position are seen at a lower
  // elevation than the roof and break up the long reflection.
  vec2 mall=st+aim*(39./max(.091,length(aim)));
  float wall=39.*zenith/max(.091,length(aim))+p.y;
  float angle=atan(mall.y,mall.x);
  float timber=.22+.78*pow(.5+.5*cos(angle*27.+.63),3.);
  float cove=(1.-smoothstep(.01,.382,abs(wall-9.342)))*(.53+.813*timber);
  vec3 shopping=vec3(.096,.070,.042)*(.573+.246*sin(angle*56.));
  shopping+=vec3(1.,.716,.384)*(cove*.847+.081*timber);
  hull=mix(shopping,hull,smoothstep(9.61,14.38,wall));
  vec2 railHit=st+aim*((15.14-p.y)/zenith);
  float deck=1.-smoothstep(3.87,4.73,abs(railHit.y+16.068));
  hull=mix(hull,vec3(.143,.146,.148)+.037*cos(railHit.y*5.),deck);
  /* reflected objects */
  float glare=pow(max(0.,1.-incidence),3.);
  float lightRing=1.-smoothstep(.037,.268,abs(r-(p.y<.0?5.32:7.156)));
  float foam=smoothstep(.16,.63,.267+.612*rip.x+.414*crosswave.y+.262*fall);
  vec3 poolNight=mix(hull*.374,vapourLight(p)*.187,.689);
  vec3 cloud=mix(hull,poolNight,sgNight);
  vec3 image=reflectedSource(p,ray,rip+offset,1.187);
  outgoingLight=cloud*(.391+.537*glare)+vec3(.009,.023,.021)+lightRing*vec3(.327,.266,.174);
  outgoingLight+=image*(.297+.418*glare+.188*sgNight);
  if(p.y<0.){
     float churn=(1.-smoothstep(1.276,5.126,r+1.381*crosswave.y));
     vec3 light=mix(vec3(.144,.19,.21),.145*vapourLight(p),sgNight);
     outgoingLight=outgoingLight*(.562-.37*sgNight)+light*(.18+churn*1.239+foam*.759);
  }else{
     float squall=pow(.5+.5*sin(11.74*r-rainTime*3.176+crosswave.x*5.+rip.y*7.11),4.);
     outgoingLight+=cloud*squall*glare*.172;
     float microPhase=121.7*r-11.61*rainTime+5.*crosswave.x+rip.x*11.;
     float blur=fwidth(microPhase);
     float ridge=.5+.5*sin(microPhase)/(1.+blur*blur);
     float lace=ridge*ridge;
     float overflow=1.-smoothstep(7.16,7.575,r);
     vec3 fizz=mix(vec3(.677,.741,.699),.428*vapourLight(p),sgNight);
     vec3 daylight=vec3(.71,.777,.51);
     outgoingLight*=mix(daylight,vec3(.816,.792,1.),sgNight);
     outgoingLight=mix(outgoingLight,fizz*(.431+.429*lace+.518*foam),overflow);
  }
`
const fallVertex=`
  float fallTime=(sqrt(.568516+19.62*max(0.,33.78-position.y))-.754)*.101936799;
  float phase=rainTime-fallTime;
  float angle=atan(position.z,position.x);
  float froth=smoothstep(.01,2.45,fallTime);
  float displacement=.196*sin(11.*angle+phase*2.13)+.158*sin(27.*angle-phase*4.067)
      +.139*sin(51.*angle+phase*2.91+sin(13.*angle+phase));
  float curtain=.219*sin(5.*angle+phase*1.424+.26*sin(11.*angle-.513*phase))
             +.088*cos(19.*angle+.346*phase)+.098*sin(3.*angle-.97*phase);
  float sheetWidth=-.164*sin(fallTime*1.42)+.127*cos(phase*.718)*froth;
  transformed.xz+=normalize(position.xz)*((displacement*.877+curtain)*froth+sheetWidth);
`
export function jewelMaterials(sg){
 // Prime the cut-leaf texture before the shared ready() barrier. A
 // direct jump to level five must already have foliage on its first draw.
 if(typeof document!=='undefined'&&typeof __SURFACES__!=='undefined')myrtle()
 const shade=coat(sg,'travertine',lighting)
 const pool=coat(sg,'dark pool',water)
 return {
   Jewel:shade,
   Tread:coat(sg,'escalator',treadFinish),
   Hedge:coat(sg,'myrtle',topiary,{spec:0x0a0c07,hardness:13}),
   Terminal:shade,
   Apron:coat(sg,'terminal envelope',envelope),
   Aperture:coat(sg,'aperture',`
      // Preserve the opening to the sky. Only the wall of atomised
      // water along the spillway should read as a luminous ring.
      float radial=length(p.xz)/5.46;
      vec2 fog=texture2D(sgGrain,p.xz*.31+vec2(.011,.014)*rainTime).rg;
      float spray=smoothstep(.52,.985,radial+.096*(fog.x-.5));
      float rising=smoothstep(.21,.92,radial)*fog.y;
      outgoingLight=mix(vec3(.72,.82,.84)+.3*sgDirect*sgSunTint,
                        vapourLight(p)*1.24,sgNight);
      diffuseColor.a=.026+.48*spray+.13*rising;
   `,{transparent:true,side:T.FrontSide}),
   Lamps:new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,color:0xfffdee}),
   Roof:coat(sg,'vault',solar+ceramic,{transparent:true}),
   Cladding:coat(sg,'apron',solar,{transparent:true}),
   Glass:coat(sg,'display glazing',`
     vec3 ray=reflect(-eye,n);
     float edge=pow(1.-incidence,3.);
     float lights=pow(max(.0,cos(ray.x*21.+ray.y*9.)),17.);
     vec3 reflected=mix(vec3(.137,.127,.114),vec3(.644,.673,.663),smoothstep(.18,.72,ray.y));
     outgoingLight=reflected+lights*vec3(.213,.184,.151);
     diffuseColor.a=.155+.488*edge;
     bool sideBay=abs(p.y-6.14)<1.967&&abs(abs(p.x)-23.31)<1.114&&abs(p.z+27.636)<15.329;
     bool linkBay=abs(p.y-12.04)<1.941&&abs(abs(p.x)-60.91)<16.415&&abs(abs(p.z-17.306)-5.60)<1.02;
     if(sideBay||linkBay){
        // Intersect the reflection with the real ceiling height and
        // its linear lamps. Use the nearest opposite fascia to cut
        // the reflection off when seen through a door return.
        vec2 r=vec2(dot(ray.xz,vec2(.919645,.39275)),dot(ray.xz,vec2(-.39275,.919645)));
        float lightY=sideBay?9.359:15.282;
        float d=(lightY-p.y)/max(.004,ray.y);
        vec2 h=p.xz+d*r;
        float inside=sideBay?
          (1.-smoothstep(3.43,4.11,abs(abs(h.x)-18.61)))*(1.-smoothstep(14.93,15.76,abs(h.y+27.63))):
          (1.-smoothstep(4.36,4.867,abs(h.y-17.295)))*(1.-smoothstep(18.,19.01,abs(abs(h.x)-61.31)));
        float bar=sideBay?abs(abs(h.x)-18.433):abs(abs(abs(h.y-17.295)-2.0955)-1.2145);
        float width=.067+min(.179,d*.005);
        float bright=(1.-smoothstep(.02,width,bar))*inside;
        vec3 dark=mix(vec3(.037,.034,.029),vec3(.086,.101,.099),smoothstep(-.637,.323,ray.y));
        vec3 tint=mix(dark,vec3(.228,.189,.143),.7*inside);
        vec3 warm=vec3(1.,.876,.653);
        // Opposing bays and their bright mullions remain visible
        // in glass below the ceiling, especially at grazing angles.
        float plane=sideBay?abs(p.x)-16.18:(p.z>17.?p.z-12.716:21.896-p.z);
        float run=abs(plane)/max(.026,abs(sideBay?r.x:r.y));
        float other=sideBay?p.z+r.y*run:abs(p.x+r.x*run);
        float height=p.y+run*ray.y-(sideBay?4.18:10.1);
        float size=sideBay?7.686:8.211;
        float col=fract((other-(sideBay?-39.168:48.573))/size)-.5;
        float dist=abs(col*size);
        float lit=1.-smoothstep(.243,.743+.021*run,dist);
        float end=sideBay?abs(other+27.646)-15.36:abs(other-60.89)-16.498;
        float rim=(1.-smoothstep(-.714,.111,end))*smoothstep(-.051,.415,height)*(1.-smoothstep(3.64,4.62,height));
        float transom=smoothstep(3.736,3.917,height);
        vec3 interiorGlow=warm*rim*(.187*lit+.064*transom);
        outgoingLight=tint+interiorGlow+warm*(1.433+.254*sgNight)*bright;
        float realHeight=p.y-(sideBay?4.18:10.1);
        float etch=1.-smoothstep(.002,.009+min(.009,.001*distanceEye),abs(abs(realHeight-1.016)-.033));
        float across=sideBay?p.z:p.x;
        etch*=smoothstep(.38,.62,sin(across*78.61))*(1.-smoothstep(4.,10.,distanceEye));
        outgoingLight+=vec3(.431,.462,.404)*etch;
        diffuseColor.a=.138+.381*edge+.061*bright+.129*etch;
     }
   `,{transparent:true}),
   Guard:coat(sg,'glass guard',solar+'\n diffuseColor.a*=.641;'+metalMesh,{transparent:true}),
   'free fall':coat(sg,'cloud',cascade,{transparent:true,warp:fallVertex,deformedWorld:true}),
   'acrylic column':coat(sg,'glass vortex',sleeve,{transparent:true,side:T.BackSide}),
   'acrylic interior':coat(sg,'glass vortex',sleeve,{transparent:true,side:T.FrontSide}),
   'reflecting pool':pool,
 }
}
export function rainCurtain(root,sg){
 const drops=droplets(root,sg)
 return (d,t,p)=>{drops.visible=d<184.3&&p.y<57}
}






