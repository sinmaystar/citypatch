import {MeshLambertMaterial,DoubleSide} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {faceDirection} from '../render/face.js'
import {runoff} from './runoff.js'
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
  if(k==17.)k=10.;
  if(k==32.)k=24.;
  if(sgHour<6.||sgHour>=23.)lamp*=k==9.?.339:.62;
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
  if(k==2.||k==3.||k==7.||k==26.){
    bool brick=k==2.||k==26.;
    vec2 q=m/(brick?vec2(.245,.066):vec2(.204,.084));
    if(brick)q.x+=.5*mod(floor(q.y),2.);
    vec2 joint=bars(q,brick?vec2(.019,.064):vec2(.012,.035));
    float mortar=max(joint.x,joint.y);
    float chip=(scatter(floor(q))-.5)*(1.-smoothstep(.31,.84,fwidth(q.y)));
    dye*=clamp(1.+.78*stain+chip*(brick?.61:.143),.48,1.51);
    dye=mix(dye,brick?vec3(.25,.218,.2):dye*.41,mortar);
    dye*=mix(.58,1.,smoothstep(.19,1.69,local.y+stain));
    relief=grain.b*.004-.0053*mortar;
  }
  if(k==7.||k==26.){
    // Continuous rows use one wall polygon. Bay and storey coordinates
    // carry the same rhythm from the close models out to the street edge.
    vec2 section=max(vec2(.0),floor(panel));
    vec2 q=panel-section-.5;
    float lot=floor(section.x*.5);
    float trade=1.-step(10.,mod(lot*17.,31.));
    float age=scatter(vec2(lot,53.718));
    float run=smoothstep(.36,.497,abs(fract(panel.x*.5)-.5)+.061*leak);
    vec3 coat=mix(vec3(.151,.096,.068),vec3(.395,.379,.317),age);
    dye=mix(dye,coat,.11+.896*(1.-smoothstep(.096,.153,age)));
    dye*=1.-run*(.119+.427*leak+.138*grain.x)-.241*smoothstep(.36,.509,q.y);
    float band=1.-smoothstep(.019,.039,abs(q.y-.464));
    dye=mix(dye,dye*(.57+.749*age),band);
    float seed=scatter(section);
    float door=1.-step(1.,panel.y);
    float shade=scatter(section.yx+5.349);
    float household=scatter(vec2(section.x,34.73));
    float rolling=step(.681,seed);
    float home=door*(1.-trade)*(1.-rolling);
    float screen=home*step(.497,household);
    float entry=home-screen;
    vec2 street=mix(vec2(.401,.359),vec2(.233+.071*shade,.346),entry);
    street=mix(street,vec2(.296,.192),screen);
    vec2 aperture=mix(vec2(.254,.249)+vec2(.068,.057)*household,street,door);
    vec2 p=q+vec2(.047*screen,.188*door-.152*screen);
    dye=mix(dye,vec3(.138,.119,.103)*(1.+stain),.779*door*(1.-smoothstep(-.407,-.391,q.y)));
    vec2 paneUV=p/aperture;
    float shadow=rect(p-vec2(.011,-.034),aperture+vec2(.054,.078));
    float frame=rect(p,aperture+vec2(.021,.026));
    float pane=rect(p,aperture);
    vec2 bar=bars((paneUV+vec2(1.,.289))*vec2(1.+.5*step(.62,household),.74),vec2(.021,.014));
    float sash=max(bar.x,bar.y);
    vec2 picket=bars((paneUV+1.)*vec2(6.,1.25),vec2(.038,.019));
    float guard=max(screen,step(.67,shade))*max(picket.x,picket.y);
    float cloth=smoothstep(.083,.141,abs(paneUV.x)-.952*seed+.049*paneUV.y);
    cloth*=step(.23,shade)*step(paneUV.y,.708)*(1.-door);
    vec3 drape=mix(vec3(.26,.16,.109),vec3(.109,.188,.242),step(.573,household));
    drape=mix(drape,vec3(.42,.369,.306),step(.643,shade));
    drape*=.73+.22*sin(41.*paneUV.x+2.9*grain.r);
    float tint=.64+.71*seed+.27*paneUV.y;
    vec3 glass=mix(vec3(.033,.053,.061)*tint,drape,cloth);
    vec3 trim=mix(vec3(.069,.062,.054),vec3(.294,.284,.259),step(.51,household));
    glass=mix(glass,trim,max(sash,guard)*.85);
    glass*=.53+.47*smoothstep(0.,.23,1.-max(abs(paneUV.x+.067),paneUV.y+.027));
    vec3 paint=mix(vec3(.083,.128,.117),vec3(.253,.205,.156),shade);
    float panelled=rect(paneUV-vec2(0.,-.351),vec2(.969,.461));
    float inset=rect(vec2(abs(paneUV.x),paneUV.y)-vec2(.486,-.36),vec2(.364,.353));
    glass=mix(glass,paint*(.482+.372*inset+.617*leak),entry*panelled);
    float shutter=door*rolling;
    float rib=bars(m*vec2(1.,8.994),vec2(.008,.124)).y;
    glass=mix(glass,paint*(.783+.489*shade+.247*rib+.947*stain),shutter);
    float handle=rect(paneUV-vec2(.109,-.038),vec2(.034,.113));
    glass=mix(glass,vec3(.518,.481,.414),handle*entry);
    float bolt=rect(paneUV-vec2(-.011,-.746),vec2(.084,.054));
    glass=mix(glass,vec3(.04),bolt*shutter);
    dye*=1.-.396*shadow;
    dye=mix(dye,trim,frame);
    dye=mix(dye,glass,pane);
    shine=mix(shine,.414-.147*cloth-.159*shutter,pane);
    float lit=step(.631,scatter(section+17.204+floor(sgHour*.38)));
    spill+=sgNight*vec3(.214,.138,.071)*pane*(1.-sash)*(1.-.74*cloth)*(1.-shutter)*(1.-entry*panelled)*lit;
    relief=mix(relief,-.041,pane);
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
  if(k==31.&&(sgHour<6.||sgHour>=23.))lamp=0.;
  else if(k==13.||k==31.){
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
  if(k==27.){
    // Party walls run across the long rows. Adjoining roof sheets have
    // individual widths and end laps, with tarnish along the gutter.
    float row=floor(panel.y);
    float phase=scatter(vec2(row,9.741))-.5;
    float x=panel.x+.485*phase;
    x+=.272*(scatter(vec2(floor(x+.5),row))-.5);
    vec2 q=vec2(x,panel.y),bay=floor(q);
    float coat=scatter(bay),r=scatter(bay+vec2(41.,123.));
    vec2 seam=bars(q,vec2(.007,.006));
    vec2 gutter=bars(q-.014,vec2(.011,.008));
    vec2 ribs=bars(panel*vec2(37.,4.),vec2(.069,.009));
    float edge=max(seam.x,seam.y);
    float fold=max(gutter.x,gutter.y);
    float rib=max(ribs.x,ribs.y);
    vec3 faded=vec3(.139,.171,.188)+vec3(.128,.102,.059)*r;
    vec3 sheet=mix(dye,faded,.177+.458*coat);
    vec3 slab=mix(vec3(.121,.117,.107),vec3(.286,.275,.246),r);
    float bare=step(.731,coat);
    dye=mix(sheet,slab,bare)*(.674+.32*r+.738*stain);
    float runoff=smoothstep(.391,.498,abs(fract(q.y)-.5)+.132*grain.b);
    float stainLine=smoothstep(.42,.498,abs(fract(q.x)-.5));
    dye*=1.+rib*.283*(1.-bare)-.347*fold-.39*runoff-.268*stainLine;
    dye=mix(dye,vec3(.196,.183,.154)*(1.+stain),edge);
    relief=.016*rib*(1.-bare)+.054*edge+.007*grain.b;
  }
  if(k==28.){
    float rib=bars(panel*vec2(14.,1.),vec2(.112,.017)).x;
    dye*=1.-.56*rib;
    relief=.043*max(0.,1.-rib);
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
  float wet=sgWet*(paving?1.:.17),film=.125;
  ${runoff}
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
    if(paving&&N.y>.82)gl_FragColor.a=film;
  #endif
`

// An open cover must also stop casting a shadow on the stock. Apply
// the same time-dependent vertices to the colour and near shadow passes.
function movingParts(vertex){
  return 'attribute vec4 inlay; uniform float sgTime,sgHour;\n'+vertex.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if((inlay.x==17.&&sgHour>=6.&&sgHour<23.)||(inlay.x==32.&&sgHour>=7.&&sgHour<21.)){
      transformed=vec3(.0);
    }
    if(inlay.x==33.&&sgHour>=6.&&sgHour<22.5){
      float t=sgTime*(4.46+fract(uv.x+uv.y)*1.433);
      transformed.xz=uv+mat2(cos(t),sin(t),-sin(t),cos(t))*(transformed.xz-uv);
    }
  `)
}

const depths=new WeakMap()
export function marketDepth(u,original){
  if(depths.has(u))return depths.get(u)
  const m=original.clone()
  m.customProgramCacheKey=()=> 'shajingcun-depth'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{sgTime:u.sgTime,sgHour:u.sgHour})
    s.vertexShader=movingParts(s.vertexShader)
  }
  depths.set(u,m)
  return m
}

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
    s.vertexShader=transfer+'attribute vec4 pigment;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        local=transformed-vec3(-3508.75,411.89,4119.375);
        local.xz=mat2(${c},${-b},${b},${c})*local.xz;
        panel=uv;
        base=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
        finish=inlay*vec4(1.,.05,.00392157,1.);
      `)
    s.vertexShader=movingParts(s.vertexShader)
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
