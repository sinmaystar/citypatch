import {MeshLambertMaterial,DoubleSide} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {faceDirection} from '../render/face.js'
import {boards} from './lettering.js'
import {turn} from './plan.js'

const transfer=/* glsl */`
  varying vec3 local;
  varying vec2 panel;
  varying vec4 base,finish;
`

const fields=faceDirection+/* glsl */`
  uniform sampler2D villageStone,villageLetters;
  uniform vec3 sgLightDir,sgAir,sgZenith;
  uniform float sgNight,sgDirect,sgWet,sgTime,sgHour;
  float scatter(vec2 p){
    vec3 q=fract(p.xyx*vec3(.127,.113,.104));
    q+=dot(q,q.zxy+17.03);
    return fract((q.x+q.z)*q.y);
  }
  vec2 bars(vec2 uv,vec2 halfSpan){
    vec2 a=abs(fract(uv+.5)-.5);
    vec2 pixel=max(vec2(.0001),fwidth(uv));
    vec2 stroke=1.-smoothstep(halfSpan-pixel*.63,halfSpan+pixel*.63,a);
    return stroke*(1.-smoothstep(.34,.76,pixel))*min(vec2(1.),2.*halfSpan/pixel);
  }
  float rect(vec2 p,vec2 size){
    vec2 d=abs(p)-size;
    vec2 px=clamp(fwidth(p)*.57,vec2(.0001),vec2(.067));
    vec2 inside=1.-smoothstep(-px,px,d);
    return inside.x*inside.y;
  }
`

const surface=/* glsl */`
  vec3 N=surfaceFace(local);
  vec3 dye=base.rgb,spill=vec3(.0);
  float k=floor(finish.x+.5),lamp=finish.y,shine=finish.z;
  if(k==17.){
    if(sgHour>=6.&&sgHour<23.)discard;
    k=10.;
  }
  bool paving=k>=14.&&k<=16.;
  bool top=abs(N.y)>.84;
  vec2 m=top?local.xz:vec2(abs(N.x)>.74?local.z:local.x,local.y);
  vec3 grain=texture2D(villageStone,m*.28).rgb-.5;
  float scale=texture2D(villageStone,m*.053).b-.5;
  float leak=texture2D(villageStone,m*vec2(.98,.108)).b-.5;
  float stain=clamp(grain.b+.77*scale+.57*leak,-.51,.53);
  float relief=.004*grain.b;
  if(k==1.||k==5.||k==8.){
    dye*=1.+stain*(k==5.?.53:1.);
    if(k==1.)dye*=mix(.64,1.,smoothstep(-.14,.82,local.y+leak+.52*grain.x));
    if(k==8.)dye*=1.+.13*sin(m.y*81.+sin(m.x*1.19)*2.+.75*leak);
  }
  if(k==2.||k==3.||k==7.){
    vec2 q=m/(k==2.?vec2(.245,.066):vec2(.204,.084));
    if(k==2.)q.x+=.5*mod(floor(q.y),2.);
    vec2 joint=bars(q,k==2.?vec2(.019,.064):vec2(.012,.035));
    float mortar=max(joint.x,joint.y);
    float chip=(scatter(floor(q))-.5)*(1.-smoothstep(.31,.84,fwidth(q.y)));
    dye*=clamp(1.+.78*stain+chip*(k==2.?.61:.143),.48,1.51);
    dye=mix(dye,k==2.?vec3(.25,.218,.2):dye*.41,mortar);
    dye*=mix(.58,1.,smoothstep(.19,1.69,local.y+stain));
    relief=grain.b*.004-.0053*mortar;
  }
  if(k==7.){
    // Continuous rows use one wall polygon. Bay and storey coordinates
    // carry the same rhythm from the close models out to the street edge.
    vec2 section=floor(panel);
    vec2 q=fract(panel)-.5;
    float seed=scatter(section);
    float door=1.-step(1.,panel.y);
    float screen=step(.45,seed);
    vec2 aperture=mix(vec2(.29,.291),vec2(.427,.39),door);
    vec2 p=q+vec2(.0,.074*door);
    float shadow=rect(p,aperture+vec2(.06,.072));
    float frame=rect(p,aperture+vec2(.029,.032));
    float pane=rect(p,aperture);
    vec2 line=bars(p*vec2(4.85,4.2)+vec2(0.,.44),vec2(.034,.027));
    float sash=max(line.x,line.y);
    float tint=.71+.51*seed;
    vec3 glass=vec3(.03,.052,.061)*tint*(1.-.69*sash);
    float drape=smoothstep(.05,.48,p.y+.34*screen)*.19;
    glass+=vec3(.673,.53,.391)*drape*step(.75,seed);
    dye*=1.-.41*shadow;
    dye=mix(dye,vec3(.134,.127,.117),frame);
    dye=mix(dye,glass,pane);
    shine=mix(shine,.41,pane);
    spill+=sgNight*vec3(.164,.108,.068)*pane*(1.-sash)*step(.72,seed);
    relief-=pane*.045;
  }
  if(k==4.){
    vec2 line=bars(panel,vec2(.022,.026));
    float frame=max(line.x,line.y);
    dye*=.61+.8*scatter(floor(panel))+leak;
    dye=mix(dye,vec3(.112,.11,.104),frame);
    shine*=1.-frame;
  }
  if(k==9.){
    dye=pow(texture2D(villageLetters,panel).rgb,vec3(2.2))*(1.+.354*stain);
  }
  if(k==6.||k==10.||k==12.){
    vec2 q=m/(k==6.?vec2(.25,3.481):k==10.?vec2(4.,.116):vec2(.22,4.));
    vec2 rib=bars(q,k==10.?vec2(.005,.085):vec2(.073,.006));
    float raised=max(rib.x,rib.y);
    dye*=clamp(1.+.91*stain+raised*.244,.33,1.55);
    relief=raised*.019+grain.b*.003;
  }
  if(k==11.){
    vec2 grille=bars(panel,vec2(.05,.031));
    if(max(grille.x,grille.y)<.34)discard;
  }
  if(k==13.){
    dye*=.73+.35*stain;
    spill+=dye*.77*(1.-sgNight);
  }
  if(k==18.||k==20.||k==21.){
    vec2 cell=floor(panel),uv=fract(panel);
    float tone=scatter(cell);
    float type=scatter(cell.yx+27.4);
    vec3 ink=mix(vec3(.46,.038,.018),vec3(.016,.106,.132),type);
    vec3 wrap=mix(dye,ink,smoothstep(.2,.9,tone));
    float cap=.535+.41*scatter(cell+3.);
    if(k==20.)cap=.64+.275*tone;
    if(k==21.)cap=.634+.261*type;
    vec3 bottle=mix(vec3(.081,.144,.074),vec3(.417,.226,.116),type);
    if(k==21.)wrap=mix(bottle,vec3(.687,.543,.253),step(cap-.094,uv.y));
    wrap*=.9+.31*cos((uv.x-.5)*5.191);
    float label=rect(uv-vec2(.5,.46),vec2(.418,.14));
    float band=rect(uv-vec2(.5,.55),vec2(.372,.038));
    wrap=mix(wrap,vec3(.76,.677,.532),label*.89);
    wrap=mix(wrap,ink,band*.87);
    float span=k==21.?mix(.198,.423,smoothstep(.07,.196,cap-uv.y)):.456;
    float edge=rect(uv-vec2(.5,cap*.5),vec2(span,cap*.5));
    dye=mix(vec3(.049,.023,.015),wrap,edge);
    dye*=.89+.11*cos((uv.y-.39)*7.12);
  }
  if(k==22.){
    dye*=.32+.524*smoothstep(-.19,.538,panel.y-panel.x*.741)+.16*grain.x;
  }
  if(k==23.){
    vec2 band=bars(m*vec2(12.,2.65),vec2(.012,.023));
    float seam=max(band.x,band.y);
    dye*=.82+.56*grain.b-.11*seam;
  }
  if(k==24.){
    vec2 thread=bars(m*22.,vec2(.11));
    float print=step(.5,fract(m.x*8.))*.17+step(.5,fract(m.y*8.))*.11;
    dye*=.84+.355*stain+print-.087*(thread.x+thread.y);
  }
  if(k==25.){
    vec2 p=panel-.5;
    float r=length(p),fan=1.-smoothstep(.42,.47,r);
    float rib=bars(vec2(r*14.,p.y*33.),vec2(.151,.114)).x;
    float blade=smoothstep(-.35,.45,sin(6.*atan(p.y,p.x)+r*6.));
    dye=mix(dye,dye*(.108+.374*blade+.317*rib),fan);
    dye*=1.+.53*stain;
  }
  if(k==19.){
    vec2 q=m/.448;
    vec2 joint=bars(q,vec2(.0064));
    dye*=.89+.62*grain.r+.084*scatter(floor(q))-.36*max(joint.x,joint.y);
  }
  if(paving){
    vec2 q=m/(k==14.?vec2(3.1,2.75):k==15.?vec2(.31,.614):vec2(.484,.484));
    if(k==15.)q.y+=.5*mod(floor(q.x),2.);
    vec2 line=bars(q,k==14.?vec2(.0019):vec2(.007));
    float joint=max(line.x,line.y);
    float grunge=texture2D(villageStone,m*.827).g-.5;
    dye*=max(.27,1.+stain+.71*grunge+.151*(scatter(floor(q))-.5)-joint*.47);
    relief=.008*(grain.b+.61*grunge)-joint*.006;
  }
  float wet=sgWet*(paving?1.:.17);
  diffuseColor.rgb=dye*base.a*(1.-wet*.276);
  totalEmissiveRadiance=spill+dye*lamp*mix(.11,1.,sgNight)*base.a;
`

const sheen=/* glsl */`
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float fresnel=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
  float gloss=shine+wet*.42;
  float sun=max(0.,dot(ray,sgLightDir));
  outgoingLight+=vec3(1.,.927,.837)*sgDirect*pow(sun,26.+82.*gloss)*gloss*.179;
  if(gloss>.27){
    float roof=.44+.077*sin(ray.x*23.+ray.z*9.)+.142*cos(ray.x*11.-ray.z*38.)+.315*grain.r;
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.13,.92,ray.y));
    vec3 env=mix(vec3(.071,.058,.046),sky,smoothstep(roof-.04,roof+.04,ray.y));
    outgoingLight+=env*gloss*(.12+.352*fresnel)*(1.-sgNight*.917);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(paving&&N.y>.82)gl_FragColor.a=.125;
  #endif
`

const cache=new WeakMap()
export function material(u){
  if(cache.has(u))return cache.get(u)
  const m=new MeshLambertMaterial({flatShading:true,side:DoubleSide})
  m.customProgramCacheKey=()=> 'shajingcun'
  m.onBeforeCompile=s=>{
    const {sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgDirect,sgTime,sgHour}=u
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgDirect,sgTime,sgHour,
      villageStone:{value:plate('rock')},villageLetters:{value:boards()}})
    const c=Math.cos(turn),b=Math.sin(turn)
    s.vertexShader=transfer+'attribute vec4 pigment,inlay; uniform float sgTime;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        local=transformed-vec3(-3508.75,411.89,4119.375);
        local.xz=mat2(${c},${-b},${b},${c})*local.xz;
        panel=uv;
        base=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
        finish=inlay*vec4(1.,.05,.00392157,1.);
      `)
    s.fragmentShader=transfer+fields+s.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 da=cross(b,normal),db=cross(normal,a);
        vec3 slope=da*dFdx(relief)+db*dFdy(relief);
        normal=normalize(normal-slope/max(abs(dot(da,a)),.0000001));
      `)
      .replace('#include <opaque_fragment>',sheen)
  }
  cache.set(u,m)
  return m
}
