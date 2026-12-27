// The physical mullions and soffits define window openings. The room
// projection behind them stays on its own floor as the player moves.
import * as T from 'three'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from './glass.js'

const declarations=`
 varying vec2 officeFloor;
 vec2 podFrame(vec2 local,vec2 xAxis){
   return vec2(dot(local,xAxis),dot(local,vec2(-xAxis.y,xAxis.x)));
 }
 float podFootprint(vec2 p,vec2 halfWidth){
    vec2 v=max(abs(p)-halfWidth,vec2(0.));
    float d=dot(v,v);
    return .405/(1.+11.*d)+.431/(1.+178.*d);
 }
 float podLounge(vec2 p){
    float d=min(min(length(p-vec2(0.,1.144)),length(p-vec2(.92,.68))),
                min(length(p-vec2(.43,-1.06)),length(p-vec2(-.773,-.842))));
    float leg=length(p);
    return .16/(1.+.93*leg*leg)+.61/(1.+21.*leg*leg)+.72/(1.+8.7*d*d);
 }
 float podPlinth(vec2 p){
    float plinth=podFootprint(p-vec2(.594,0.),vec2(1.258,.506));
    float label=podFootprint(p+vec2(1.51,.043),vec2(.51,.295));
    return max(plinth,label);
 }
 float podContact(vec2 v){
    float a=podLounge(podFrame(v-vec2(3.596,-3.588),vec2(.8253,.56464)));
    float b=podLounge(podFrame(v-vec2(3.709,.887),vec2(.5978,.80162)));
    float desk=podFootprint(v+vec2(2.194,5.807),vec2(.812,.313));
    float door=podFootprint(v+vec2(6.,6.744),vec2(2.379,1.407));
    float stage=podFootprint(v-vec2(8.815,-.242),vec2(1.452,1.977));
    float stand=podFootprint(v-vec2(.36,-6.18),vec2(.53,.264));
    float first=podPlinth(podFrame(v-vec2(-8.418,1.625),vec2(.1512,.9885)));
    float second=podPlinth(podFrame(v-vec2(-3.21,6.676),vec2(.9159,.4014)));
    float third=podPlinth(podFrame(v-vec2(3.768,6.865),vec2(.9283,-.37186)));
    float shade=first+second+third+a+b+stage+door+desk+stand;
    return max(.131,1.-shade*.919);
 }
 float financeJoint(float x,float w){
   float footprint=max(.0002,fwidth(x));
   float d=abs(fract(x+.5)-.5);
   return (1.-smoothstep(max(0.,w-.65*footprint),w+.65*footprint,d))*
          (1.-smoothstep(.04,.46,footprint));
 }
 vec3 curtainLight(vec3 p,vec3 normalWS,vec3 eye,vec3 raw,vec3 lit,float slot,float floorN){
    float distanceWS=distance(cameraPosition,p);
    bool lobby=slot==59.;
    bool spandrel=slot==53.;
    vec2 T=vec2(normalWS.z,-normalWS.x);
    float s=dot(p.xz,T);
    float cosView=max(.08,abs(dot(eye,normalWS)));
    vec2 cell=vec2(s/(lobby?1.739:1.575),floorN);
    vec2 d=max(vec2(.001),fwidth(cell));
    float resolved=1.-smoothstep(.41,1.88,d.x);
    float edge=financeJoint(cell.x,.021)*resolved;
    vec2 sheet=floor(cell);
    float azimuth=dot(normalWS.xz,vec2(51.41,89.91));
    float unit=lot(sheet+vec2(azimuth,144.51));
    float tenant=lot(vec2(floor(cell.x*.119),sheet.y+azimuth));
    float storey=lot(vec2(sheet.y+floor(azimuth)*.21,floor(s*.011)));
    float partial=fract(cell.x);
    float y=fract(cell.y);
    float ceilingAO=1.-smoothstep(.71,.987,y);
    // Two planes, drawn in metres behind the envelope. The nearest one
    // carries roller blinds, the deeper one carries illuminated bulkheads.
    vec2 travel=vec2(dot(eye.xz,T)*.632,eye.y*.236)/cosView;
    vec2 inside=cell-travel*min(3.659,.773+3.869*cosView);
    vec2 rear=fract(inside*vec2(.443,1.));
    float shutter=mix(.97,.22,step(.675,tenant)*smoothstep(.064,.756,unit));
    float blind=smoothstep(shutter-.037,shutter+.02,y-.017*travel.y);
    float louvers=.896+.104*cos(y*183.74)*(1.-smoothstep(.004,.038,d.y));
    float officeWall=smoothstep(.446,.494,abs(rear.x-.5));
    float shade=exposureAbove(p);
    float brightness=mix(.091,.281,tenant)*(.664+.436*unit);
    vec3 worktop=mix(vec3(.039,.053,.064),vec3(.123,.127,.116),storey);
    worktop*=.762+.536*rear.y-.315*officeWall;
    worktop=mix(worktop,vec3(.377,.394,.37)*louvers,blind*.81);
    vec3 room=mix(raw*.72,worktop,.419*resolved)*shade*(.094+.906*sgDay);
    float warm=lot(vec2(floor(s*.212),sheet.y+66.78));
    vec3 lamp=mix(vec3(1.,.618,.319),vec3(.801,.919,1.),smoothstep(.22,.874,warm));
    float open=smoothstep(.574,.788,tenant*.771+storey*.234+.118*unit);
    float light=1.-smoothstep(.044,.089,abs(rear.y-.796));
    float bulb=light*(1.-smoothstep(.266,.426,abs(rear.x-.46)));
    float office=sgNight*(lobby?1.06:.83)*(.451+.549*resolved);
    if(lobby)open=.692+.27*tenant;
    room+=lamp*office*open*mix(.193,brightness+bulb*.683+.093*blind,resolved);
    float jointAO=.819+.181*ceilingAO;
    vec3 ray=reflect(-eye,normalWS);
    // Laminate ripples have low amplitude and fade before the window unit
    // becomes sub-pixel, avoiding noise when flying along a whole facade.
    vec2 ripple=vec2(unit-.5,(y-.5)*(.39+unit)+.13*sin(s*.329));
    ray.xz+=T*ripple.x*.012*resolved;ray.y+=ripple.y*.009*resolved;
    ray=normalize(ray);
    vec3 scene=reflectedGlazing(ray,p,distanceWS,.5+(unit-.5)*resolved);
    float b=mix(.278,.438,smoothstep(53.,58.,slot));
    if(slot==52.)b=.39;
    if(spandrel)b=.135;
    if(lobby)b=.356;
    float fresnel=b+(.806-b)*pow(1.-cosView,3.16);
    vec3 tint=clamp(vec3(.548)+sqrt(raw)*vec3(.849,1.013,1.077),vec3(.423),vec3(1.12));
    if(slot==57.||slot==58.){
       // Light from the blinds has passed twice through the solar
       // glass. At glancing angles the clear outer reflection takes
       // precedence. A few panels use the greener quayside coating.
       float facing=smoothstep(.072,.74,cosView);
       vec3 coat=slot==57.?vec3(.463,1.069,1.219):vec3(.481,.949,1.391);
       vec3 face=mix(vec3(.736,.966,1.128),coat,facing*sgDay);
       tint*=face*(.934+.107*storey);
       vec3 transmission=slot==57.?vec3(.417,.958,1.251):vec3(.452,.897,1.367);
       room*=mix(vec3(1.),transmission,sgDay*facing);
       room+=raw*sgDay*(.102+.319*facing)*(.756+.29*shade);
    }else if(slot==52.||slot==54.||slot==55.||slot==56.){
       // The silver, gold and bottle-green suites retain their own
       // panels. Do not tint the exposed steel or recessed spandrels.
       vec3 chroma=sqrt(max(vec3(.0001),raw));
       float lightness=max(.097,dot(chroma,vec3(.2126,.7152,.0722)));
       vec3 transmission=clamp(chroma/lightness,vec3(.497),vec3(1.38));
       float facing=smoothstep(.076,.84,cosView)*sgDay;
       tint*=mix(vec3(1.),transmission,.512*facing);
       room*=mix(vec3(1.),transmission,.75*facing);
    }
    scene*=tint*(.692+.308*shade);
    float spec=pow(max(0.,dot(ray,sgLightDir)),608.);
    scene+=sgSunTint*sgDirect*spec*(.803+unit*.214);
    vec3 glass=mix(room,scene,fresnel);
    glass*=.956+.114*resolved*(unit-.282)+.099*resolved*(tenant-.422);
    vec3 walls=glass*jointAO;
    return mix(walls,lit*.77+vec3(.018,.021,.022),edge*.77);
 }
`
const treatment=`
  float slot=floor(officeFloor.x+.5);
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 eyeWS=normalize(cameraPosition-worldBlock);
  vec3 raw=diffuseColor.rgb;
  float shelter=exposureAbove(worldBlock);
  vec3 lit=outgoingLight*shelter;
  if(slot>=51.&&slot<60.){
    lit=curtainLight(worldBlock,N,eyeWS,raw,lit,slot,officeFloor.y);
  }else{
    vec2 uv=mix(vec2(dot(worldBlock.xz,vec2(N.z,-N.x)),worldBlock.y),worldBlock.xz,abs(N.y));
    float grain=surfaceFleck(worldBlock,N)-1.;
    if(slot==35.){
      // Low-gloss white rain screen and projecting shelves of the
      // programme block. Their apertures still cast real shadows.
      vec2 local=worldBlock.xz+vec2(3072.85,2516.9083);
      vec2 uvLocal=abs(N.y)>.72?podFrame(local,vec2(.79849,.60201)):uv;
      float seam=max(financeJoint(uvLocal.x*.433,.004),financeJoint(uvLocal.y*.547,.006));
      float value=.96+.284*grain-.157*seam;
      float lifted=smoothstep(6.9,14.35,worldBlock.y);
      float light=mix(.051,.17,lifted)*sgDay;
      lit=(lit+raw*(light+sgNight*(.074+.042*sin(1.229*worldBlock.y))))*value;
      // The auditorium's white ceiling is lit indirectly. Keep the
      // lit perimeter legible against the white inner roof at night.
      float skylight=1.-smoothstep(13.5,15.35,length(worldBlock.xz+vec2(3036.493,2509.083)));
      lit*=1.-.347*skylight*sgNight*smoothstep(85.416,85.702,worldBlock.y);
    }else if(slot==37.){
      vec2 v=worldBlock.xz+vec2(3036.493,2509.083);
      vec2 rug=vec2(dot(v,vec2(.79849,.60201)),dot(v,vec2(-.60201,.79849)));
      float slub=texture2D(sgGrain,rug*vec2(.36,.12)).r;
      float yarn=texture2D(sgGrain,rug*vec2(.97,2.11)).b;
      vec2 selvedge=vec2(rug.x-rug.y*.307,rug.y+rug.x*.412);
      float band=financeJoint(selvedge.x*.986,.035)*.422+financeJoint(selvedge.y*.516,.022)*.431;
      float mottled=.902+.379*slub+.389*yarn+.469*band;
      float radius=length(rug*vec2(1.,1.194));
      float row=cos(radius*25.847);
      float binding=smoothstep(8.,8.158,radius)*(1.-smoothstep(9.585,9.638,radius));
      lit=mix(lit*mottled,lit*vec3(.472,.754,.858)*(1.21+.119*row),.811*binding);
      lit+=raw*(.081+.121*slub+.099*band)*vec3(.87,.95,1.17);
    }else if(slot==38.){
      lit*=1.+grain*.721;
      lit+=raw*.309;
    }else if(slot==40.){
      // The NCO Club was faced in reddish brick. Offset alternate
      // courses, keeping the original tall window frames as geometry.
      vec2 tile=uv/vec2(.226,.077);
      tile.x+=.5*mod(floor(tile.y),2.);
      float resolved=1.-smoothstep(.16,.89,fwidth(tile.y));
      float ash=lot(floor(tile))-.5;
      float mortar=max(financeJoint(tile.x,.017),financeJoint(tile.y,.053));
      lit*=.977+.49*grain+.237*ash*resolved;
      lit+=mortar*.101*vec3(1.,.955,.886)*sgDay;
      lit+=sgNight*raw*.21*vec3(1.,.755,.476);
    }else if(slot==41.){
      vec2 tile=uv/vec2(.21,.363);
      float resolved=1.-smoothstep(.18,.9,fwidth(tile.x));
      float ripple=.231*cos(6.283*tile.x);
      float row=financeJoint(tile.y,.038);
      lit*=.98+.54*grain+resolved*(ripple+.163*(lot(floor(tile))-.5))-.162*row;
    }else if(slot==42.){
      vec2 unit=uv/vec2(.24);
      float zinc=max(financeJoint(unit.x,.017),financeJoint(unit.y,.017));
      lit+=.141*sgDay*reflectedGlazing(reflect(-eyeWS,N),worldBlock,distance(cameraPosition,worldBlock),.5);
      lit+=zinc*.161*sgDay;
    }else if(slot==71.){
      float bay=dot(worldBlock.xz,vec2(.8633,.5047));
      float transom=financeJoint(bay*.648,.023);
      vec3 daylight=mix(sgAir,sgZenith,.153)*vec3(.894,.979,1.);
      vec3 ambient=mix(vec3(.126,.108,.074),daylight,.065+sgDay*.935);
      lit=mix(lit,ambient,.689)*(1.-.614*transom);
    }else if(slot==44.){
      // The hotel wrap is a mesh on stand-offs, backed by glazing.
      // Resolve real openings at close range and integrate them at
      // distance to avoid moire along the edge of the sky courts.
      vec2 skin=uv*vec2(9.,13.);
      vec2 open=abs(fract(vec2(skin.x+skin.y*.5,skin.y))-vec2(.5));
      float footprint=max(fwidth(skin.x),fwidth(skin.y));
      float area=1.-smoothstep(.24,.61,footprint);
      if(area>.48&&max(open.x,open.y)<.336*area)discard;
      vec3 oxide=texture2D(sgGrain,uv*.042).rgb;
      float anodized=.64+.651*oxide.b;
      lit*=anodized*(.72+.28*area);
      float mesh=.76+.24*financeJoint(uv.x*1.451,.058);
      float graze=.251+.271*pow(.5+.5*cos(.164*worldBlock.y),2.);
      lit+=raw*(.034+sgNight*(graze+.084))*(.742+oxide.r*.311);
      lit*=mesh;
    }else if(slot==45.){
      vec2 face=vec2(dot(worldBlock.xz,vec2(.827,.541)),worldBlock.y);
      vec3 leaves=texture2D(sgGrain,face*.066).rgb;
      vec2 detail=texture2D(sgGrain,face*vec2(.326,.419)).rg;
      float light=leaves.x+.63*leaves.y+.471*detail.r;
      float scale=1.-smoothstep(.14,.91,length(fwidth(face)));
      vec2 tuft=face*vec2(4.93,6.61)+detail.yx;
      float blade=lot(floor(tuft));
      float weight=light+.33*blade+.124*detail.y;
      if(weight<1.09*scale)discard;
      float vein=smoothstep(.16,.44,length(fract(tuft)-.5));
      vec3 tint=mix(vec3(.099,.136,.044),vec3(.274,.384,.091),blade);
      lit*=mix(.31,1.16,smoothstep(.612,1.516,light))*(.541+detail.g*.652);
      lit+=mix(raw,tint,.406*scale)*(.061+sgNight*.093)*(.43+.521*vein);
    }else if(slot==46.){
      // Gravity is visible in the falling sheet. Project along its width
      // in Marina One's own coordinate system to avoid a swimming seam.
      vec2 straits=worldBlock.xz+vec2(3259.7611,270.6962);
      float x=dot(straits,vec2(.850952,.525244));
      float y=worldBlock.y-2.649;
      float velocity=sqrt(max(.024,12.77-y))*.453;
      vec2 stream=vec2(x,velocity-sgTime);
      vec3 vein=texture2D(sgGrain,stream*vec2(.286,.082)).rgb;
      float fine=texture2D(sgGrain,stream*vec2(1.188,.329)).r;
      float spray=1.-smoothstep(.051,1.227,y-.682*vein.b);
      float breakup=1.-smoothstep(.014,.091,fwidth(x));
      float silvers=texture2D(sgGrain,stream*vec2(.639,.081)+vein.gb*.019).g;
      float glint=texture2D(sgGrain,stream*vec2(1.374,.136)+vec2(2.16,.11)).b;
      float filament=.37*silvers+.21*glint+.269*fine+.15*vein.b;
      float film=smoothstep(.298,.688,filament);
      if(filament<.24*breakup)discard;
      vec3 colour=mix(vec3(.037,.087,.083),vec3(.402,.608,.579),film*(.51+.61*vein.b));
      colour+=smoothstep(.514,.87,fine)*vec3(.136,.193,.214);
      colour=mix(colour,vec3(.725,.83,.796),spray*(.529+.41*vein.r));
      lit=colour*(.21+.615*sgDay+.16*sgNight);
      lit+=spray*vec3(.152,.201,.219)+sgNight*vec3(.089,.133,.147)*film;
    }else if(slot==47.){
      float stanchion=financeJoint(uv.x*.821,.033);
      vec3 pale=vec3(.769,.823,.842);
      float glow=.492+.289*(.5+.5*cos(uv.x*1.183));
      lit=mix(lit,pale*(glow+.097*grain),sgNight*.917)*(1.-.561*stanchion);
    }else if(slot==49.){
      float row=worldBlock.y;
      float pulse=.5+.5*sin(row*.098+sgTime*.37+.032*worldBlock.x);
      float crest=.5+.5*cos(row*.143-sgTime*.217-.071*worldBlock.z);
      vec3 rgb=mix(vec3(.178,.629,.816),vec3(.737,.723,.896),crest);
      lit+=sgNight*rgb*(.149+.369*pulse)*(.644+.204*crest);
    }else if(slot==50.||slot==48.){
      vec2 sheetUV=vec2(dot(worldBlock.xz,vec2(.813,-.576)),worldBlock.y);
      float joint=financeJoint(sheetUV.y*1.451,.016);
      float stagger=mod(floor(sheetUV.y*1.451),2.)*.5;
      float seam=financeJoint(sheetUV.x*.752+stagger,.011);
      float spot=max(.0,dot(N,normalize(vec3(.34,-.72,-.56))));
      float rim=pow(1.-abs(dot(N,eyeWS)),1.568);
      float shaft=.158+.491*spot+.149*cos(worldBlock.y*.362+N.x*1.59);
      lit+=raw*(.037+sgNight*shaft);
      lit*=.986+.181*grain-.199*joint-.071*seam;
      lit+=raw*.164*rim;
    }else if(slot==61.||slot==62.||slot==63.){
      bool stone=slot==61.;
      vec2 unit=stone?vec2(1.79,.893):slot==62.?vec2(2.647,1.938):vec2(.764);
      vec2 st=uv/unit;
      float pit=lot(floor(st))-.5;
      float breakup=1.-smoothstep(.023,.93,max(fwidth(st.x),fwidth(st.y)));
      float gap=max(financeJoint(st.x,.0039),financeJoint(st.y,.0043));
      lit*=.983+grain*(stone?.686:.227)+pit*breakup*(stone?.147:.069)-.341*gap;
      float lower=smoothstep(.45,4.8,worldBlock.y-1.963);
      lit*=.762+.238*lower;
      if(slot==62.){
        float f=pow(1.-abs(dot(N,eyeWS)),2.541);
        vec3 highlight=mix(sgAir,sgZenith,smoothstep(-.5,.72,reflect(-eyeWS,N).y));
        lit+=raw*highlight*(.069+.268*f)*shelter;
      }
      if(slot!=63.&&sgNight>.002){
         float rim=pow(max(0.,1.-abs(N.y)),4.);
         float wash=.018+.057*rim*(.559+.441*cos(worldBlock.y*.174));
         wash+=.156*smoothstep(247.,277.,worldBlock.y);
         lit+=raw*vec3(1.,.795,.599)*wash*sgNight;
      }
    }else if(slot==64.){
      lit+=raw*(.471+sgNight*3.216);
    }else if(slot==65.){
      lit+=raw*(.292+sgNight*1.482);
    }else if(slot==66.){
      lit+=raw*(.212+sgNight*.963);
    }else if(slot==68.||slot==69.){
      float oasis=smoothstep(94.,105.,worldBlock.y)*(1.-smoothstep(129.,142.,worldBlock.y));
      lit+=sgNight*raw*(.069+oasis*.216)*vec3(.529,1.,.483);
      if(slot==69.)lit*=.926+.063*grain;
    }else if(slot==70.){
      vec2 st=worldBlock.xz;
      vec2 ripple=texture2D(sgGrain,.119*st+sgTime*vec2(.018,-.061)).rg-.5;
      vec3 poolN=normalize(N+vec3(.336*ripple.x,0.,.379*ripple.y));
      vec3 ray=reflect(-eyeWS,poolN);
      vec3 above=reflectedGlazing(ray,worldBlock,distance(worldBlock,cameraPosition),.61);
      lit=mix(raw*(.341+.499*sgDay),above,.291+.58*pow(1.-abs(dot(eyeWS,N)),2.));
    }else{
      lit*=1.+grain*(slot==67.?.723:.28);
    }
  }
  // Spill from the four lanterns on the portico of the former John
  // Little. Restrict the calculation to the MRT forecourt.
  vec2 relative=worldBlock.xz+vec2(3399.546,990.178);
  if(sgNight>.001&&worldBlock.y<13.&&dot(relative,relative)<214.){
    vec2 arch=vec2(dot(relative,vec2(-.06625,.997804)),dot(relative,vec2(-.997804,-.06625)));
    vec3 fall=vec3(abs(arch)-vec2(8.827,7.07),worldBlock.y-5.945);
    float light=.451/(1.+.263*dot(fall,fall));
    float cornice=.127*smoothstep(5.,9.,worldBlock.y);
    lit+=sgNight*raw*vec3(1.,.788,.562)*(light+cornice);
  }
  // Architectural uplights on the restored Beach Road facades. Light
  // is concentrated at each setback and falls off across its own bay.
  vec2 beach=worldBlock.xz+vec2(2918.015,2239.101);
  if(worldBlock.y<16.9&&sgNight>.001&&dot(beach,beach)<11436.){
     float axis=dot(beach,vec2(-.50467,.863312));
     float wall=dot(beach,vec2(.863312,.50467));
     float height=worldBlock.y-2.;
     if(wall> -2.789&&wall<2.337&&abs(axis)<17.481){
        float x=abs(axis),colour=1.-smoothstep(.91,2.17,abs(wall));
        float distanceToLamp=min(abs(x-1.291),abs(x-5.964));
        distanceToLamp=min(distanceToLamp,abs(x-9.784));
        float y=x<3.31?height:mod(max(0.,height-.053),3.597);
        float aperture=.514+y*.305;
        float spill=1.18/(1.+pow(distanceToLamp/aperture,2.)+.179*y*y);
        float ledge=x<3.39?.14:.67*exp(-.78*y);
        float up=colour*(.074+.794*spill+.628*ledge)*smoothstep(.014,.467,height);
        if(slot==61.)lit+=sgNight*raw*up*vec3(1.,.832,.687);
        if(slot==71.&&x<1.143)lit+=sgNight*vec3(.174,.715,.792)*colour;
     }else if((abs(axis-69.421)<33.113||abs(axis+67.499)<27.371)&&abs(wall)<3.4){
        if(slot==61.||slot==60.){
           float narrow=.81+.19*cos(axis*2.016+.867);
           float warm=.461/(1.+.289*height)+.392*exp(-.72*abs(height-3.759));
           lit+=raw*sgNight*vec3(1.,.719,.471)*narrow*warm;
        }
     }
  }
  vec2 square=worldBlock.xz+vec2(3446.906,396.391);
  if(worldBlock.y<16.29&&dot(square,square)<3520.){
    // Diffuse light and a broad raised reflection from the pitched glass
    // ceiling. Stop at the two lobby planes. Keep the night egress legible.
    vec2 axis=vec2(.841354,.540485);
    vec2 uv=vec2(dot(square,axis),dot(square,vec2(-axis.y,axis.x)));
    float inCube=1.-smoothstep(21.,22.48,abs(uv.y));
    float litRoof=1.-smoothstep(14.2,16.65,abs(uv.y));
    float lights=.57+.43*cos(.8613*uv.x+3.14159);
    if(slot==47.)lit+=vec3(.539,.621,.659)*(.648+.092*surfaceFleck(worldBlock,N))*sgDay;
    float energy=litRoof*(.103+.117*sgDay)+.091*lights;
    lit+=inCube*raw*mix(vec3(1.23,.933,.665),vec3(.92,.957,1.),sgDay)*energy;
    if(slot==63.&&worldBlock.y<2.27){
      vec2 dir=vec2(dot(eyeWS.xz,axis),dot(eyeWS.xz,vec2(-axis.y,axis.x)));
      vec2 ref=uv-dir*13.871/max(.182,abs(eyeWS.y));
      float light=(1.-smoothstep(43.,51.,abs(ref.x)))*(1.-smoothstep(13.,18.,abs(ref.y)));
      float roof=.41+.175*cos(ref.x*.862)+.14*cos(ref.y*2.31);
      lit+=vec3(.143,.165,.188)*roof*light*inCube;
    }
  }
  // The Carlton rotunda is a compact double-height lobby. Keep the
  // ceiling coves, light over the desk and polished reflections local.
  vec2 rotunda=worldBlock.xz+vec2(3221.2434,2269.5072);
  if(worldBlock.y<10.738&&dot(rotunda,rotunda)<58.4){
    vec2 uv=vec2(dot(rotunda,vec2(-.981929,.18925)),dot(rotunda,vec2(-.18925,-.981929)));
    float h=worldBlock.y-2.;
    float d=length(uv+vec2(0.,1.412));
    float shade=1.-smoothstep(6.88,7.638,length(uv));
    float beam=1./(1.+.244*pow(abs(uv.y-2.012),2.));
    float accent=.61+.39*cos(uv.x*4.155);
    float lobby=.29+.48/(1.+.146*d*d)+.177*accent*beam;
    lobby+=.14*(1.-smoothstep(.662,2.293,abs(h-7.883)));
    lobby+=.23*beam*step(h,3.763);
    if(slot!=65.)lit+=raw*vec3(1.,.797,.582)*shade*lobby*(.63+.43*sgNight);
    else lit=mix(lit,raw*(.941+.126*sgDay),shade*.81);
    if(h<.193&&slot==34.){
      vec3 v=reflect(-eyeWS,N);
      vec2 r=vec2(dot(v.xz,vec2(-.981929,.18925)),dot(v.xz,vec2(-.18925,-.981929)))/max(v.y,.042);
      vec2 st=uv/vec2(.927,.631);
      float seam=max(financeJoint(st.x,.0029),financeJoint(st.y,.0039));
      vec2 vein=texture2D(sgGrain,st*vec2(.112,.481)).gg-.5;
      lit*=.991-.276*seam+.089*vein.x+.041*(lot(floor(st))-.5);
      vec3 reflection=vec3(.069,.056,.041);
      float rings=length(uv+r*7.84+vec2(0.,1.412));
      reflection+=vec3(.145,.121,.079)*(.814+.186*cos(rings*10.924))*(1.-smoothstep(3.7,4.786,rings));
      float tail=length(uv+r*4.735+vec2(-.073,1.564));
      reflection+=vec3(.345,.096,.067)*(1.-smoothstep(.27,1.443,tail));
      float rear=smoothstep(-6.04,-3.417,uv.y+3.2*r.y);
      reflection+=vec3(.064,.04,.032)*rear*(.53+.253*cos((uv.x+r.x*3.191)*4.15));
      reflection+=vec3(.234,.266,.301)*(1.-rear)*sgDay;
      lit+=shade*reflection*(.36+.092*vein.y+.517*pow(max(0.,1.-v.y),2.));
      vec2 seat=vec2(abs(uv.x)-3.722,uv.y+1.314);
      float shadow=1.-.254*(1.-smoothstep(.551,2.134,length(seat)));
      shadow*=1.-.517*smoothstep(1.072,1.892,uv.y)*(1.-smoothstep(3.681,4.006,abs(uv.x)));
      lit*=shadow*(.477+.523*smoothstep(.317,1.384,d));
    }
  }
  // Daylight enters the Bras Basah arcades through twin open courts.
  // Lit shop fronts bleed onto the tiled floor. The reading lamps are
  // restricted to the ground-level unit, below the separating slab.
  vec2 bain=worldBlock.xz+vec2(3192.125,2416.6625);
  if(worldBlock.y<22.03&&dot(bain,bain)<10714.){
     vec2 a=vec2(dot(bain,vec2(.785681,.618632)),dot(bain,vec2(-.618632,.785681)));
     if(a.x>-28.85&&a.x<86.1&&a.y>-56.68&&a.y<19.241){
        float y=worldBlock.y-2.142;
        vec2 q=a-vec2(39.211,-32.226);
        float canopy=min(abs(a.y+27.17)*.211,abs(a.x-34.38)*.136);
        float sky=1.-smoothstep(.117,1.18,canopy);
        float bounce=(.068+.17*sky)*sgDay+.169*sgNight;
        float spill=.766+.234*cos(a.x*1.14);
        float side=min(abs(q.y),abs(a.y+21.71));
        float key=.282/(1.+.384*side*side);
        if(slot!=65.&&slot!=66.)lit+=raw*vec3(1.,.817,.634)*(bounce+key*spill);
        if(slot==33.){
           vec2 st=a/.586;
           vec2 grain=texture2D(sgGrain,a*vec2(.281,.331)).rg-.5;
           float joint=max(financeJoint(st.x,.011),financeJoint(st.y,.011));
           float band=1.-smoothstep(.24,.283,abs(abs(a.y+26.7)-3.877));
           float metal=1.-smoothstep(.019,.044,abs(abs(a.y+26.7)-3.445));
           float intensity=.891+.116*grain.x+.074*lot(floor(st))-.478*joint;
           lit*=intensity*mix(vec3(1.),vec3(.352,.472,.437),band);
           lit+=vec3(.136,.109,.084)*metal;
           float reflected=.42+.14*cos(a.x*.847)+.129*cos(a.y*.619);
           lit+=vec3(.161,.127,.092)*reflected*(.533+.467*sgNight);
           lit*=1.-.352*(1.-smoothstep(.0,.91,side));
           float stage=length(a-vec2(31.622,-4.124));
           if(y<1.1)lit*=.49+.51*smoothstep(2.767,3.654,stage);
        }
        if(slot==32.||slot==38.){
           vec2 ink=texture2D(sgGrain,vec2(a.x+a.y,.27*y)*vec2(.749,.511)).rg-.5;
           lit*=.984+.138*ink.r;
        }
        if(slot==61.&&sgNight>.015&&y>2.3&&y<7.891&&side<1.661&&raw.r>raw.g*4.){
           lit+=raw*vec3(.893,.372,.197)*sgNight;
        }
        if(y<3.68&&abs(q.x)<5.165&&q.y<1.766&&q.y>-8.177){
           vec2 unit=vec2(abs(q.x)-2.164,abs(q.y+4.425)-2.63);
           vec2 cone=vec2(min(abs(q.x),abs(unit.x)),min(abs(q.y+4.425),abs(unit.y)));
           float spread=1./(1.+dot(cone,cone)*.614);
           float desk=1.-smoothstep(.342,1.266,abs(q.y+6.713));
           float spot=.543*spread+.433*desk+.284;
           if(slot!=65.&&slot!=66.)lit+=raw*spot*vec3(1.,.82,.648);
           if(slot==33.){
              vec2 near=max(abs(vec2(abs(q.x)-2.263,q.y+3.551))-vec2(.451,1.167),0.);
              float shelf=smoothstep(.056,.619,length(near));
              float corner=smoothstep(.0,.865,min(4.484-abs(q.x),7.614+q.y));
              float base=1.-smoothstep(.919,1.418,q.y);
              lit*=1.-base*.495*(1.-min(shelf,corner));
              lit*=1.-.411*desk*(1.-smoothstep(1.918,2.449,abs(q.x)));
           }
        }
     }
  }
  vec2 library=worldBlock.xz+vec2(3036.493,2509.083);
  if(dot(library,library)<13448.){
    vec2 a=vec2(dot(library,vec2(.79849,.60201)),dot(library,vec2(-.60201,.79849)));
    if(worldBlock.y>81.76&&worldBlock.y<87.261&&abs(a.x)<13.44&&abs(a.y)<11.73){
       float radius=length(a*vec2(1.,1.194));
       float theta=atan(a.y*1.194,a.x)*40.;
       float y=worldBlock.y-81.92;
       float pool=.95+cos(theta)*.11;
       float cone=pool/(1.+.317*pow(abs(radius-9.723),2.));
       float soft=(1.-smoothstep(2.45,8.733,radius))*.366;
       float wash=(.297+.487*cone+soft)*(.74+.26*abs(N.y));
       float ceiling=smoothstep(3.397,3.739,y);
       if(slot!=65.)lit+=raw*vec3(1.,.881,.712)*(wash*(.334+.666*sgNight)+.067+.169*ceiling);
       if(slot==37.){
          lit+=raw*vec3(.369,.281,.218)*cone*(.5+.5*sgNight);
          float batik=texture2D(sgGrain,a*vec2(.167,.684)).g;
          float border=smoothstep(7.95,8.28,radius)*(1.-smoothstep(9.15,9.39,radius));
          lit*=.777+.216*batik+border*.109;
          lit*=mix(vec3(1.),vec3(.64,.806,.938),border*.756);
          lit*=podContact(a);
       }
    }else if(worldBlock.y<8.981&&abs(a.x+6.)<6.65&&a.y<14.186){
       float row=.762+.238*cos((a.x+6.126)*2.38);
       float fall=1.-smoothstep(4.962,6.65,abs(a.x+6.));
       float b=1.-smoothstep(9.56,12.04,abs(a.y-3.52));
       lit+=raw*vec3(1.,.892,.733)*fall*b*row*(.188+.163*sgNight);
    }
    if(worldBlock.y<9.512&&abs(a.x+34.)<87.81&&a.y>12.417&&a.y<46.257){
       float edge=smoothstep(12.417,24.0,a.y)*(1.-smoothstep(41.36,46.257,a.y));
       float arc=(.58+.42*cos(a.x*.613))*(.5+.5*cos(a.y*.416));
       float floorFade=1.-smoothstep(8.93,9.512,worldBlock.y);
       float side=1.-smoothstep(83.54,87.81,abs(a.x+34.));
       lit+=raw*mix(vec3(.164,.152,.122),vec3(.28,.241,.202),sgNight)*edge*(.512+.475*arc)*floorFade*side;
    }
  }
  vec2 sb=worldBlock.xz+vec2(2889.283,2194.922);
  if(dot(sb,sb)<30100.){
    vec2 uv=vec2(dot(sb,vec2(.8633,.5047)),dot(sb,vec2(-.5047,.8633)));
    if(worldBlock.y<23.3&&abs(uv.x)<55.0){
      // Warm light spilt by the sawtooth clerestories, attenuated along
      // the route. Projection and joints rotate with the building axis.
      float luminous=.5+.5*cos(uv.y*1.03514+1.791);
      float overhead=smoothstep(6.1,13.3,worldBlock.y);
      float below=(1.-smoothstep(2.,7.42,worldBlock.y))*(.56+.44*abs(N.y));
      float spill=sgNight*(.086+.105*luminous+.126*overhead)+sgDay*(.096+.107*luminous);
      lit+=raw*spill*vec3(1.,.845,.644);
      if(slot==63.)lit+=below*(.011+.046*luminous)*vec3(1.,.936,.831)*(.41+.59*sgDay);
    }else if(slot==57.||slot==58.){
      // Coincident viewing angles see alternating silvered end
      // panes on the two hotel blocks and office wings.
      float end=abs(dot(N.xz,vec2(-.5047,.8633)));
      float cell=lot(floor(vec2(uv.x*.43,officeFloor.y)));
      float flutter=1.-smoothstep(.74,1.2,fwidth(officeFloor.y));
      lit*=mix(vec3(1.),vec3(.788,.924,1.111)*(.867+.447*cell),end*flutter*sgDay);
    }
  }
  vec2 heart=worldBlock.xz+vec2(3225.57,249.59);
  if(worldBlock.y<23.2&&dot(heart,heart)<5392.){
    vec2 uv=vec2(dot(heart,vec2(.85095,.52525)),dot(heart,vec2(-.52525,.85095)));
    float garden=1.-smoothstep(1.,1.52,length(uv/vec2(42.,33.)));
    float foot=1.-smoothstep(2.6,12.,worldBlock.y);
    float edge=1.-smoothstep(.1,3.1,abs(abs(uv.y)-2.37));
    float gate=1.-smoothstep(1.4,6.,abs(abs(uv.x)-35.546));
    float spots=.37+.63*smoothstep(-.97,.91,cos(.739*uv.x));
    vec3 ambient=vec3(.937,.58,.315)*(.041+.171*edge*spots+.221*gate);
    float falls=1.-smoothstep(.02,1.24,length((uv+vec2(0.,11.3))/vec2(12.2,7.4)));
    vec3 spill=vec3(.082,.149,.153)*falls;
    lit+=(ambient+spill)*sqrt(raw)*foot*garden*(sgNight+.117);
    if(slot==67.||slot==45.)lit+=raw*.26*garden;
  }
  outgoingLight=lit;
`
const cache=new WeakMap()
export function towerFinish(sg){
 if(cache.has(sg))return cache.get(sg)
 const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:59,specular:0x111111})
 m.customProgramCacheKey=()=> 'Singapore.RafflesPlace.v1'
 m.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.vertexShader=blockVertex+'attribute float surface; attribute float riser; varying vec2 officeFloor;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     ${blockWorld}
     officeFloor=vec2(surface,riser);
   `)
   s.fragmentShader=blockFragment+declarations+s.fragmentShader.replace('#include <opaque_fragment>',treatment+'\n#include <opaque_fragment>')
 }
 cache.set(sg,m)
 return m
}

