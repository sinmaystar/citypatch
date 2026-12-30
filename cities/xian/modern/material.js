import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import words from './signs.json' with {type:'json'}
import {GLASS,LOBBY,PRISM,HOTEL,SCALLOP,FIN,SHAFT,CABIN,LIMESTONE,PAVING,LOUVRE,WARM,COOL,BEACON,PLAQUE,MEDIA,OPAQUE,PORCELAIN,GRANITE,JEWEL,LACQUER,SOFFIT,CONCRETE,NETTING,GRAVEL,CELADON,SLATE,SMOKED,LANTERN,RENDER,ROOM,BALCONY,STAIR,CONDENSER} from './finishes.js'

const materials=new WeakMap()
// Keep a single character in one square of the atlas. Stretching it over
// a full strip loses strokes on the distant stone pillars at Chongli.
export function letterSpan(text){
  if(/^\p{Script=Han}{1,2}$/u.test(text))return text.length/8
  return /^[A-C]\d+$/.test(text)?.25:1
}
function lettering(){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=64*Object.keys(words).length
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  for(const [i,text] of Object.values(words).entries()){
    ctx.font='bold 51px "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
    ctx.setTransform(1,0,0,1,256,i*64+33)
    ctx.scale(472*letterSpan(text)/ctx.measureText(text).width,1)
    ctx.fillText(text,0,0)
  }
  const map=new T.CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=4
  return map
}

const fields=`
  varying vec4 finish;
  varying vec2 bay;
  varying vec3 wallPoint,wallNormal;
`
const optics=`
  uniform sampler2D glassSky,glassRock,glassType;
  uniform vec4 mirrors[8];
  uniform float roofLine[8];

  float stagger(vec2 p){
    vec3 h=fract(p.xyx*vec3(.117,.127,.101));
    h+=dot(h,h.yzx+27.41);
    return fract((h.x+h.z)*h.y);
  }

  // Test the reflected ray against the neighbouring high rises. The
  // bounding rectangles and roof lines stay available after tile eviction.
  vec3 environmentAt(vec3 ray,vec3 n,float distortion,float distanceToWall){
    vec3 r=reflect(ray,n);
    r.y+=distortion*.015;
    vec2 uv=vec2(atan(r.x,-r.z)*.15915494+1.033+sgTime*.000047,asin(clamp(r.y,.0,1.))*.63662);
    vec3 sky=textureLod(glassSky,uv,2.65).rgb;
    vec3 air=mix(sgAir,sgZenith,smoothstep(.0,.63,r.y));
    sky=mix(air*(.31+.69*sgDay),sky,.63*sgDay*(1.-sgOvercast));
    float sun=pow(clamp(dot(normalize(r),sgSolar),.0,1.),470.);
    sky+=sgSunTint*sgDirect*sun*2.4;
    vec3 hit=wallPoint+r*(69./max(.16,dot(n,r)));
    float street=dot(hit.xz,vec2(n.z,-n.x));
    float level=stagger(vec2(floor(street/22.),17.));
    float height=431.+level*level*44.;
    float edge=hit.y-height;
    float shade=.64+level*.63;
    float softness=44.;
    float downward=smoothstep(.02,.89,-r.y);
    vec3 streets=mix(vec3(.082,.116,.13),vec3(.151,.17,.19),level)*sgDay;
    sky=mix(sky,streets,downward*.89);
    if(wallPoint.x< -5700.&&wallPoint.x> -6600.&&wallPoint.z>7000.&&wallPoint.z<7800.){
      vec2 inv=1./(r.xz+vec2(.00001));
      float nearest=420.;
      for(int i=0;i<8;i++){
        vec2 center=(mirrors[i].xy-wallPoint.xz)*inv;
        vec2 halfSpan=abs(mirrors[i].zw*inv);
        vec2 entry=center-halfSpan,exitAt=center+halfSpan;
        float t=max(entry.x,entry.y);
        if(t>2.&&t<nearest&&t<min(exitAt.x,exitAt.y)&&wallPoint.y+t*r.y<roofLine[i]){
          nearest=t;
          softness=1.4+t*.011;
          hit=wallPoint+r*t;
          edge=hit.y-roofLine[i];
          street=entry.x>entry.y?hit.z:hit.x;
          shade=entry.x>entry.y?.7:1.16;
        }
      }
    }
    vec2 cell=vec2(street*.46,hit.y*.234);
    vec2 aperture=fract(cell);
    float windows=step(.12,aperture.x)*step(.22,aperture.y);
    windows=mix(windows,.65,smoothstep(165.,530.,distanceToWall));
    vec3 city=shade*vec3(.103,.147,.181)*sgDay*(1.35-windows*.63);
    city+=vec3(.148,.121,.091)*windows*step(.78,stagger(floor(cell*vec2(.26,1.))))*sgNight;
    vec3 world=mix(city,sky,smoothstep(-softness,softness,edge));
    return mix(world,sgAir*sgDay,.078*sgDay);
  }

  vec3 sparkle(vec3 pos){
    vec3 tile=pos*24.;
    vec2 seed=floor(tile.xy)+floor(tile.z)*vec2(7.24,13.1);
    float roll=stagger(seed);
    vec3 bulb=vec3(stagger(seed+11.13),stagger(seed+42.61),stagger(seed+17.73));
    float light=1.-smoothstep(.166,.566,length(fract(tile)-.15-bulb*.7));
    float dazzle=light*step(.38,roll)*(1.6+16.1*roll*roll);
    return mix(vec3(.26,.118,.013),vec3(1.,.825,.469),roll)*(.198+dazzle);
  }

  float seam(float t,float width,float aa){
    return 1.-smoothstep(width-aa,width+aa,min(fract(t),1.-fract(t)));
  }
`

const shade=`
  int code=int(finish.w+.5);
  vec3 hue=finish.rgb,n=normalize(wallNormal);
  vec3 ray=wallPoint-cameraPosition;
  float range=length(ray);
  ray/=range;
  vec3 axis=vec3(n.z,0.,-n.x);
  vec2 p=abs(n.y)>.71?wallPoint.xz:vec2(dot(wallPoint,axis),wallPoint.y);
  vec2 texel=max(vec2(.0001),fwidth(bay));
  float focus=1.-smoothstep(.26,1.38,length(texel));
  vec3 chip=texture2D(glassRock,p*.36).rgb-.5;
  float grain=1.+chip.b*.55;
  float wet=sgWet*.18;
  float fresnel=pow(1.-clamp(-dot(ray,n),0.,1.),3.);
  if(code==${PLAQUE}){
    vec2 uv=vec2(fract(bay.x),(floor(bay.x)+1.-bay.y)/${Object.keys(words).length}.);
    float alpha=texture2D(glassType,uv).a;
    if(alpha<.4)discard;
    totalEmissiveRadiance+=hue*sgNight*2.36;
  }else if(code==${SHAFT}||code==${LIMESTONE}||code==${PAVING}){
    bool plaza=code==${PAVING};
    vec2 q=p*(plaza?vec2(.86,1.72):vec2(1.38,2.76));
    vec2 aa=max(vec2(.001),.57*fwidth(q));
    float detail=1.-smoothstep(.063,.45,max(aa.x,aa.y));
    if(plaza)q.x+=.5*mod(floor(q.y),2.);
    float line=max(seam(q.x,.005,aa.x),seam(q.y,.009,aa.y));
    hue*=1.+(.095*(stagger(floor(q))-.5)-line*.51)*detail;
    if(code==${LIMESTONE}){
      float jet=pow(max(0.,.5+.5*cos(p.x*.91)),3.);
      totalEmissiveRadiance+=sgNight*hue*vec3(.57,.3,.131)*(.072+jet*.255);
    }
    if(code==${SHAFT}){
      float edge=1.-smoothstep(.0,.34,min(bay.x,1.-bay.x));
      totalEmissiveRadiance+=vec3(.026,.27,.61)*sgNight*(.89-.66*edge);
    }else if(plaza){
      hue*=(.86+.12*stagger(floor(q*.042)))*bay.x;
      totalEmissiveRadiance+=hue*bay.y*sgNight*vec3(1.,.67,.29);
      grain+=chip.g*1.12;
      totalEmissiveRadiance+=mix(sgAir,sgZenith,.42)*fresnel*(.048+.36*sgWet);
    }
  }else if(code==${RENDER}){
    vec2 q=p*vec2(4.08,13.4);
    vec2 aa=max(.49*fwidth(q),vec2(.001));
    q.x+=.5*mod(floor(q.y),2.);
    float visible=1.-smoothstep(.16,.67,aa.y);
    float joint=max(seam(q.x,.014,aa.x),seam(q.y,.04,aa.y));
    float wear=stagger(floor(q));
    float streak=texture2D(glassRock,p*vec2(.19,.033)).b-.5;
    hue*=.95+visible*(.093*(wear-.5)-.29*joint)+.238*streak;
    hue*=.79+.21*smoothstep(.0,.17,bay.y);
  }else if(code>=${ROOM}&&code<=${CONDENSER}){
    vec2 q=fract(bay),id=floor(bay);
    vec2 aa=max(vec2(.001),texel*.49);
    float detail=1.-smoothstep(.08,.39,max(aa.x,aa.y));
    float roll=stagger(id),house=stagger(id+73.127);
    float floorLine=seam(bay.y,.032,aa.y);
    float ledge=1.-smoothstep(.023,.161,1.-q.y);
    if(code==${CONDENSER}){
      vec2 motor=(q-vec2(.432,.224))*vec2(1.17,3.04);
      float fan=length(motor);
      float casing=max(abs(q.x-.5)-.382,abs(q.y-.224)-.097);
      float unit=step(.224,house)*(1.-smoothstep(-aa.y,aa.y,casing));
      float grille=seam(fan*58.,.126,max(.016,aa.y*145.));
      vec3 ac=vec3(.531,.514,.466)*(.87+.23*roll);
      ac*=1.-(1.-smoothstep(.206,.244,fan))*(.61+.32*grille*detail);
      ac=mix(ac,vec3(.361,.352,.33),detail*(1.-smoothstep(.033,.047,fan)));
      float slat=seam(q.y*29.,.167,aa.y*29.);
      hue=mix(hue*(.36+.69*mix(.32,slat,detail)),ac,unit*focus);
      hue=mix(hue,vec3(.38,.349,.296),floorLine*focus);
    }else{
      bool balcony=code==${BALCONY},landing=code==${STAIR};
      float panes=landing?2.:balcony?4.:3.;
      vec2 opening=landing?vec2(.29,.31):balcony?vec2(.456,.381):vec2(.414,.295);
      vec2 frame=abs(q-vec2(.5,balcony?.53:.568))-opening;
      vec2 window=1.-smoothstep(-aa,aa,frame);
      float glass=window.x*window.y;
      float bars=seam(.5*(q.x-.5)/opening.x*panes+panes*.5,.037,aa.x*panes);
      bars=max(bars,seam(q.y+.264,.014,aa.y));
      float bevel=max(frame.x,frame.y);
      float edge=1.-smoothstep(.002,.037,abs(bevel));
      float blind=step(.79,house)*smoothstep(.25+.3*roll,.31+.3*roll,q.y);
      float fold=step(.18,house)*smoothstep(.45*roll,.1+.45*roll,abs(q.x-.5));
      float curtain=max(blind,fold*(.31+.32*house))*(.82+.18*cos(q.x*78.));
      vec3 tint=mix(vec3(.31,.292,.262),vec3(.32,.348,.36),step(.51,roll));
      vec3 pane=mix(vec3(.011,.012,.013),tint,curtain*.83);
      vec3 casing=roll>.61?vec3(.68,.637,.555):vec3(.058,.053,.051);
      float metal=max(edge,bars*glass)*detail;
      hue*=.9-.47*ledge*detail;
      hue=mix(hue,pane,glass);
      hue=mix(hue,casing,metal);
      hue=mix(hue,vec3(.47,.413,.34),floorLine*.82*focus);
      float sun=sgDay*max(.0,dot(n,sgSolar));
      vec3 reflection=environmentAt(ray,n,roll-.5,range);
      float sheen=.041+.13*fresnel+.079*sgWet+.032*roll;
      vec3 shine=reflection*sheen+sgSunTint*sgDirect*sun*.018;
      float lit=landing?.49:step(.715,house)*(.31+.39*roll);
      vec3 bulb=mix(vec3(1.,.598,.257),vec3(.788,.897,1.),step(.72,roll));
      shine+=bulb*sgNight*mix(.154,lit,focus);
      totalEmissiveRadiance+=shine*glass*(1.-metal)*(1.-.41*curtain);
    }
  }else if(code==${CELADON}){
    vec2 q=p*vec2(2.28,6.18);
    vec2 aa=max(fwidth(q)*.48,vec2(.001));
    q.x+=.5*mod(floor(q.y),2.);
    vec2 cell=floor(q);
    float contrast=1.-smoothstep(.11,1.24,length(aa));
    float noise=mix(.5,stagger(cell),contrast);
    float joint=max(seam(q.x,.012,aa.x),seam(q.y,.038,aa.y));
    float strata=stagger(vec2(floor(q.x*.058),floor(q.y*.29)));
    float vein=sin(p.x*.16+p.y*.71+cos(p.x*.73))*.36+sin(p.x*.081+p.y*.41)*.35;
    float green=smoothstep(-.47,.64,vein+strata*.43+(noise-.54)*.28);
    vec3 glaze=mix(vec3(.021,.158,.194),hue,green);
    vec3 ochre=vec3(.473,.272,.062);
    glaze=mix(glaze,ochre,.48*step(.87,noise)*step(.61,strata));
    float fired=mix(.72,step(.24,stagger(floor(q*vec2(.23,1.)))),contrast);
    glaze=mix(vec3(.184,.212,.194),glaze,.47+fired*.53);
    glaze=mix(glaze,vec3(.131,.142,.13),.22+.21*(1.-green));
    glaze*=1.+.34*(strata-.5)*(1.-smoothstep(.9,2.17,aa.y));
    hue=glaze*(.8+.34*noise)*(1.-.44*joint*contrast);
    vec3 ref=reflect(ray,normalize(n+axis*(noise-.5)*.12));
    float glint=pow(max(.0,dot(ref,sgSolar)),79.);
    totalEmissiveRadiance+=sgSunTint*glint*.87*sgDirect;
    totalEmissiveRadiance+=mix(sgAir,sgZenith,.4)*sgDay*(.024+.23*fresnel);
    float wash=.56+.27*cos(p.x*.811)+.15*cos(p.x*.219);
    float low=1.-smoothstep(.0,.74,bay.y);
    float bounce=low*wash+.27+.185*smoothstep(.57,1.,bay.y);
    totalEmissiveRadiance+=glaze*sgNight*vec3(.55,.82,.91)*bounce;
    totalEmissiveRadiance+=vec3(.169,.1,.041)*sgNight*low*pow(wash,3.);
  }else if(code==${SLATE}){
    vec2 q=p*vec2(1.66,3.41);
    vec2 aa=max(fwidth(q)*.49,vec2(.001));
    float ridge=max(seam(q.x,.039,aa.x),seam(q.y,.046,aa.y));
    hue*=1.+(.13*(stagger(floor(q))-.5)-.4*ridge)*(1.-smoothstep(.32,.84,length(aa)));
    totalEmissiveRadiance+=sgAir*sgDay*fresnel*(.024+.25*sgWet);
  }else if(code==${CONCRETE}){
    vec2 q=bay*vec2(3.,2.);
    vec2 aa=max(fwidth(q)*.5,vec2(.001));
    float marks=max(seam(q.x,.012,aa.x),seam(q.y,.01,aa.y));
    vec2 bolt=abs(fract(q*2.)-.5);
    float pits=1.-smoothstep(.023,.057,length(bolt));
    float rust=stagger(vec2(floor(p.x*5.),floor(p.y*.076)));
    float voids=step(.368,fract(bay.x))*step(fract(bay.x),.642)*step(.174,fract(bay.y))*step(fract(bay.y),.778);
    voids*=step(.72,stagger(vec2(floor(bay.x),floor(n.x+n.z*3.))));
    hue*=.83+.33*stagger(floor(q))-.125*rust;
    hue*=(1.-focus*(.37*marks+.51*pits))*(1.-.879*voids*focus);
    totalEmissiveRadiance+=hue*.034*sgNight;
  }else if(code==${NETTING}){
    vec2 q=bay*vec2(1.,2.);
    float rib=max(seam(q.x,.047,texel.x*.54),seam(q.y,.071,texel.y));
    float cross=seam(q.x+q.y,.029,texel.x+texel.y);
    hue*=.91+.21*stagger(floor(q))-.24*cross;
    hue=mix(hue,vec3(.012,.061,.094),rib*.87*focus);
    totalEmissiveRadiance+=hue*(.17+.24*sgDay);
  }else if(code==${GRAVEL}){
    float tyre=seam(p.x*.54,.163,max(fwidth(p.x)*.27,.014));
    float s=stagger(floor(p*7.));
    hue*=bay.x*(.88+.15*s+.46*chip.r-.19*tyre);
    totalEmissiveRadiance+=hue*bay.y*sgNight*vec3(1.,.71,.39);
  }else if(code==${JEWEL}){
    hue*=.64;
    totalEmissiveRadiance+=sparkle(wallPoint)*(.08+.92*sgNight);
  }else if(code==${LACQUER}){
    // The pedestal carries local metre coordinates in its UV field. Reflect
    // the eye ray in that moving basis, then intersect the elliptical ring.
    mat2 world=mat2(dFdx(wallPoint.xz),dFdy(wallPoint.xz));
    mat2 local=mat2(dFdx(bay),dFdy(bay));
    vec2 xz=local*inverse(world)*ray.xz;
    vec3 ref=vec3(xz.x,-ray.y,xz.y),q=vec3(bay.x,0.,bay.y);
    float d=4.;
    for(int j=0;j<16;j++){
      vec2 ellipse=vec2(q.x*.49,(q.y-1.37)*1.12);
      d=length(vec2((length(ellipse)-1.)*1.27,q.z))-.55;
      if(d<.036||q.y>3.1)break;
      q+=ref*d*.64;
    }
    totalEmissiveRadiance+=sgAir*(.06+fresnel*.32);
    if(d<.11)totalEmissiveRadiance+=sparkle(q)*(.031+.33*sgNight);
  }else if(code==${SOFFIT}){
    float downlight=pow(max(.0,cos(bay.y*50.26)),5.);
    totalEmissiveRadiance+=vec3(.452,.25,.062)*sgNight*(.42+downlight*.42);
  }else if(code==${GRANITE}){
    vec2 tile=fract(bay);
    float frame=max(seam(bay.x,.008,texel.x*.5),seam(bay.y,.013,texel.y*.5));
    float slit=step(.71,stagger(floor(bay)+floor(n.xz*21.)))*step(.4,tile.y)*step(tile.y,.57);
    hue*=1.15-.41*focus*frame-.38*step(.89,tile.y);
    totalEmissiveRadiance+=vec3(.73,.437,.071)*slit*sgNight;
    totalEmissiveRadiance+=hue*(.29+fresnel);
    totalEmissiveRadiance+=sgAir*sgDay*(.032+.052*fresnel);
  }else if(code==${PORCELAIN}){
    vec2 q=p*vec2(.61,2.44);
    vec2 aa=max(vec2(.001),fwidth(q)*.5);
    float tile=max(seam(q.x,.004,aa.x),seam(q.y,.021,aa.y));
    hue*=.96-.31*tile*(1.-smoothstep(.12,.8,length(aa)));
    totalEmissiveRadiance+=hue*vec3(.12,.133,.356)*sgNight;
  }else if(code==${MEDIA}){
    float d=sin(.67*wallPoint.y+.45*dot(wallPoint,axis)-sgTime*.56);
    float pulse=cos(.74*wallPoint.y-.58*dot(wallPoint,axis)+sgTime*.27);
    vec3 ribbon=mix(vec3(.024,.183,.24),vec3(.85,.12,.065),smoothstep(-.69,.43,d));
    ribbon=mix(ribbon,vec3(1.,.47,.19),smoothstep(.04,.17,pulse)*smoothstep(.31,.47,d));
    float pixels=step(.18,fract(wallPoint.y*18.));
    totalEmissiveRadiance+=ribbon*(.64+.46*sgNight)*mix(.88,pixels,1.-smoothstep(1.3,7.,range));
    hue*=.086;
  }else if(code==${OPAQUE}){
    totalEmissiveRadiance+=mix(vec3(.046,.057,.063),vec3(.052,.032,.017),sgNight);
    hue*=.64;
  }else if(code==${LOUVRE}){
    hue*=.46+.54*seam(p.y*4.5,.17,max(.06,.45*fwidth(p.y*4.5)));
  }else if(code>=${WARM}&&code<=${BEACON}){
    float power=code==${WARM}?2.55:code==${COOL}?1.18:3.2+1.72*sin(sgTime*3.14);
    totalEmissiveRadiance+=power*hue*sgNight;
  }else if(code>=${GLASS}&&code<=${FIN}||code==${CABIN}||code==${SMOKED}||code==${LANTERN}){
    bool hall=code==${LOBBY},hotel=code==${HOTEL},facets=code==${SCALLOP};
    vec2 uv=bay;
    if(facets)uv.x+=.16*mod(floor(uv.y),2.);
    vec2 pane=fract(uv),cell=floor(uv);
    // On the curved corner the normal varies even within one pane.
    // Use the glazing grid for blinds and lights across that surface.
    bool curved=code==${LANTERN};
    vec2 face=curved?vec2(0.):n.xz;
    float block=floor(dot(wallPoint.xz,face)*.026);
    vec2 seed=cell+floor(face*131.)+block;
    float roll=stagger(seed);
    float row=stagger(vec2(block,cell.y+floor(face.y*73.)));
    vec2 office=vec2(floor(cell.x*.19)+floor(face.x*59.),cell.y+block);
    float suite=stagger(office+29.27);
    float slant=facets?(mod(cell.x+cell.y,2.)-.5)*.73:0.;
    float bend=(roll-.5)*focus+slant+.17*sin(p.x*.37)*cos(p.y*.47);
    vec3 refl=environmentAt(ray,normalize(n+axis*(.016*bend)),bend,range);
    float vertical=seam(uv.x,code==${FIN}?.047:.024,texel.x*.59);
    float horizontal=seam(uv.y,.014,texel.y*.57);
    float bars=max(vertical,horizontal)*focus;
    float spandrel=mix(.21,1.-smoothstep(.165,.208,pane.y),focus);
    if(code==${PRISM}||code==${CABIN})spandrel=0.;
    vec3 frameColor=code==${FIN}?vec3(.029,.044,.054):vec3(.044,.063,.078);
    if(hotel){
      bars=max(bars,max(seam(uv.x,.097,texel.x*.5),seam(uv.y,.116,texel.y*.61))*focus);
      bars=max(bars,seam(uv.x+.29,.011,texel.x*.58)*focus*.66);
      frameColor=vec3(.78,.79,.73);
    }
    float occ=mix(row,suite,.56);
    float working=smoothstep(5.6,7.8,sgHour)*(1.-smoothstep(21.7,24.,sgHour));
    float pattern=smoothstep(.86-.29*working,.91-.29*working,occ+.055*roll);
    if(hotel)pattern=step(.762,roll);
    if(hall)pattern=.7+.25*roll;
    if(code==${PRISM})pattern=0.;
    vec3 lamp=mix(vec3(1.,.59,.255),vec3(.63,.83,1.),smoothstep(.11,.47,stagger(office+53.7)));
    if(hotel||hall)lamp=vec3(1.,.601,.251);
    float blind=step(.78,roll)*smoothstep(.39,.63,pane.y);
    float ceiling=1.-smoothstep(.0,.06,abs(pane.y-.88-dot(ray,axis)*.14));
    float interior=(1.-spandrel)*(.103+.237*roll+.96*ceiling-blind*.063);
    if(hall){
      float silhouette=step(.71,stagger(vec2(floor(uv.x*1.3),18.)))*step(pane.y,.51);
      interior*=.38+.55*ceiling+.14*sin(2.4*p.x)-.19*silhouette;
    }
    float occupancy=mix(pattern,.23*working,smoothstep(.28,.87,texel.y));
    vec3 lights=lamp*mix(occupancy*.208,pattern*interior,focus);
    if(code==${CABIN})lights=vec3(.86,1.1,1.39);
    if(hotel)lights+=frameColor*bars*vec3(.126,.177,.489)+pattern*lamp*.181*(1.-bars);
    vec3 shine=refl*(.58+.49*fresnel+wet)*(.932+.136*roll)*(1.-spandrel*.31);
    shine*=mix(vec3(.69,.76,.81),hue*1.53,.51);
    shine+=sgDay*vec3(.027,.026,.023);
    float sunward=dot(n,sgSolar);
    shine=mix(shine,vec3(dot(shine,vec3(.298,.59,.112))),.25*sgDay);
    shine*=1.-sgDay*(.159-.241*sunward);
    shine+=sgDirect*sgSunTint*.095*max(.0,sunward);
    if(code==${SMOKED}||curved){
      float line=seam(uv.y+.264,.014,texel.y*.53);
      float transom=seam(uv.x+.337,.012,texel.x*.54);
      float hardware=(curved?line:max(line,transom))*focus;
      float visible=smoothstep(.02,.29,pane.x)*smoothstep(.0,.25,1.-pane.x);
      float recess=visible*(1.-spandrel);
      float veil=blind*.147+step(.87,roll)*visible*.172;
      float cloud=pow(max(0.,dot(reflect(ray,n),normalize(sgSolar+vec3(0.,-.44,0.)))),4.);
      float film=.065+.201*row+.19*roll+veil+.074*recess;
      if(curved)film+=.16+cloud*cloud*.84;
      shine*=film*vec3(.913,.962,.937);
      shine+=sgDay*vec3(.018,.014,.009)*ceiling;
      bars=max(bars,hardware*.849);
      frameColor=vec3(.018,.024,.026);
    }
    hue*=.102+.033*roll+.07*blind+.043*spandrel;
    hue=mix(hue,frameColor,bars);
    totalEmissiveRadiance+=shine*(1.-bars*.88)+lights*sgNight*(1.-bars*.74);
    grain=1.;wet=.0;
  }else{
    totalEmissiveRadiance+=hue*sgNight*.041;
    totalEmissiveRadiance+=hue*sgSunTint*sgDirect*.41*pow(max(0.,dot(reflect(ray,n),sgSolar)),39.);
  }
  diffuseColor.rgb=hue*grain*(1.-wet);
`

export function glazing(uniforms,modern){
  if(materials.has(uniforms))return materials.get(uniforms)
  const material=new T.MeshLambertMaterial()
  let maps
  material.customProgramCacheKey=()=> 'xian-high-rise'
  material.onBeforeCompile=shader=>{
    const mirrors=Array.from({length:8},()=>new T.Vector4())
    const roofLine=new Float32Array(8)
    for(const [i,box] of (modern.mirrors??[]).entries()){
      mirrors[i].set(box.x,box.z,box.w*.5,box.d*.5)
      roofLine[i]=box.top
    }
    maps??={glassSky:{value:plate('sky')},glassRock:{value:plate('rock')},glassType:{value:lettering()},
      mirrors:{value:mirrors},roofLine:{value:roofLine}}
    Object.assign(shader.uniforms,uniforms,maps)
    shader.vertexShader='attribute vec4 coat;\n'+fields+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wallPoint=position;wallNormal=normal;
      finish=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
      bay=uv;
      if(coat.w==${PLAQUE}.)bay.x=floor(uv.x*.5)+.001+.998*mod(uv.x,2.);
    `)
    shader.fragmentShader=atmosphereFields+fields+optics+shader.fragmentShader.replace('#include <color_fragment>',shade)
  }
  materials.set(uniforms,material)
  return material
}
