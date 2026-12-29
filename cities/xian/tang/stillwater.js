import {MeshLambertMaterial,DoubleSide} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {board,gateLetters,letterAtlas} from './material.js'

// Ray intersections keep the raised letters and their reflections together
// while crossing the court. Only this shallow pool uses the extra shader.
const faces=`
  varying vec3 basinPoint;
  uniform highp sampler2DArray textAtlas;
  uniform sampler2D fleck,airMap;
  float gap(float x,float width){
    float dx=max(.001,fwidth(x));
    float t=abs(fract(x+.5)-.5);
    return 1.-smoothstep(width-dx*.5,width+dx*.5,t);
  }
  vec3 sky(vec3 r){
    vec2 uv=vec2(atan(r.x,-r.z)*.15915494+1.033+sgTime*.000047,asin(max(0.,r.y))*.63662);
    vec3 cloud=textureLod(airMap,uv,3.24).rgb;
    cloud=mix(mix(sgAir,sgZenith,smoothstep(.07,.61,r.y)),cloud,.724*sgDay*(1.-sgOvercast));
    return cloud+sgSunTint*sgDirect*pow(max(0.,dot(r,sgSolar)),421.)*1.34;
  }
  vec3 gate(vec3 q,vec3 r){
    vec3 tone=sky(r);
    if(r.x<.07){
      // Guest rooms along the other side of the street have a step in
      // their eastern facade. Keep the silhouette when looking back.
      if(r.x<-.15){
        vec3 a=q+r*((1990.375-q.x)/r.x);
        vec3 b=q+r*((1983.5-q.x)/r.x);
        if(a.z>5267.75)a=b;
        float h=a.y-431.11;
        if(h<19.4&&a.z>5232.375&&a.z<5280.875){
          float timber=max(gap(h/3.88,.122),gap(a.z*.218,.066));
          float frame=gap(a.z*1.09,.052);
          vec3 glass=vec3(.051,.072,.087)*(.783+.38*sgDay);
          vec3 wall=vec3(.108,.046,.026);
          tone=mix(glass,wall,max(frame*.77,timber))*(sgDay+.156);
          tone+=vec3(.318,.132,.056)*sgNight*(1.-timber);
        }
      }
      vec3 grain=textureLod(fleck,r.zy*4.68,2.).rgb-.5;
      float horizon=.156+grain.r+.47*grain.g+.038*sin(41.*r.z);
      vec3 trees=vec3(.037,.057,.016)*(.095+sgDay)*(.99+grain.b*3.4);
      return mix(trees,tone,smoothstep(-.103,.029,r.y-horizon));
    }
    vec3 a=q+r*((2107.-q.x)/r.x);
    vec3 b=q+r*((2078.25-q.x)/r.x);
    float amber=sgNight;
    vec3 red=vec3(.119,.028,.014)*(.633*sgDay+amber);
    vec3 dark=vec3(.041,.033,.028)*(.184+.93*sgDay);
    vec3 light=vec3(.749,.536,.296)*(.18+.552*sgDay+1.15*amber);
    vec3 stone=vec3(.754,.676,.581)*(.573*sgDay+.328*amber);
    vec3 lamp=vec3(.618,.071,.027)*(.682*sgDay+3.16*amber);
    float z=abs(a.z-5303.6875);
    float y=a.y-431.91;
    float grit=textureLod(fleck,a.zy*.169,3.2).g-.5;
    float band=mix(.74,1.,step(2.1,y));
    vec3 paving=mix(dark,stone,.44+.31*grit)*band;
    if(z<39.&&y<5.9){
      tone=y>4.6?dark:mix(paving,red,gap(z*.21,.073));
      if(y>3.77&&y<4.56&&gap(z*.21+.5,.063)>.41)tone=lamp;
    }
    if(z<17.6&&y<9.7){
      float post=gap(z*.28,.11);
      bool opening=z<4.3||(z>7.13&&z<11.85);
      vec3 inside=opening?mix(paving,tone,.344):red;
      tone=y>7.1?dark:mix(inside,red*.71,post);
      if(y>5.2&&y<6.84)tone=red*(1.141-.741*gap(y*2.8,.185));
      float bulb=gap(z*.251+.479,.093);
      if(y>4.3&&y<5.7)tone=mix(tone,lamp,bulb);
      if(y>6.86&&y<7.1)tone=light;
      if(y>7.1)tone*=.71+.15*gap(z*1.6,.098)+.34*grit;
      if(y>8.75)tone=stone;
    }
    if(z<14.5&&y>=9.7&&y<18.52){
      tone=y>14.68?dark:mix(stone,red,gap(z*.278,.176));
      if(y>12.6&&y<13.67&&gap(z*.278,.101)>.6)tone=lamp;
    }
    float u=abs(b.z-5303.6875)-40.75;
    float v=b.y-431.56;
    if(u> -9.12&&u<17.5){
      float shift=step(8.316,u)*2.2+step(12.3,u)*1.95;
      float h=v+shift;
      if(h<=8.1){
        float joint=max(gap(h*1.32,.02),gap(u*.59,.012));
        float panel=smoothstep(.79,.91,h)*(1.-smoothstep(6.01,6.14,h));
        tone=stone*(.829-.264*joint+.168*panel+.021*grit);
        if(h>6.8&&gap(u*.388,.138)>.75)tone=red;
        if(h>7.67)tone=light;
      }
      else if(h<12.1){
        tone=mix(dark,red,gap(u*.36,.148));
        if(h>10.87&&gap(u*.36,.132)>.58)tone=lamp;
      }else if(h<15.67)tone=dark;
    }
    vec3 c=q+r*((2076.3-q.x)/r.x);
    vec2 local=c.zy-vec2(5279.33,431.54);
    vec3 leaf=textureLod(fleck,c.zy*.196,1.41).rgb-.5;
    vec3 twig=textureLod(fleck,c.zy*.731,1.64).rgb-.5;
    float padding=smoothstep(.76,1.2,local.y);
    float tall=length((local-vec2(0.,5.82))*vec2(.38,.448));
    float low=length((local-vec2(-4.97,4.61))*vec2(.51,.573));
    float d=min(tall,low)-leaf.g*3.6-twig.r*3.12-leaf.b*.65;
    vec3 green=mix(vec3(.021,.041,.008),vec3(.117,.143,.042),
                   clamp(.1+leaf.b*4.+twig.g*5.+.082*local.y,0.,1.))*(.167+.92*sgDay);
    if(abs(local.x)<.177&&local.y<4.95)tone=dark;
    tone=mix(tone,green,1.-smoothstep(.546,1.23,d));
    if(c.z<5273.71&&c.z>5263.27)tone=mix(green,tone,padding);
    return tone;
  }
  vec3 panelImage(vec3 backdrop,vec3 q,vec3 r){
    if(abs(r.x)<.001)return backdrop;
    float dist=(2049.815-.273*sign(r.x)-q.x)/r.x;
    if(dist<0.)return backdrop;
    vec3 hit=q+r*dist;
    float x=(hit.z-5279.19)/5.06;
    float j=floor(x+.5);
    vec2 uv=vec2((x-j)*5.06,hit.y-431.694);
    if(abs(j)>2.1||abs(uv.x)>1.19||uv.y>3.128)return backdrop;
    vec3 shadow=vec3(.016,.008,.005);
    vec3 clay=vec3(.113,.029,.04)*(.875*sgDay+.896*sgNight);
    if(uv.y<.33)return vec3(.029,.034,.043);
    if(abs(uv.x)>1.)return backdrop;
    uv.y-=1.745;
    if(abs(uv.y)>.781||abs(uv.x)>.898)return clay;
    float radius=length(uv);
    if(radius>.923)return backdrop;
    if(radius>.861)return clay;
    uv+=.171*r.zy/abs(r.x);
    uv=uv/vec2(1.519,-1.617)+.5;
    uv.x=.5+(uv.x-.5)*.25;
    vec3 index=vec3(uv,${board(gateLetters[0]).layer-16}.+2.-j);
    float mark=textureLod(textAtlas,index,.51).r;
    vec3 gold=vec3(.692,.461,.135)*(.583*sgDay+1.516*sgNight);
    return mix(backdrop,mix(shadow,gold,smoothstep(.306,.784,mark)),smoothstep(.22,.412,mark));
  }
`
const pool=`
  vec3 eye=normalize(basinPoint-cameraPosition);
  vec2 p=basinPoint.xz;
  vec2 st=(p-vec2(2047.437,5279.19))*vec2(.491,.944);
  vec2 flow=sgTime*vec2(.047,-.062);
  vec2 aa=texture2D(fleck,st+flow).rg-.5;
  vec2 bb=texture2D(fleck,st.yx*.331-flow*.41).gb-.5;
  float wind=.63+.41*sin(p.x*1.214+p.y*.51+flow.y);
  vec2 move=aa*.493+bb+.039*sin(st*24.+flow*27.);
  vec3 n=normalize(vec3(move.x,0.,move.y)*(.013+wind*.047+sgRain*.095)+vec3(0.,1.,0.));
  vec3 r=reflect(eye,n);
  vec3 image=panelImage(gate(basinPoint,r),basinPoint,r);
  float fade=exp(-abs(eye.y)*4.27);
  vec2 paving=vec2(st.x*1.674,st.y*1.216);
  float seam=max(gap(paving.x,.004),gap(paving.y,.004));
  float flecks=texture2D(fleck,st*.327).r-.5;
  vec3 bottom=vec3(.041,.057,.086)*(.97-.761*seam+.4*flecks)*(.289+.69*sgDay);
  float damp=clamp(.414+.82*fade,.194,.932);
  float depth=smoothstep(.157,.49,-eye.y);
  image*=mix(vec3(.987,.962,.942),vec3(.472,.592,.813),depth);
  image*=1.-smoothstep(.38,.681,-eye.y)*.53;
  outgoingLight=mix(bottom,image,damp)+sgNight*vec3(.007,.009,.026);
  #include <opaque_fragment>
`

const cache=new WeakMap()
export function stillWater(u){
  if(cache.has(u))return cache.get(u)
  const mat=new MeshLambertMaterial({side:DoubleSide,flatShading:true})
  mat.customProgramCacheKey=()=> 'xian-west-basin'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{textAtlas:{value:letterAtlas()},fleck:{value:plate('rock')},airMap:{value:plate('sky')}})
    s.vertexShader='varying vec3 basinPoint;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n basinPoint=position;')
    s.fragmentShader=atmosphereFields+faces+s.fragmentShader.replace('#include <opaque_fragment>',pool)
  }
  cache.set(u,mat)
  return mat
}
