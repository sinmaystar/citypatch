import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {lighting,irradiance} from './lighting.js'
import {lettering,signUv} from './lettering.js'
import {labels} from './mesh.js'
import {old,north} from './survey.js'
import {pool} from './plan.js'
import {STONE,GLASS,FLOOR,PAVING,TRACKSIDE,TILE,SOFFIT,PANEL,GRILLE,LIGHT,AMBER,TYPE,CLOCK,ASPHALT,BOARD,OFFICE,WOOD,GUIDE,SEAT,RISER,TYRE,CAR,ROOF,SKY,ESCALATOR,GARAGE,WINDSCREEN,SHELF,FACADE_CLOCK,SMOKED,SIGNAL,SEDUM,POOL,SPRAY,BLOOM,POSTER} from './finishes.js'

const materials=new WeakMap()
const checking=labels.indexOf('check')
const standby=labels.indexOf('prepare')
const fields=`
  varying vec4 railFinish;
  varying vec2 railUv,railTangent;
  varying vec3 travel,railNormal,railPoint;
`
const functions=`
  uniform sampler2D railRock,railSky,railWords,railLighting;
  ${irradiance}
  float variation(vec2 xy){
    vec3 p=fract(xy.xyx*vec3(.1371,.1149,.1457));
    p+=dot(p,p.zxy+18.83);
    return fract((p.x+p.y)*p.z);
  }
  float divisions(vec2 p,vec2 width){
    vec2 aa=max(vec2(.0004),.58*fwidth(p));
    vec2 f=abs(fract(p-.5)-.5);
    vec2 bars=(1.-smoothstep(width-aa,width+aa,f))*(1.-smoothstep(vec2(.07),vec2(.62),aa));
    return max(bars.x,bars.y);
  }
  float clockHand(vec2 p,float turns,float len,float w){
    vec2 axis=vec2(sin(turns*6.283185),cos(turns*6.283185));
    return 1.-smoothstep(w,w+.009,length(p-axis*clamp(dot(p,axis),-.061,len)));
  }
  vec3 glazing(vec2 uv,vec3 ray,vec3 n,vec3 frame,float office,float interior){
    vec2 cell=floor(uv);
    float seed=variation(cell);
    vec2 q=fract(uv);
    vec3 r=reflect(ray,n);
    r.y+=(seed-.5)*.034+sin(q.x*6.28)*.0035;
    vec2 coord=vec2(atan(r.x,-r.z)*.159155+1.033+sgTime*.000047,
      asin(clamp(r.y,0.,1.))*.63662);
    vec3 sky=mix(sgAir,textureLod(railSky,coord,1.85).rgb,.8*(1.-sgOvercast));
    sky*=vec3(.35,.54,.69)*(.12+.88*sgDay);
    vec3 hit=travel+r*64.;
    float u=dot(hit.xz,vec2(n.z,-n.x));
    float street=variation(vec2(floor(u/20.),18.));
    float pane=variation(floor(vec2(u*.44,hit.y*.28)));
    float town=1.-smoothstep(-.5,.5,hit.y-7.-23.*street*street);
    float lights=step(.83,pane)*(1.-divisions(vec2(u*.44,hit.y*.28),vec2(.12,.18)));
    vec3 city=vec3(.067,.091,.112)*(.47+.53*street)*sgDay;
    city+=vec3(.37,.251,.134)*sgNight*lights;
    vec3 sheen=mix(sky,city,town);
    float fres=pow(1.-clamp(dot(-ray,n),0.,1.),3.);
    float facing=max(.25,-dot(n,ray));
    vec2 room=uv+vec2(dot(ray.xz,vec2(n.z,-n.x)),ray.y)/facing;
    float lamp=divisions(room*vec2(.5,.73),vec2(.01,.04));
    float shade=step(.16,variation(floor(room*vec2(.8,.5))));
    float lit=mix(.41+.34*shade,step(.46,seed),office);
    float tint=.79+.23*seed;
    float ribs=divisions(uv,vec2(.015,.018));
    vec3 light=mix(vec3(.388,.274,.165),vec3(.305,.333,.308),step(.79,seed));
    float blinds=1.-.27*divisions(uv*vec2(.5,12.),vec2(0.,.21))*step(.37,seed)*office;
    vec3 inner=vec3(.023,.038,.048)*sgDay+light*lit*(.13+.87*sgNight)*(.52+.48*q.y)*blinds;
    inner+=vec3(.46,.318,.214)*lamp*lit*(.21+.79*sgNight);
    vec3 paneColor=inner*tint+sheen*(.52+.41*fres)*tint;
    paneColor=mix(paneColor,sheen*.2+inner*.78+vec3(.08,.116,.15)*(.23+.77*sgDay),interior);
    return mix(paneColor,frame*(.117+.62*sgDay),ribs);
  }

  vec3 floorBounce(vec3 ray,vec3 grain,vec3 tint,float shade,float pool,float lit,bool hall){
    float depth=1./max(.037,-ray.y);
    float slope=pow(1.-max(0.,-ray.y),3.);
    float jitter=grain.b*.47;
    float width=railPoint.x>0.?74.:62.;
    vec2 ceiling=travel.xz+ray.xz*(depth*(hall?13.:7.)+jitter);
    float fins=divisions(ceiling/vec2(width/4.,10.),vec2(.018,.029));
    float window=1.-smoothstep(6.,14.,abs(ceiling.x));
    float fade=1.-smoothstep(12.,23.,depth);
    float lantern=pow(.5+.5*cos((travel.x+jitter)*.382),5.);
    float edge=lantern*exp(-.013*pow(abs(abs(travel.x)-width),2.));
    vec3 stripes=vec3(.48,.389,.297)*(fins*.156+edge*.19+window*.079)*slope*fade;
    vec3 sky=vec3(.115,.138,.165)*slope*sgDay*(.36+.32*window);
    vec3 wall=vec3(.183,.123,.068)*pool*(.12+.88*lit);
    return (tint*(.039+.26*lit)+sky+stripes+wall)*(1.-shade*.9);
  }
`

const texture=`
  int kind=int(railFinish.w+.5);
  vec3 tint=railFinish.rgb;
  vec3 n=normalize(railNormal)*(gl_FrontFacing?1.:-1.);
  vec3 ray=railPoint-cameraPosition;
  float range=length(ray);
  ray/=max(.001,range);
  bool downtown=railPoint.x>0.;
  vec2 p=abs(n.y)>.62?travel.xz:vec2(dot(travel.xz,railTangent),travel.y);
  float extent=downtown?102.:198.;
  float front=downtown?(travel.z>0.?${old.south}.:${old.north}.):(travel.z>0.?${north.south}.:${north.north}.);
  float span=downtown?(travel.z>0.?71.:110.):84.;
  float x=abs(travel.x),z=abs(travel.z);
  float localY=travel.y;
  bool tracks=z<extent;
  bool hall=tracks&&x<=(downtown?74.:62.)&&localY>8.4;
  bool entrance=z>=extent&&z<front&&x<span;
  bool covered=tracks&&localY<(downtown?12.:14.)||hall&&localY<(downtown?30.:29.56)||entrance&&localY<19.;
  float shelter=covered?.86:0.;
  if(hall&&x<11.)shelter*=.71+.19*smoothstep(5.,11.,x);
  vec4 lightMap=railLight(travel.xz,downtown);
  float shade=hall?lightMap.g:lightMap.r;
  float pool=hall?lightMap.a:lightMap.b;
  vec3 grain=texture2D(railRock,p*.35).rgb-.5;
  float spec=pow(max(0.,dot(reflect(ray,n),sgSolar)),70.)*sgDirect;
  float fres=pow(1.-clamp(-dot(ray,n),.0,1.),3.);
  float lit=sgNight;
  float warm=0.;
  if(kind==${POSTER}){
    vec3 printColor=texture2D(railWords,railUv).rgb;
    tint=printColor*printColor;
    totalEmissiveRadiance+=tint*(1.21+.42*lit);
  }else if(kind==${TYPE}){
    float alpha=texture2D(railWords,railUv,-.44).a;
    if(alpha<.33)discard;
    float paint=smoothstep(.26,.55,alpha);
    float screen=tracks&&localY>3.6&&localY<7.4&&x>(downtown?73.:61.)?1.:0.;
    if(!downtown&&hall&&localY>11.&&localY<24.)screen=1.;
    totalEmissiveRadiance+=tint*paint*(.19+.41*screen*sgDay+sgNight*(tint.g<.05?1.11:1.56));
  }else if(kind==${CLOCK}||kind==${FACADE_CLOCK}){
    vec2 xy=railUv-.5;
    float r=length(xy),t=atan(xy.x,xy.y)*1.909859;
    float dist=abs(fract(t+.5)-.5);
    float fine=abs(fract(t*5.+.5)-.5);
    float mark=step(.414,r)*step(r,.459)*step(dist,.051);
    mark=max(mark,step(.404,r)*step(r,.438)*step(fine,.038));
    if(kind==${FACADE_CLOCK}){
      float border=max(abs(xy.x),abs(xy.y));
      mark=step(.268,border)*step(border,.434)*step(dist,.082);
      xy.x*=4.28/2.77;
    }else{
      if(r>.499)discard;
      float rim=smoothstep(.446,.479,r);
      tint=mix(tint,vec3(.117,.14,.163),rim);
    }
    mark=max(mark,1.-smoothstep(.03,.042,r));
    float hands=max(clockHand(xy,sgHour/12.,.236,.022),clockHand(xy,sgHour,.344,.013));
    tint=mix(tint,kind==${CLOCK}?vec3(.034,.038,.042):vec3(.18,.028,.013),max(mark,hands));
    totalEmissiveRadiance+=tint*(.16+.84*lit+(kind==${CLOCK}?.27*sgDay:0.));
  }else if(kind==${LIGHT}||kind==${AMBER}){
    totalEmissiveRadiance+=tint*(kind==${LIGHT}?.66+2.37*lit:.11+1.96*lit);
  }else if(kind==${GLASS}||kind==${OFFICE}||kind==${SMOKED}){
    bool office=kind==${OFFICE};
    vec2 cell=p/(office?vec2(1.74,3.61):vec2(1.33,1.83));
    float thick=divisions(cell,vec2(.052,.084));
    float interior=abs(n.y)<.1&&dot(railPoint.xz-(downtown?vec2(${old.x},${old.z}):vec2(${north.x},${north.z})),n.xz)<0.?1.:0.;
    float transmission=kind==${SMOKED}?.31+.43*lit:office?1.-.96*thick:1.;
    if(downtown&&kind==${SMOKED}&&x<5.25&&localY>6.)transmission*=.66+.34*lit;
    vec3 pane=glazing(cell,ray,n,tint,office?1.:0.,interior)*transmission;
    // The platform canopy hides the open sky from the hall's lower panes.
    if(downtown&&tracks&&abs(x-${old.half}.)<.24){
      float opening=smoothstep(13.,19.,localY);
      pane*=mix(vec3(.47,.34,.22),vec3(1.),opening);
      spec*=opening;
    }
    totalEmissiveRadiance+=pane+spec*sgSunTint*1.1;
    tint*=office?.047+.87*thick:.026;
  }else if(kind==${STONE}){
    vec2 q=p*(downtown?vec2(.74,1.52):vec2(.77,1.67));
    if(!downtown)q.x+=.5*mod(floor(q.y),2.);
    float joint=divisions(q,vec2(.0049,.0103));
    float bed=variation(floor(q))-.5;
    float under=smoothstep(0.,2.3,localY);
    float shadow=1.;
    if(z>=front-.6&&z<front+9.&&x<span){
      float top=downtown&&travel.z>0.?20.:15.94;
      shadow-=.31*smoothstep(top-2.9,top,localY)*(1.-step(top,localY));
    }
    if(entrance)shadow*=.75+.21*smoothstep(0.,2.6,localY);
    tint*=1.+grain.g*.59+.124*bed-.51*joint;
    tint*=shadow*(.64+.36*under);
    float module=downtown?(travel.z>0.?6.57:10.):8.;
    float beam=pow(.5-.5*cos(travel.x*6.283185/module),3.);
    warm=.089+.42*beam+.17*pool;
    if(covered)warm=.31+.21*pool;
  }else if(kind==${PAVING}||kind==${FLOOR}||kind==${TRACKSIDE}){
    bool outer=kind==${PAVING};
    bool island=kind==${TRACKSIDE};
    bool danfeng=outer&&downtown&&travel.z<0.;
    vec2 q=danfeng?p/vec2(1.12,.60):p*(outer?vec2(1.18,2.36):vec2(1.24));
    if(outer&&!danfeng)q.x+=.5*mod(floor(q.y),2.);
    float lip=divisions(q,vec2(.005,.009));
    float stripe=danfeng?0.:divisions(p/(outer?9.:8.2),vec2(outer?.026:.009));
    float fleck=variation(floor(q))-.5;
    float detail=1.-smoothstep(.02,.41,max(fwidth(q.x),fwidth(q.y)));
    tint*=1.+grain.g*(outer?.59:.32)+fleck*.147*detail-lip*.37-stripe*.41;
    if(danfeng)tint*=1.-.12*divisions(q,vec2(.055,.117))+.35*grain.r;
    if(outer){
      float spill=1.-smoothstep(0.,19.,z-front);
      float flood=exp(-.003*pow(abs(z-front-21.),2.));
      float row=.5+.5*cos(.386*travel.x);
      warm=(.057+.54*pool+spill*(.15+.12*row)+flood*.084)*(1.-shade*.73);
      tint*=.9-.25*spill-.24*sgWet;
      tint*=1.-.86*shade;
      totalEmissiveRadiance+=sgAir*sgDay*fres*(.034+.45*sgWet);
      totalEmissiveRadiance+=vec3(.31,.197,.094)*sgWet*lit*fres*(pool+.84*row*flood);
      totalEmissiveRadiance+=sgSunTint*spec*sgWet*.24;
    }else{
      float edge=hall?smoothstep(5.,30.,x):1.;
      tint*=.78+.18*(1.-edge)+.16*pool;
      if(island)tint*=.8;
      totalEmissiveRadiance+=floorBounce(ray,grain,tint,shade,pool,lit,hall)*(island?.61:1.);
      tint*=1.-.84*shade;
    }
  }else if(kind==${TILE}){
    bool historic=downtown&&travel.z>0.&&abs(n.y)>.62;
    vec2 q=p*vec2(historic?4.17:4.33,3.2);
    float visible=1.-(historic?smoothstep(.34,.68,fwidth(q.x)):smoothstep(.12,.58,fwidth(q.x)));
    float rib=cos(q.x*6.283185);
    tint*=.76+(.34*rib+.184*sin(q.y*6.283185))*visible+grain.r*.52;
    totalEmissiveRadiance+=sgSunTint*spec*.42;
    if(historic){
      float glaze=pow(.5+.5*rib,3.);
      tint*=1.02+.42*rib*visible;
      totalEmissiveRadiance+=vec3(.86,.91,.74)*(.067+.21*mix(.31,glaze,visible))*sgDay;
    }else totalEmissiveRadiance+=vec3(.063,.11,.124)*(.21+.43*visible*rib*rib)*sgDay;
    warm=.085;
  }else if(!downtown&&(kind==${SKY}||kind==${SOFFIT}&&localY>24.)){
    // Long blades run north to south. At the far end of the waiting
    // room their projected pitch falls well below one pixel.
    float q=travel.x*4.36;
    float sharp=1.-smoothstep(.24,.88,fwidth(q));
    float strip=.57+.42*cos(6.283185*q)*sharp;
    float daylight=kind==${SKY}?1.:0.;
    tint=vec3(.62,.594,.553)*strip;
    totalEmissiveRadiance+=vec3(1.,.91,.78)*(.047*strip+.86*daylight*sgDay*(1.-strip*.71));
    vec2 lamps=vec2((fract(q/12.)-.5)*2.752,abs(fract(travel.z*7./396.+.5)-.5)*56.571-15.4);
    lamps.x=abs(lamps.x)-.116;
    float beam=1.-smoothstep(.055,.13+min(.39,length(fwidth(travel.xz))),length(lamps));
    totalEmissiveRadiance+=vec3(1.,.84,.67)*(1.66+lit)*beam;
  }else if(kind==${SOFFIT}||kind==${PANEL}||kind==${GRILLE}){
    bool vent=kind==${GRILLE};
    vec2 grid=p*(vent?vec2(.56,8.):vec2(.51,.88));
    float lip=divisions(grid,vent?vec2(.027,.32):vec2(.004,.008));
    tint*=1.-lip*(vent?.74:.47)+grain.b*.16;
    if(kind==${SOFFIT}){
      float rib=divisions(p*vec2(.36,3.5),vec2(.012,.14));
      tint*=.84-.21*rib;
      totalEmissiveRadiance+=tint*(.079+.155*lit);
      warm=.14;
    }else warm=.071;
  }else if(kind==${GUIDE}){
    float dotBand=divisions(p*5.35,vec2(.145,.157));
    tint*=1.-dotBand*.21+grain.g*.33;
    warm=.24;
  }else if(kind==${BOARD}){
    tint*=.7+.18*divisions(p*48.,vec2(.14));
    totalEmissiveRadiance+=tint*.56;
    if(tracks&&localY<7.4&&x>(downtown?73.:61.)){
      totalEmissiveRadiance+=vec3(.039,.041,.048)*sgDay*(.75+.25*fres);
    }
  }else if(kind==${SKY}){
    vec2 coord=vec2(atan(ray.x,-ray.z)*.159155+1.033+sgTime*.000047,
      asin(clamp(ray.y,0.,1.))*.63662);
    vec3 pane=mix(sgAir,textureLod(railSky,coord,2.1).rgb,.88*(1.-sgOvercast));
    float bar=divisions(p/vec2(2.5,2.76),vec2(.019,.022));
    totalEmissiveRadiance+=pane*vec3(.66,.79,.89)*sgDay*(1.-.87*bar);
    float reflection=divisions((travel.xz-ray.xz/max(.2,ray.y)*3.)/vec2(8.2,20.),vec2(.012,.015));
    vec3 night=vec3(.021,.032,.056)+pane*vec3(.02,.041,.079);
    totalEmissiveRadiance+=(night+vec3(.195,.153,.112)*reflection)*(1.-.84*bar)*lit;
    tint*=.082;
  }else if(kind==${ROOF}){
    float seam=divisions(p*vec2(.084,2.3),vec2(.005,.049));
    float ridge=cos(p.y*14.451)*(1.-smoothstep(.1,.34,fwidth(p.y)));
    vec2 sheet=p/vec2(8.,18.);
    float tinting=variation(floor(sheet));
    float lip=divisions(sheet,vec2(.016,.007));
    float stain=1.-smoothstep(.0,.18,fract(sheet.y));
    tint*=.78+.12*ridge+.24*tinting+grain.g*.36-.32*seam-.24*lip-.097*stain;
    totalEmissiveRadiance+=sgSunTint*spec*.51;
  }else if(kind==${POOL}){
    vec2 d=p-vec2(${pool.x},${pool.z});
    vec2 ripple=texture2D(railRock,p*.45+sgTime*vec2(.014,.027)).rb-.5;
    // The twelve nozzles land on a ring. Use distance to the nearest
    // impact for the foam, and let the smaller ripples disperse.
    float radius=length(d);
    float arc=fract(atan(d.y,d.x)*1.90986+.5)-.5;
    float drop=length(vec2(radius-2.09,arc*1.094))+.37*ripple.r;
    float foam=1.-smoothstep(.057,.43,drop);
    float wave=sin(21.*drop-3.1*sgTime)/(1.+drop*drop);
    vec3 surface=normalize(vec3(.44*ripple.x+.092*wave,1.,.44*ripple.y));
    vec3 r=reflect(ray,surface);
    float glint=pow(max(0.,dot(r,sgSolar)),48.);
    vec2 coord=vec2(atan(r.x,-r.z)*.159155+1.033,asin(clamp(r.y,0.,1.))*.63662);
    vec3 sky=mix(sgAir,textureLod(railSky,coord,2.5).rgb,.58*(1.-sgOvercast));
    tint=mix(tint*(.4+.21*wave+ripple.r),vec3(.74,.85,.8),foam);
    totalEmissiveRadiance+=sky*sgDay*(.08+.6*fres)+sgSunTint*glint*sgDirect;
    warm=.24+.75*foam;
  }else if(kind==${SPRAY}){
    float t=length(travel.xz-vec2(${pool.x},${pool.z}));
    float mist=texture2D(railRock,vec2(t+sgTime*1.24,travel.y)*.34).r;
    if(mist<.35+.17*(1.-smoothstep(2.1,3.76,t)))discard;
    tint*=.29+mist;
    totalEmissiveRadiance+=tint*(.16+.53*lit);
  }else if(kind==${BLOOM}){
    vec2 leaf=p*7.4+.75*grain.rb+.39*sin(p.yx*3.85);
    float seed=variation(floor(leaf));
    vec2 offset=fract(leaf)-.5+.21*vec2(seed-.5,variation(floor(leaf)+1.)-.5);
    float bud=length(offset)+.24*grain.g;
    float petal=1.-smoothstep(.17+.22*seed,.44+.17*seed,bud);
    float fade=clamp(length(fwidth(leaf))-.28,0.,1.);
    vec3 sprig=mix(vec3(.021,.038,.005),vec3(.069,.123,.018),seed);
    vec3 head=mix(tint,vec3(.97,.58,.13),.57*step(tint.g,tint.r)*(1.-smoothstep(.0,.12,bud)));
    vec3 close=mix(sprig,head,petal)*(.47+seed+.86*grain.g);
    tint=mix(close,(tint*.56+vec3(.017,.032,.005))*(.94+1.5*grain.g),fade);
    warm=.17;
  }else if(kind==${SEDUM}){
    // Shallow planted beds divided by pale maintenance strips.
    vec2 bed=p/vec2(19.,13.);
    float paved=divisions(bed,vec2(.017,.025));
    float joints=divisions(p*1.24,vec2(.024));
    vec3 grass=texture2D(railRock,p*.053).rgb-.5;
    float shoots=variation(floor(bed));
    vec2 patchCell=p*vec2(.32,.43)+.7*grass.rb;
    vec2 a=floor(patchCell),f=smoothstep(vec2(0.),vec2(1.),fract(patchCell));
    float patchTone=mix(mix(variation(a),variation(a+vec2(1.,0.)),f.x),
      mix(variation(a+vec2(0.,1.)),variation(a+1.),f.x),f.y);
    tint*=.43+.17*shoots+.67*patchTone+.93*grain.g+.77*grass.g;
    tint.r+=.041*shoots*patchTone;
    tint=mix(tint,vec3(.39,.35,.29)*(.89+.3*grain.r-.21*joints),paved);
  }else if(kind==${GARAGE}){
    vec2 panel=fract(railUv);
    float openBay=step(.258,panel.y)*step(panel.y,.89)*step(.067,panel.x);
    float bars=divisions(railUv*vec2(9.,2.),vec2(.106,.032));
    float shutters=divisions(railUv*vec2(1.,8.),vec2(.036,.18));
    float windows=openBay*(1.-.87*bars)*(1.-.39*shutters);
    float glow=variation(floor(railUv));
    tint*=1.-.92*windows+grain.r*.46;
    totalEmissiveRadiance+=lit*windows*vec3(.195,.184,.131)*(.36+.51*glow);
    warm=.098;
  }else if(kind==${ESCALATOR}){
    float ribs=divisions(vec2(p.x*15.,localY*6.),vec2(.22,.01));
    float mark=smoothstep(.415,.44,abs(railUv.x-.5));
    tint=mix(tint*(.74-.56*ribs),vec3(.84,.51,.091),mark);
    warm=.41;
  }else if(kind==${SEAT}){
    float t=fract(railUv.x);
    float fringe=divisions(railUv,vec2(.033,.035));
    tint*=.74+.32*sin(t*3.14159)-.57*fringe+grain.g*.58;
    totalEmissiveRadiance+=(vec3(.016,.025,.03)+.066*fres)*(.47+.53*sgDay);
    warm=.37;
  }else if(kind==${RISER}){
    float edge=smoothstep(.59,.94,railUv.y);
    float joint=divisions(vec2(p.x*.79,.5),vec2(.004,0.));
    tint*=.89-.33*edge+.49*grain.g-.16*joint;
    totalEmissiveRadiance+=tint*(.072+.061*sgDay);
    warm=.42;
  }else if(kind==${TYRE}){
    vec2 xy=2.*railUv-1.;
    float r=length(xy);
    if(r>1.)discard;
    float spoke=pow(.5+.5*cos(atan(xy.y,xy.x)*10.),1.3);
    float rim=step(r,.64)*(.57*spoke+.27)+step(r,.25)*.29;
    tint=mix(vec3(.013,.014,.017),tint,rim);
    tint*=.69+.31*smoothstep(-1.,.5,xy.y);
  }else if(kind==${SHELF}){
    vec2 q=railUv;
    float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
    float trim=divisions(q,vec2(.071,.075))*step(.044,edge);
    float foil=step(.23,q.x)*step(q.x,.77)*step(.29,q.y)*step(q.y,.79);
    float lettering=divisions(q*vec2(1.,14.),vec2(.062,.17));
    tint=mix(tint,vec3(.83,.59,.295),.61*trim+.71*foil*(1.-lettering));
    tint*=.65+.31*smoothstep(.0,.097,edge)+grain.b*.38;
    totalEmissiveRadiance+=tint*vec3(.51,.412,.282)*(.28+lit);
  }else if(kind==${WINDSCREEN}){
    vec3 r=reflect(ray,n);
    vec2 coord=vec2(atan(r.x,-r.z)*.159155+1.033+sgTime*.000047,
      asin(clamp(r.y,0.,1.))*.63662);
    vec3 sky=mix(sgAir,textureLod(railSky,coord,1.8).rgb,.82*(1.-sgOvercast));
    vec3 hit=travel+r*24.;
    float u=dot(hit.xz,vec2(n.z,-n.x));
    float block=variation(vec2(floor(u/17.),7.));
    float horizon=1.-smoothstep(.0,.78,hit.y-3.-12.*block*block);
    vec2 cell=vec2(u*.54,hit.y*.31);
    float panel=divisions(cell,vec2(.063,.1));
    float window=variation(floor(cell));
    vec3 town=mix(vec3(.081,.129,.16),vec3(.213,.179,.134),panel);
    town*=sgDay*(.49+.68*block+.43*window);
    town+=vec3(.49,.31,.175)*lit*(1.-panel)*step(.61,window);
    sky*=vec3(.38,.57,.69)*(.11+.89*sgDay);
    vec3 shine=mix(sky,town,horizon)*(.33+.27*fres);
    float glint=1.-smoothstep(.0,.083,abs(r.y-.23));
    tint*=.41+.48*smoothstep(-.42,.3,r.y);
    totalEmissiveRadiance+=shine+sgAir*glint*.059+sgSunTint*spec;
  }else if(kind==${CAR}){
    vec3 r=reflect(ray,n);
    float sky=smoothstep(-.03,.15,r.y);
    tint*=.52+.48*sky+.12*fres;
    totalEmissiveRadiance+=sgAir*sky*(.076+.24*fres)*sgDay+sgSunTint*spec*.89;
    warm=.19;
  }else if(kind==${WOOD}){
    tint*=.9+grain.g*.64;
    warm=.19;
  }else if(kind==${ASPHALT}){
    tint*=(.86+grain.r*.87)*(1.-shade*.89);
    warm=.11;
  }else{
    tint*=.98+grain.g*.14;
    warm=.16;
    totalEmissiveRadiance+=sgSunTint*spec*.32;
  }
  if(kind==${PANEL}||kind==0||kind==${GRILLE}){
    if(covered)warm+=.14;
    float bottom=hall?localY-9.3:tracks?localY-1.43:localY;
    tint*=.57+.43*smoothstep(0.,1.3,abs(bottom));
  }
  totalEmissiveRadiance+=tint*vec3(1.,.712,.406)*lit*warm;
  diffuseColor.rgb=tint;
`

function axis({x,z,c,s}){
  return `vec2(dot(position.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(${c},${s})),
    dot(position.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(${-s},${c})))`
}

export function finish(u,table){
  if(materials.has(u))return materials.get(u)
  const m=new T.MeshLambertMaterial({side:T.DoubleSide})
  m.customProgramCacheKey=()=> 'xian-train-halls'
  let maps
  m.onBeforeCompile=shader=>{
    maps??={railRock:{value:plate('rock')},railSky:{value:plate('sky')},railWords:{value:lettering()},railLighting:{value:lighting(table)}}
    Object.assign(shader.uniforms,u,maps)
    // xaNose.xy is the train midpoint, shared with the track shader.
    // Leave the board on standby if this scene has no moving service.
    shader.uniforms.stationTrain=u.xaNose??{value:new T.Vector4(80000,80000,0,0)}
    shader.vertexShader='attribute vec4 coat; uniform vec4 stationTrain;\n'+fields+signUv+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      railNormal=normal;
      vec2 axisX=position.x>0.?vec2(${old.c},${old.s}):vec2(${north.c},${north.s});
      vec2 tangent=vec2(normal.z,-normal.x);
      railTangent=vec2(dot(tangent,axisX),dot(tangent,vec2(-axisX.y,axisX.x)));
      railPoint=position;
      railUv=uv;
      vec2 loc=position.x>0.?${axis(old)}:${axis(north)};
      travel=vec3(loc.x,position.y-(position.x>0.?${old.grade}:${north.grade}),loc.y);
      railFinish=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
      if(coat.w==${SIGNAL}.||(coat.w==${TYPE}.&&floor(uv.x*.5)==${checking}.)){
        // The midpoint is at the station axis during the dwell. Allow
        // a centimetre for the world-to-station float conversion.
        float centre=dot(stationTrain.xy-position.xz,axisX)+loc.x;
        bool waiting=abs(centre)>.01;
        if(waiting)railFinish.rgb=vec3(.836,.553,.219);
        if(coat.w==${SIGNAL}.)railFinish.w=${LIGHT}.;
        else railUv=address(uv+vec2(waiting?${2*(standby-checking)}.:0.,0.));
      }else if(coat.w==${TYPE}.)railUv=address(uv);
      else if(coat.w==${POSTER}.)railUv=artwork(uv,loc);
    `)
    shader.fragmentShader=atmosphereFields+fields+functions+shader.fragmentShader.replace('#include <color_fragment>',texture)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=1.-shelter;
        // Diffuse skylight through the open sides of the sheds. Fade
        // out under the much deeper, enclosed waiting room floor.
        if(tracks&&localY<14.1&&(kind==0||kind==${PANEL}||kind==${RISER}||kind==${ESCALATOR}||kind==${FLOOR})){
          float edge=downtown?74.:62.;
          float spill=smoothstep(edge-3.,edge+16.,x)*(1.-.42*shade);
          reflectedLight.indirectDiffuse+=tint*vec3(.349,.332,.304)*spill*sgDay;
        }
      `)
  }
  materials.set(u,m)
  return m
}
