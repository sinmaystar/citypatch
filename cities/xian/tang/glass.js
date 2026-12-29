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
// Blend only the reflected sky and distant buildings over that geometry.
const windows=new WeakMap()
export function windowGlass(u){
  if(windows.has(u))return windows.get(u)
  const mat=new MeshBasicMaterial({side:DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  mat.customProgramCacheKey=()=> 'xian-qujiang-windows'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{prismSky:{value:plate('sky')}})
    s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      prismPoint=position;
    `)
    s.fragmentShader=atmosphereFields+varying+optics+s.fragmentShader.replace('#include <color_fragment>',`
      vec3 n=surfaceFace(prismPoint);
      vec3 ray=normalize(prismPoint-cameraPosition);
      float grazing=pow(1.-clamp(dot(n,-ray),.0,1.),4.);
      vec3 ambient=skyPanel(n,ray,2.24);
      diffuseColor.rgb=ambient*vec3(.73,.92,.931)+vec3(.005,.017,.019);
      diffuseColor.a=.149+.663*grazing+.051*sgWet;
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
