import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {reflection} from './reflection.js'
import {paint} from '../heritage/finishes.js'
import texts from './legends.json' with {type:'json'}

const labels=Object.keys(texts)
export const P={
  alabaster:paint(0xcabdac,.72,1,.18),stone:paint(0xbeb19f,.57,1,.13),
  plinth:paint(0x9b9287,.5,1,.24),joint:paint(0x756d61,.27,1),
  granite:paint(0xc1b8ab,.22,2,.25),edge:paint(0x756d62,.32,2,.22),
  shaft:paint(0xcbbc9e,.76,16,.18),limestone:paint(0xd1b794,.44,17,.24),
  recess:paint(0x918878,.51,19,.073),grille:paint(0x806f5c,.62,5,.11),
  gilt:paint(0xebad48,1.41,0,.746),
  label:paint(0xe9d7ba,1.21,0,.11),inkBoard:paint(0x613329,.97,18,.08),
  poster:paint(0x9c2f24,1.11,18,.16),overhang:paint(0x100c09,0,2),
  turf:paint(0x687337,.13,15,.09),orange:paint(0xe25122,.41),
  barrel:paint(0x56514d,.56,21,.29),fired:paint(0x5e5650,.6,21,.26),drip:paint(0x686055,.72,20,.19),
  tiles:paint(0x565451,.71,3,.22),tin:paint(0x777b76,.61,3,.37),
  eave:paint(0xcfb384,1.11,4,.18),screen:paint(0xc4b59d,.93,5,.16),
  soffit:paint(0x685e4e,.59,6,.14),turquoise:paint(0x254537,.75,7,.78),
  windows:paint(0x463a34,.81,7,.73),water:paint(0x34321c,.14,8,.19),
  verdigris:paint(0x706643,.82,9,.55,1),brass:paint(0xdfaa51,1.16,9,.82,1),
  silver:paint(0xb9afa3,.94,9,.92,1),jade:paint(0x397563,1,10,.68,1),
  ochre:paint(0xc98334,1.18,10,.66,1),clay:paint(0xb59881,.92,10,.17,1),
  ink:paint(0x24221e,.71,10,.14,1),slip:paint(0xe4cd99,1.1,10,.61,1),
  marble:paint(0xc6bcb0,.66,12,.46,1),slate:paint(0x625b52,.47,12,.37,1),
  sandstone:paint(0xc2b9a8,.85,1,.23,1),stoneLion:paint(0x887767,1,10,.23,1),
  ceiling:paint(0x595046,.57,6,.11,1),panel:paint(0x37342f,.51,11,.18,1),
  border:paint(0xb18a50,.93,13,.44,1),
  lacquer:paint(0x8c352a,.97,11,.32,1),indigo:paint(0x2d4246,.89,11,.31,1),
  relief:paint(0xb18a50,.93,9,.44,1),cloth:paint(0xf02811,1.5,14),
  velvet:paint(0x60261d,.91,11,.14,1),bronze:paint(0x504336,.75,9,.69),
  copper:paint(0xa67b4d,1.04,9,.64),steel:paint(0xb7b6b0,.46,0,.81),
  inkShadow:paint(0x070603,0,0),
  ash:paint(0x645d55,.28),black:paint(0x211f1c,.22),leaf:paint(0x384822,.32),
  lamp:paint(0xffe1ab,4.56,0,.08,2),linear:paint(0xffce7d,2.74,0,.11,2),
  light:paint(0xfff1d8,2.4,0,.03,1),fleck:paint(0xf0d8a8,1.62,0,.23,1),
  enamel:paint(0x27665f,.65,0,.48),red:paint(0x932922,1.13),foil:paint(0xb99662,1.38,0,.66),
  rolled:paint(0x3a3835,.54,3,.31)
}

export function letters(name,colour){
  const slot=labels.indexOf(name)
  if(slot<0)throw Error('Unknown museum inscription '+name)
  return {...colour,layer:64+slot}
}

export function lettering(g,name,x,y,z,w,h,colour=P.brass){
  const span=Math.min(w,h*texts[name].length*1.07)/2
  g.wall(x-span,y,x+span,y+h,z,letters(name,colour))
}

function inscriptions(){
  const w=512,h=100,canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.font='bold 80px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillStyle='#fff'
  const bytes=new Uint8Array(w*h*labels.length)
  for(const [i,key] of labels.entries()){
    const chars=Array.from(texts[key]),stride=w/chars.length
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.scale(stride/96,1)
    chars.forEach((c,n)=>ctx.fillText(c,(n+.5)*96,h*.47))
    ctx.restore()
    const {data}=ctx.getImageData(0,0,w,h)
    for(let j=0;j<w*h;j++)bytes[w*h*i+j]=data[4*j+3]
  }
  const tex=new T.DataArrayTexture(bytes,w,h,labels.length)
  tex.format=T.RedFormat
  tex.generateMipmaps=tex.needsUpdate=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  return tex
}

const shared=`
  varying vec4 dye,finish;
  varying vec2 panel;
  varying vec3 point,carved;
  uniform float museumTime;
`
const fields=`
  uniform float sgWet,sgNight,sgDirect,sgOvercast,sgDay;
  uniform vec3 sgLightDir,sgSolar,sgZenith,sgAir,sgSunTint;
  uniform sampler2D sky;
  uniform sampler2D grain;
  uniform highp sampler2DArray inscriptions;
  float hashCell(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  float rule(float x,float w){
    float dx=max(.001,fwidth(x));
    float d=abs(fract(x+.5)-.5);
    return (1.-smoothstep(w-.65*dx,w+.65*dx,d))*(1.-smoothstep(.18,.75,dx));
  }
  float grid(vec2 p,float w){return max(rule(p.x,w),rule(p.y,w));}
  vec3 skyRadiance(vec3 ray){
    float u=atan(ray.x,-ray.z)*.15915494+1.033+museumTime*.000047;
    float v=asin(clamp(ray.y,0.,1.))*.63662;
    vec3 photo=textureLod(sky,vec2(u,v),2.73).rgb;
    vec3 air=mix(sgAir,sgZenith,smoothstep(-.03,.69,ray.y));
    float halo=pow(clamp(dot(ray,sgSolar),0.,1.),340.);
    return mix(air*(.25+.75*sgDay),photo,sgDay*.72*(1.-sgOvercast))+sgSunTint*halo*sgDirect;
  }
`
const surface=`
  float kind=finish.x,light=finish.y,gloss=finish.z;
  vec3 pigment=dye.rgb;
  vec3 tint=vec3(1.,.67,.384);
  vec3 plane=abs(cross(dFdx(point),dFdy(point)));
  vec2 face=plane.y>max(plane.x,plane.z)?point.xz:plane.x>plane.z?point.zy:point.xy;
  vec2 uv=panel;
  vec3 grit=texture2D(grain,face*.427).rgb-.5;
  float relief=grit.g*.003;
  if(kind>63.5){
    float ink=texture(inscriptions,vec3(uv.x,1.-uv.y,kind-64.)).r;
    if(ink<.244)discard;
    pigment*=mix(.57,1.,ink);
  }else if(kind>20.5){
    float seam=rule(uv.y,.031);
    float dry=texture2D(grain,face*.18).b-.5;
    float arc=sin(3.141593*uv.x);
    pigment*=.792+.209*arc+dry*.838+grit.r*.57-.331*seam;
    relief=.0021*grit.b-.004*seam;
    gloss*=.73+.37*arc;
  }else if(kind>19.5){
    vec2 q=uv-.5;
    float r=length(q),a=atan(q.y,q.x);
    float petal=.22+.072*cos(6.*a);
    float flower=1.-smoothstep(.009,.046,abs(r-petal));
    float band=1.-smoothstep(.007,.033,abs(r-.376));
    float boss=1.-smoothstep(.066,.112,r);
    float detail=1.-smoothstep(.05,.23,fwidth(r));
    float ridges=(flower+.63*band+boss)*detail;
    pigment*=.798+.517*ridges+.38*grit.b;
    relief=.0091*ridges;
  }else if(kind>18.5){
    float shadow=.19+.69*(1.-smoothstep(.06,.95,uv.y));
    float lip=smoothstep(0.,.13,uv.y);
    float joint=rule(uv.y*3.698,.009);
    pigment*=shadow*(.732+.27*lip)*(.932+.96*grit.b-.48*joint);
    relief=.0061*grit.b-.006*joint;
  }else if(kind>17.5){
    float fibres=texture2D(grain,face*vec2(.283,3.32)).r-.5;
    float red=.755+.33*smoothstep(0.,1.,uv.y);
    float edge=1.-smoothstep(.33,.51,abs(uv.x-.5));
    pigment*=red*(.849+.213*edge+.67*fibres+.59*grit.r);
    light*=.95+.137*cos(face.x*2.27);
    relief=.00046*fibres;
  }else if(kind>16.5){
    float waterline=1.-smoothstep(.011,.163,uv.y);
    vec2 bedding=vec2(uv.x+point.z*.39,uv.y+.067*sin(uv.x*3.61)+.11*grit.b);
    float layer=texture2D(grain,bedding*vec2(.24,2.34)).b-.5;
    float seam=abs(fract(bedding.y*3.28+.27*layer+.18*sin(uv.x*1.34))-.5);
    float flute=1.-smoothstep(.003,.031+fwidth(seam),seam);
    float speck=texture2D(grain,face*3.28).r-.5;
    pigment*=.955+layer*.91+grit.b*.79+speck*.732-.337*flute;
    pigment*=mix(vec3(1.06,1.,.953),vec3(.749,.452,.253),smoothstep(.013,.143,layer+.727*speck));
    pigment*=1.-.541*waterline;
    gloss+=waterline*.52;
    relief=.026*layer+.011*grit.b+.0026*speck-.005*flute;
  }else if(kind>15.5){
    float rim=smoothstep(.544,.931,uv.y);
    float dust=texture2D(grain,face*vec2(.91,.27)).b-.5;
    float strip=rule(uv.y*5.82,.004);
    pigment*=.947+.69*grit.b+.878*dust-.291*strip;
    pigment*=1.-.524*rim-.361*(1.-smoothstep(.01,.149,uv.y));
    light*=.73+.32*cos(uv.x*6.283);
    relief=.009*grit.b-.004*strip;
  }else if(kind>14.5){
    float mottling=texture2D(grain,face*.141).b-.5;
    vec3 blades=texture2D(grain,face*3.31).rgb-.5;
    pigment*=mix(vec3(.81,.94,.84),vec3(1.11,.93,.67),.43+1.84*mottling);
    pigment*=.972+grit.g*.91+blades.b*1.12+mottling*.97;
    relief+=blades.r*.018;
  }else if(kind>13.5){
    vec2 s=(uv-vec2(.16667,.75))*vec2(1.5,1.);
    float a=atan(s.y,s.x);
    float star=step(length(s),.151*(.68+.32*sin(a*5.)));
    for(int i=0;i<4;i++){
      vec2 offset=vec2(i==0||i==3?.25:.35,i==0?.15:i==1?.05:i==2?-.1:-.2);
      vec2 d=s-offset;
      star+=step(length(d),.05*(.68+.32*cos(5.*(atan(d.y,d.x)-atan(-offset.y,-offset.x)))));

    }
    pigment=mix(pigment,vec3(1.,.72,.083),star);
  }else if(kind>12.5){
    vec2 st=abs(fract(uv)-.5);
    float band=step(.414,st.x)+step(.331,st.y);
    float returnLine=step(.229,fract(uv.x))*step(st.y,.169);
    float spur=step(.611,fract(uv.x))+step(fract(uv.y),.505);
    pigment*=mix(.43,.102+.898*clamp(band+returnLine*spur,0.,1.),1.-smoothstep(.18,.58,fwidth(uv.x)));
  }else if(kind>11.5){
    vec2 st=point.xz/1.125;
    float stone=texture2D(grain,point.xz*.19).b-.5;
    float seam=grid(st,.004);
    float edge=grid(st*.125,.012);
    float pool=.5+.5*cos(point.x*1.152)*cos(point.z*1.12);
    light*=.74+.399*pool*pool;
    float ring=grid(st*.125,.002);
    pigment*=.971+.058*hashCell(floor(st))+.33*stone-.22*seam-.24*edge+.21*ring;
  }else if(kind>10.5){
    pigment*=.956+grit.b*.76-.123*grid(face*vec2(.74,.22),.003);
  }else if(kind>9.5){
    vec3 clay=texture2D(grain,face*1.612).rgb-.5;
    pigment*=.97+grit.g*.43+clay.b*.87;
    relief=.00076*clay.b;
    gloss*=.91+grit.r;
  }else if(kind>8.5){
    vec3 spot=texture2D(grain,face*2.81).rgb-.5;
    pigment*=.925+spot.g*1.64+grit.b*.61;
    relief=.0012*spot.b;
    pigment+=vec3(.012,.064,.042)*smoothstep(.056,.17,spot.b+grit.b);
  }else if(kind>7.5){
    vec2 p=point.xz;
    vec3 ripple=texture2D(grain,p*.29+museumTime*vec2(.018,.056)).rgb-.5;
    pigment*=.93+1.65*ripple.b;
    tint=vec3(.83,1.13,1.5);
  }else if(kind>6.5){
    vec2 pane=fract(uv);
    float strut=grid(uv,.012);
    float shimmer=.48+.29*hashCell(floor(uv))+.18*pane.y;
    float warm=rule(uv.y-.723,.034);
    float shade=mix(.94,.381,smoothstep(.08,.96,pane.y));
    pigment*=shade*shimmer*(1.-strut*.81)*.81;
    pigment+=vec3(.007,.009,.006)*(.22+.38*pane.y);
    light*=.27+warm*2.8+.55*shimmer;
  }else if(kind>5.5){
    vec2 p=abs(fract(uv)-.5);
    float frame=max(p.x,p.y);
    pigment*=.731+.13*step(.4,frame)-.34*step(.463,frame)-.162*step(.486,frame);
    pigment*=.61+.43*smoothstep(.03,.94,uv.y);
    relief+=.01*step(.431,frame);
  }else if(kind>4.5){
    float grate=grid(uv,.044);
    pigment*=1.-.69*grate;
    light*=1.-.72*grate;
  }else if(kind>3.5){
    float square=max(abs(fract(uv.x)-.5),1.56*abs(fract(uv.y)-.5));
    pigment*=.176+.57*(1.-smoothstep(.28,.385,square));
  }else if(kind>2.5){
    float roll=rule(uv.x,.215);
    float seam=rule(uv.y,.025);
    float occlusion=rule(uv.x-.259,.059);
    float ridge=.5+.5*cos(uv.x*6.2831853);
    float nearby=1.-smoothstep(.31,.82,fwidth(uv.x));
    float age=texture2D(grain,face*.089).r-.5;
    pigment*=.85+.284*roll-.34*seam-.16*occlusion+.78*grit.b+.91*age;
    relief+=.029*ridge*nearby-.005*seam;
    gloss*=.48+.72*roll;
    light*=.73+.36*roll;
  }else if(kind>1.5){
    vec2 st=point.xz/vec2(1.142,.761);
    float edge=grid(st/vec2(4.,6.),.033);
    float line=grid(st/vec2(4.,6.),.009);
    float veins=texture2D(grain,point.xz*.28).b-.5;
    st.x+=.5*mod(floor(st.y),2.);
    float joint=grid(st,.006);
    float aged=texture2D(grain,point.xz*.036).b-.5;
    pigment*=.91+.116*hashCell(floor(st))-.34*joint-.215*edge+.135*line+veins*.89+aged*.73;
    pigment+=veins*vec3(.039,.022,.007);
    relief+=veins*.009-joint*.006-edge*.003;
  }else if(kind>.5){
    vec2 block=face*vec2(.682,1.458);
    float edge=grid(block,.006);
    float weather=texture2D(grain,face*.052).b-.5;
    float streak=texture2D(grain,face*vec2(.229,.033)).b-.5;
    float top=1.-smoothstep(.0,.36,1.-clamp(uv.y,0.,1.));
    float foot=1.-smoothstep(.0,.175,uv.y);
    float vertical=step(plane.y,max(plane.x,plane.z));
    float occlusion=vertical*(.19*foot+.28*top);
    pigment*=.91+.124*hashCell(floor(block))-.252*edge+grit.b*.73+weather*.921+streak*.52-occlusion;
    pigment*=mix(vec3(1.),vec3(.88,.83,.79),clamp((weather+streak)*3.,0.,1.));
    relief+=.0075*grit.b-.006*edge;
    float uplight=.5+.5*cos(face.x*.92);
    light*=.53+.73*uplight*uplight*(1.-.68*smoothstep(.21,1.,uv.y));
  }
  bool room=abs(finish.w-1.)<.5;
  float wet=room?0.:sgWet;
  vec3 base=pigment*dye.a;
  diffuseColor.rgb=base*(1.-.18*wet);
  if(finish.w>1.5)light*=1.+.026*sin(1.17*museumTime+point.x*.14+point.z*.15);
  totalEmissiveRadiance=base*light*tint*(.042+.958*sgNight);
`

const sheen=`
  vec3 eye=normalize(vViewPosition);
  vec3 wn=inverseTransformDirection(normal,viewMatrix);
  float rim=pow(1.-max(0.,dot(normal,eye)),3.);
  if(room){
    vec3 key=normalize(vec3(.6,.87,.49)),fill=normalize(vec3(-.47,.53,-.83));
    float facing=max(0.,dot(wn,key));
    float side=max(0.,dot(wn,fill));
    float glint=pow(max(0.,dot(normal,normalize(eye+mat3(viewMatrix)*key))),28.);
    float spec=pow(max(0.,dot(normal,normalize(eye+mat3(viewMatrix)*fill))),16.);
    vec3 bounce=vec3(.31,.294,.279)+vec3(.75,.65,.49)*facing+vec3(.28,.31,.36)*side;
    vec3 spots=base*bounce*light+gloss*vec3(.89,.725,.51)*(glint*.79+spec*.39+rim*.16);
    outgoingLight=spots*(.67+.303*sgNight+.085*sgOvercast)+.19*outgoingLight;
    if(abs(kind-12.)<.5){
      vec3 ray=reflect(normalize(point-cameraPosition),wn);
      vec2 ceiling=point.xz+ray.xz*6.7/max(.15,ray.y);
      vec2 d=abs(fract(ceiling*.184)-.5);
      float halo=1.-smoothstep(.015,.24,length(d*vec2(1.5,.71)));
      outgoingLight+=gloss*halo*vec3(.19,.157,.117)*smoothstep(.15,.51,ray.y);
    }
  }else{
    float sun=pow(max(0.,dot(normal,normalize(eye+mat3(viewMatrix)*sgLightDir))),18.+87.*gloss);
    outgoingLight+=(gloss+wet*.2)*(sun*.33*sgSunTint*sgDirect+rim*.17*sgAir*sgDay);
    if(abs(kind-7.)<.5){
      vec3 reflected=reflect(normalize(point-cameraPosition),wn);
      vec3 air=skyRadiance(reflected);
      vec3 earth=vec3(.119,.13,.098)*sgDay;
      vec3 reflectedLight=mix(earth,air,smoothstep(-.13,.28,reflected.y));
      float edge=grid(uv,.015);
      float tint=.63+.41*hashCell(floor(uv));
      outgoingLight+=reflectedLight*(.053+.47*rim)*tint*(1.-.82*edge);
    }
    if(abs(kind-8.)<.5){
      outgoingLight=poolLight(uv,normalize(point-cameraPosition),rim,outgoingLight,${labels.indexOf('history')}.);
    }
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(abs(kind-2.)<.5)gl_FragColor.a=.21;
  #endif
`
let atlas
const materials=new WeakMap()
export function museumFinish(u){
  if(materials.has(u))return materials.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  mat.defaultAttributeValues={normal:[0,0,0]}
  mat.customProgramCacheKey=()=> 'xian-museums'
  mat.onBeforeCompile=shader=>{
    atlas??=inscriptions()
    Object.assign(shader.uniforms,{
      grain:{value:plate('rock')},sky:{value:plate('sky')},inscriptions:{value:atlas},
      sgNight:u.sgNight,sgWet:u.sgWet,sgDay:u.sgDay,sgDirect:u.sgDirect,sgOvercast:u.sgOvercast,
      sgLightDir:u.sgLightDir,sgSolar:u.sgSolar,sgSunTint:u.sgSunTint,
      sgAir:u.sgAir,sgZenith:u.sgZenith,museumTime:u.skyTime
    })
    shader.vertexShader=shared+`
      attribute vec4 pigment,inlay;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(abs(inlay.x-14.)<.5){
        transformed.z+=uv.x*(.17*sin(uv.x*11.-museumTime*2.5)+.084*cos(uv.y*8.+museumTime));
        transformed.y+=uv.x*(.108*cos(uv.x*8.-museumTime*2.5)-.27);
      }
      point=transformed;
      carved=normalMatrix*normal;
      panel=uv;
      dye=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
    `)
    shader.fragmentShader=shared+fields+reflection+shader.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(dot(carved,carved)>.32)normal=normalize(mix(normal,carved,.92));
        vec3 dx=dFdx(-vViewPosition),dz=dFdy(-vViewPosition);
        vec3 a=cross(dz,normal),b=cross(normal,dx);
        float det=dot(dx,a);
        vec3 slope=sign(det)*(a*dFdx(relief)+b*dFdy(relief));
        normal=normalize(normal-slope/max(1.e-8,abs(det)));
      `)
      .replace('#include <opaque_fragment>',sheen)
  }
  materials.set(u,mat)
  return mat
}

// One transparent pass for display cases, entrance glazing and the
// local occlusion below overhangs, columns and plinths.
const panes=new WeakMap()
export function glazing(u){
  if(panes.has(u))return panes.get(u)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{night:u.sgNight,day:u.sgDay,air:u.sgAir,zenith:u.sgZenith},
    vertexShader:`
      attribute vec4 inlay;
      varying vec3 point;
      varying vec2 panel;
      varying float kind;
      void main(){
        point=position;
        panel=uv;
        kind=inlay.x;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      ${faceDirection}
      varying vec3 point;
      varying vec2 panel;
      varying float kind;
      uniform float night,day;
      uniform vec3 air,zenith;
      void main(){
        vec3 face=surfaceFace(point);
        vec3 eye=normalize(cameraPosition-point);
        vec3 ray=reflect(-eye,face);
        float rim=pow(clamp(1.-dot(face,eye),0.,1.),3.);
        if(kind<2.5){
          float edge=kind<1. ? .49:.618*(1.-smoothstep(.346,.51,abs(panel.x-.5)));
          gl_FragColor=vec4(.018,.009,.004,edge*panel.y*panel.y);
        }else if(kind<8.){
          vec3 sky=mix(air,zenith,smoothstep(.0,.86,ray.y));
          vec3 earth=mix(vec3(.119,.109,.082),vec3(.076,.111,.063),smoothstep(-.58,.01,ray.y));
          float line=smoothstep(.019,.129,ray.y);
          vec3 tint=mix(earth,sky,line)*vec3(.589,.762,.689);
          vec3 warm=vec3(.156,.088,.057)*(.21+.79*panel.y);
          float opacity=.241+.341*rim+.134*panel.y;
          gl_FragColor=vec4(tint*day+warm*night,opacity);
        }else{
          vec2 ceiling=point.xz+ray.xz*6.7/max(.12,ray.y);
          vec2 d=abs(fract(ceiling*.184)-.5);
          float lamp=1.-smoothstep(.014,.086,length(d*vec2(1.7,.58)));
          float streak=.87+.13*cos(point.y*4.17+ray.x*7.);
          float opacity=.037+.286*rim+.124*lamp*smoothstep(.12,.38,ray.y);
          gl_FragColor=vec4(vec3(.55,.71,.76)*streak,opacity);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  panes.set(u,material)
  return material
}
