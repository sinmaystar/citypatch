import {firstLamp,interval} from './dayan.js'
import {faceDirection} from '../render/face.js'
import {lobbyStone} from './lobbystone.js'
import {DoubleSide,MeshBasicMaterial,MeshLambertMaterial} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {ribbons,threshold} from './ribbons.js'

const cache=new WeakMap()
const varying=`
  varying vec3 prismPoint,prismPaint;
  varying vec2 prismPanel;
  varying float prismKind;
`
const optics=`
  ${faceDirection}
  uniform sampler2D prismSky,prismRock;
  float tenant(vec2 cell){
    vec3 d=fract(cell.xyx*vec3(.171,.231,.147));
    d+=dot(d,d.zxy+27.681);
    return fract((d.y+d.z)*d.x);
  }
  float joint(float t,float h,float feather){
    float f=abs(fract(t+.5)-.5);
    float w=clamp(feather*.57,.0004,.43);
    float s=1.-smoothstep(h-w,h+w,f);
    return mix(s,2.*h,smoothstep(.26,.86,feather));
  }
  vec3 skyPanel(vec3 n,vec3 ray,float scale){
    vec3 r=reflect(ray,n);
    vec2 uv=vec2(atan(r.x,-r.z)*.159154943+1.033+sgTime*.000047,asin(clamp(r.y,0.,1.))*.63662);
    vec3 air=mix(sgAir,sgZenith,smoothstep(.01,.64,r.y));
    vec3 cloud=textureLod(prismSky,uv,scale).rgb;
    vec3 sky=mix(air,cloud,.74*sgDay*(1.-sgOvercast))*vec3(.924,.947,.994);
    sky+=sgSunTint*sgDirect*pow(max(0.,dot(r,sgSolar)),657.)*2.617;
    vec3 bank=prismPoint+r*163.;
    float tree=tenant(floor(bank.xz*.0521));
    float lane=tenant(floor(bank.xz*.0148));
    float level=452.+lane*lane*67.+tree*5.;
    float soft=2.72+scale*1.347;
    vec3 city=mix(vec3(.031,.064,.042),vec3(.236,.213,.202),lane);
    vec3 blocks=mix(sgAir,city,.62)*sgDay;
    blocks+=smoothstep(.763,.97,tenant(floor(bank.xy*.3)))*vec3(.14,.092,.051)*sgNight;
    float down=1.-smoothstep(-.368,-.073,r.y);
    blocks=mix(blocks,vec3(.064,.083,.089)*sgDay,down);
    return mix(blocks,sky,smoothstep(-soft,soft,bank.y-level));
  }
`
const facade=`
  vec3 p=prismPoint;
  vec2 st=prismPanel;
  vec3 n=surfaceFace(p);
  vec3 ray=normalize(p-cameraPosition);
  float grazing=pow(1.-max(0.,dot(n,-ray)),4.);
  float wet=sgWet*(.12+.25*abs(n.y));
  vec3 hue=prismPaint;
  float code=prismKind;
  vec2 fine=fwidth(st);
  float grain=texture2D(prismRock,vec2(p.x+p.z,p.y)*.19).r-.5;
  vec3 spec=vec3(0.);
  if(code<.5){
    hue*=.837+.25*grain;
    spec=skyPanel(n,ray,4.17)*(.059+.251*grazing+wet*.216);
  }else if(code<3.5){
    bool suites=code>2.5;
    float terrace=suites?28.01:22.12;
    float pitch=suites?3.185:4.2;
    float rise=st.y-terrace;
    bool podium=rise<0.;
    float y=rise/(podium?5.53:pitch);
    float fy=fwidth(y);
    float nearDetail=1.-smoothstep(.26,.92,max(fine.x,fy));
    vec2 cell=floor(vec2(st.x,y));
    float room=tenant(vec2(floor(cell.x*.5),cell.y+floor(p.z*.001)));
    float blind=tenant(cell);
    vec2 a=fract(vec2(st.x,y));
    float tilt=(room-.5)*.024;
    vec3 film=normalize(n+vec3(tilt*.7,tilt+.006*(a.y-.5),tilt*.5)*nearDetail);
    float column=joint(st.x,.024,fine.x);
    float lintel=joint(y,.034,fy);
    float gasket=joint(st.x-.065,.009,fine.x)*nearDetail;
    float sill=joint(y-.099,.078,fy);
    float ink=max(column,lintel);
    vec3 sky=skyPanel(film,ray,2.16+sgRain*1.7);
    vec3 shine=sky*mix(vec3(.473,.568,.612),vec3(.769,.818,.884),grazing);
    shine*=.881+.109*room+.067*blind;
    shine=mix(shine,shine*.383,sill);
    hue*=.321+.228*room;
    hue=mix(hue,vec3(.087,.111,.126),sill);
    hue=mix(hue,vec3(.194,.209,.211),ink);
    float glow=joint(y+.029,.026,fy);
    float luminous=podium?.056:.512;
    float lamp=smoothstep(suites?.756:.636,.812,room);
    float ceiling=joint(y-.816+.093*ray.x,.047,fy);
    float floorWash=.37+.38*a.y+.64*ceiling;
    float shades=1.-smoothstep(.6,.76,blind)*smoothstep(.39,.75,a.y);
    float visible=(1.-sill*.92)*(.81+.19*shades);
    vec3 light=mix(vec3(.734,.467,.234),vec3(.658,.763,.836),suites?.0:smoothstep(.41,.79,blind));
    if(podium){
      lamp=.461+.243*blind;
      light=vec3(.736,.455,.216);
    }
    vec3 amber=light*lamp*visible*floorWash;
    vec3 media=facadeHue(p)*luminous*(1.+.34*grain);
    spec=shine*(.801+.087*wet)*(1.-ink*.894-.064*gasket);
    spec+=sgNight*(amber*(.446-.339*ink)+media*glow);
  }else if(code<5.5){
    float r=st.x*2.563;
    float f=fwidth(r);
    float ridge=joint(r,.101,f),groove=joint(r-.281,.107,f);
    float rib=joint(st.x*.389,.016,fine.x*.389);
    float seam=joint(st.y*.22,.013,fine.y*.22);
    hue*=.721+.251*ridge-.426*groove-.317*max(seam,rib)+.117*grain;
    if(code>4.5)hue*=.61;
    vec3 sky=skyPanel(n,ray,4.12);
    spec=sky*(.121+.25*grazing+.157*wet)*(.813+.32*ridge);
    spec+=sgNight*(.062+.087*rib)*facadeHue(p);
  }else if(code<6.5){
    vec2 uv=p.xz*1.27;
    float plateJoint=max(joint(uv.x,.022,fwidth(uv.x)),joint(uv.y,.022,fwidth(uv.y)));
    hue*=.771+.17*grain-.283*plateJoint;
  }else if(code<7.5){
    hue*=.739+.239*grain;
    float led=1.-smoothstep(.093,.127,abs(fract(st.x*1.7)-.5));
    float weight=mix(.86,1.-led*.37,1.-smoothstep(.18,.64,fine.x));
    spec=sgNight*facadeHue(p)*weight*.954;
  }else if(code<8.5){
    tileStone(st,ray,hue,spec);
  }else if(code<9.5){
    hue*=.23;
    spec=entryScreen(st,fine);
  }else{
    hue*=.15;
    vec3 bounce=reflect(ray,n);
    float sparkle=pow(abs(dot(bounce,normalize(vec3(.13,.74,-.59)))),74.);
    float slope=.5+.5*sin(st.x+sgTime*.173);
    vec3 hueA=mix(vec3(.314,.423,.702),vec3(.649,.327,.431),slope);
    vec3 glow=mix(hueA,vec3(.872,.544,.264),.5+.45*sin(st.x*1.362+sgTime*.128));
    float value=.112+.301*grazing+.211*st.y+.183*abs(bounce.y)+.424*pow(st.y,3.);
    spec=glow*value*(.84+.67*sgNight)+vec3(1.,.863,.719)*sparkle;
    spec+=vec3(.31,.286,.251)*(.17+.408*st.y)*smoothstep(.16,.8,bounce.y);

  }
  totalEmissiveRadiance+=spec;
  diffuseColor.rgb=hue;
`

// At street level the display is modelled on the other side of the pane.
// Mirror an approximation of the surrounding light over that geometry.
const courtImage=`
  // Trace the reflected ray to the facing shop row or, on the open
  // side, to the lamp line. Each pane stores the setback and local y.
  vec3 courtShine(vec3 sky,vec3 r){
    float depth=prismPanel.x;
    vec2 hit=vec2(prismPoint.z,prismPanel.y)+r.zy*(depth/max(.046,abs(r.x)));
    float blur=.064+min(.63,length(fwidth(hit))*.47);
    float floorGlow=1.-smoothstep(-blur,blur,hit.y);
    vec3 pavement=vec3(.151,.147,.138)*sgDay+vec3(.109,.064,.036)*sgNight;
    if(depth<20.){
      vec2 q=vec2(hit.x*.223,hit.y);
      float pier=joint(q.x,.055,fwidth(q.x));
      float lintel=1.-smoothstep(.042,.1+blur,abs(q.y-4.21));
      float lattice=joint(q.x*3.,.026,fwidth(q.x)*3.);
      float pane=(1.-lattice)*(1.-pier)*(1.-smoothstep(2.84,3.26,q.y));
      float eave=1.-smoothstep(5.4-blur,5.4+blur,q.y);
      vec3 facade=mix(vec3(.193,.061,.032),vec3(.067,.092,.121),pane);
      facade*=.381+.57*sgDay;
      facade+=vec3(.97,.522,.171)*sgNight*(.248*pane+2.17*lintel);
      sky=mix(sky,facade,eave);
    }else{
      vec2 p=vec2(mod(hit.x-${firstLamp}+${interval/2},${interval})-${interval/2},hit.y-5.42);
      vec2 edge=abs(p)-vec2(.376,.71);
      float lamp=1.-smoothstep(-blur,blur,max(edge.x,edge.y));
      float lengthwise=smoothstep(4130.,4135.,hit.x)*(1.-smoothstep(4368.,4389.,hit.x));
      vec3 leaves=textureLod(prismRock,hit*.081,1.97).rgb-.5;
      vec3 rowShade=textureLod(prismRock,hit*.023,2.38).rgb-.5;
      float height=hit.y+21.*leaves.b+16.*rowShade.g;
      float row=1.-smoothstep(5.4-blur,10.8+blur,height);
      sky=mix(sky,vec3(.043,.077,.044)*sgDay,.714*row);
      sky+=vec3(1.,.633,.201)*lengthwise*sgNight*(3.32*lamp+.284/(.41+dot(p,p)));
    }
    return mix(sky,pavement,floorGlow);
  }
`
// Interpolate camera-relative positions to avoid losing precision on
// adjacent fragments when a window fills the frame.
const eyeRay='varying vec3 windowRay;\n'
const windows=new WeakMap()
export function windowGlass(u){
  if(windows.has(u))return windows.get(u)
  const mat=new MeshBasicMaterial({side:DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  mat.customProgramCacheKey=()=> 'xian-qujiang-windows'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{prismSky:{value:plate('sky')},prismRock:{value:plate('rock')}})
    s.vertexShader=varying+eyeRay+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      prismPoint=position;
      prismPanel=uv;
      windowRay=position-cameraPosition;
    `)
    s.fragmentShader=atmosphereFields+varying+eyeRay+optics+courtImage+s.fragmentShader.replace('#include <color_fragment>',`
      vec3 ray=normalize(windowRay);
      vec3 n=surfaceFace(windowRay);
      if(prismPanel.x>1.5)n=vec3(-sign(ray.x),0.,0.);
      float grazing=pow(1.-clamp(dot(n,-ray),.0,1.),4.);
      vec3 ambient=skyPanel(n,ray,2.24);
      if(prismPanel.x>1.5)ambient=courtShine(ambient,reflect(ray,n));
      diffuseColor.rgb=ambient*vec3(.73,.92,.931)+vec3(.005,.017,.019);
      diffuseColor.a=.149+.663*grazing+.051*sgWet;
      if(prismPanel.x>1.5)diffuseColor.a+=.105*(1.-grazing);
    `)
  }
  windows.set(u,mat)
  return mat
}

export function foldedGlass(u){
  if(cache.has(u))return cache.get(u)
  const mat=new MeshLambertMaterial({flatShading:true,side:DoubleSide})
  mat.customProgramCacheKey=()=> 'xian-vanzhong'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{prismSky:{value:plate('sky')},prismRock:{value:plate('rock')}})
    s.vertexShader=varying+`
      attribute vec4 pigment;
      attribute vec4 inlay;
    `+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      prismPoint=position;
      prismPanel=uv;
      prismKind=inlay.x;
      prismPaint=pow(pigment.rgb,vec3(2.2));
    `)
    s.fragmentShader=atmosphereFields+varying+ribbons+optics+lobbyStone+threshold+
      s.fragmentShader.replace('#include <color_fragment>',facade)
  }
  cache.set(u,mat)
  return mat
}
