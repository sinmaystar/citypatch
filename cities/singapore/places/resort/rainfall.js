// Water is parameterised by azimuth and release time at the oculus.
// Large correlated packets break up in the same local coordinates as
// the freely accelerating droplets. No optical flow is tied to the view.
import * as T from 'three'
let emission
export function jetTexture(){
 if(emission)return emission
 const N=512,mask=N-1,pixels=new Uint8Array(4*N*N)
 let state=234617
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)-.5
 const tmp=new Float32Array(N*N),layer=new Float32Array(N*N)
 // A wrapped, separable triangular kernel allows exact filtering in
 // time without the central difference that causes a strobing waterfall.
 function blur(a,b,cols,horizontal){
   const step=horizontal?1:N
   for(let i=0;i<N;i++){
      const row=horizontal?i*N:i
      let sum=0
      for(let k=-cols;k<=cols;k++)sum+=a[row+(k&mask)*step]
      for(let j=0;j<N;j++){
          b[row+j*step]=sum
          sum+=a[row+((j+cols+1)&mask)*step]-a[row+((j-cols)&mask)*step]
      }
   }
 }
 const settings=[[5,12],[1,2],[0,1],[0,6]]
 for(let c=0;c<4;c++){
   const [dx,dy]=settings[c]
   for(let i=0;i<N*N;i++)layer[i]=random()
   blur(layer,tmp,dx,true)
   blur(tmp,layer,dx,true)
   blur(layer,tmp,dy,false)
   blur(tmp,layer,dy,false)
   const variance=d=>((2*d+1)**2+2*(2*d)*(2*d+1)*(4*d+1)/6)
   const scale=156/Math.sqrt(variance(dx)*variance(dy))
   for(let i=0;i<N*N;i++)pixels[4*i+c]=Math.max(0,Math.min(255,Math.round(128+scale*layer[i])))
 }
 const texture=new T.DataTexture(pixels,N,N,T.RGBAFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.anisotropy=4;texture.needsUpdate=true
 emission=texture
 return texture
}

// Neutral permanent lighting in the absence of a venue projection.
const spectrum=`
 vec3 ambientWaterLight(vec3 p){
    float y=clamp((p.y+5.6)/39.36,0.,1.);
    return mix(vec3(.19,.234,.258),vec3(.278,.291,.306),y);
 }
`
export function waterLight(treatment){
  return spectrum+(treatment?.declarations??'')+
    'vec3 vapourLight(vec3 p){return '+(treatment?.tint??'ambientWaterLight(p)')+';}'
}
export const cascade=`
  float timeOfFlight=(sqrt(.568516+19.62*max(0.,33.78-p.y))-.754)*.101936799;
  float delay=rainTime-timeOfFlight;
  float a=atan(p.z,p.x);
  float age=clamp(timeOfFlight*.369,0.,1.);
  float film=1.-smoothstep(.31,.98,timeOfFlight);
  float foam=smoothstep(.42,2.25,timeOfFlight);
  vec2 radial=normalize(p.xz);
  // A drop accelerates vertically without picking up tangential speed.
  // Mild lip variations form thin rivulets that widen, accelerate and
  // separate into beads. The angular address wraps over exactly one turn.
  float roll=.649*sin(8.*a-.712*delay)+.531*sin(15.*a+1.906*delay);
  float ripple=sin(43.*a-2.61*delay+.671*sin(9.*a+2.173*delay));
  float phase=a*.159154943+.0027*age*roll+.00123*foam*ripple;
  vec2 uv=vec2(phase,delay*.3125);
  // Derivatives on the wrapped angular coordinate are taken in
  // Cartesian space, including across the negative X seam.
  vec2 slope=vec2(-p.z,p.x)*(.159154943/max(.001,dot(p.xz,p.xz)));
  vec2 dx=vec2(dot(slope,dFdx(p.xz)),dFdx(uv.y));
  vec2 dy=vec2(dot(slope,dFdy(p.xz)),dFdy(uv.y));
  // Integrate a short fraction of a frame in release-time space.
  // Filtering in seconds keeps the vertical glint length proportional
  // to free-fall velocity instead of blurring the roof or the people.
  float shutter=.00231+.0045*age;
  dy.y=(dy.y<0.?-1.:1.)*sqrt(dy.y*dy.y+shutter*shutter);
  vec4 packets=textureGrad(jetCells,uv,dx,dy);
  // Large cords live long enough to separate as they descend. Smaller
  // streaks share the same release clock, but not a single drop speed.
  vec2 swath=vec2(uv.x,delay*.124);
  vec4 folds=textureGrad(jetCells,swath+.43,dx*vec2(1.,.3968),dy*vec2(1.,.3968));
  vec2 sweep=vec2(.0031*(packets.x-.5)+.00283*foam*(packets.y-.5),.0032*roll);
  vec2 rate=vec2(2.,1.173);
  vec4 rivulets=textureGrad(jetCells,uv*rate+sweep+.213,dx*rate,dy*rate);
  vec2 speed=vec2(3.,1.431);
  vec2 uv2=(uv+sweep*.446)*speed;
  vec4 bead=textureGrad(jetCells,uv2+.503,dx*speed,dy*speed);
  // Spatial variation of the lip, with a few smooth dark fall lines
  // only in the clear sheet immediately under the oculus.
  float angularFootprint=length(vec2(dx.x,dy.x))*6.2831853;
  float rib=78.*a+.953*roll;
  float fineRib=179.*a+ripple;
  float coarseSpan=78.*angularFootprint;
  float fineSpan=179.*angularFootprint;
  float cord=.52+.27*cos(rib)/(1.+coarseSpan*coarseSpan)
                +.21*sin(fineRib)/(1.+fineSpan*fineSpan);
  float rolloff=smoothstep(.02,.23,timeOfFlight);
  float cluster=packets.r*.434+.186*rivulets.r+.071*rivulets.a+.309*folds.r;
  float streakField=folds.a*.361+folds.r*.434+.205*packets.b;
  float gaps=smoothstep(.213,.619,streakField+.173*(packets.r-.511));
  float broken=packets.g*.354+rivulets.a*.337+rivulets.g*.179+bead.a*.13;
  float wisp=smoothstep(.176,.743,cluster+.713*(broken-.5));
  float coverage=smoothstep(.187,.673,mix(.57+cord*.103,
     cluster+.617*(broken-.5),rolloff));
  float bearing=dot(radial,vec2(.421,-.907));
  float rim=(1.-incidence)*(1.-incidence);
  float ripples=packets.a*.624+rivulets.g*.592+bead.g*.463+bead.b*.32-.984;
  float glint=smoothstep(.163,.618,ripples+.592*(rivulets.a-.468));
  float bubbles=smoothstep(.284,.684,.421+.127*foam+.128*rim+.51*ripples+.279*(cluster-.5));
  // The thin film catches the sky at grazing angles. Lower down,
  // entrained air scatters through the bulk of the falling sheet.
  float body=smoothstep(.15,.77,cluster*.55+streakField*.25+broken*.20);
  float sun=sgDirect*(.42+.58*pow(max(0.,dot(-eye,sgSolar)),3.));
  vec3 ambient=mix(vec3(.244,.305,.328),vec3(.335,.378,.385),sgOvercast);
  vec3 skylit=vec3(.765,.821,.828)+.283*sun*sgSunTint;
  vec3 pearl=ambient+(.246+.29*body+.26*bubbles)*skylit;
  pearl*=.81+.12*bearing+.49*glint;
  vec3 lip=mix(ambient*.77,skylit*(1.+.42*sun),.36+.37*cord+.22*rim);
  lip+=.21*glint*skylit;
  // The light through the oculus grazes the sheet from above. At the
  // shoulder it backlights short clear grooves, before the jet aerates.
  float curtain=smoothstep(.063,.806,timeOfFlight);
  float cordLight=(cord-.52)*(.79+.16*glint);
  float streak=(body-.57)*.89+(wisp-.46)*.26+(gaps-.71)*.19;
  float through=mix(cordLight,streak,curtain);
  float mist=smoothstep(.26,1.,age);
  vec3 daylight=mix(pearl,lip,film);
  vec3 daylightTint=mix(vec3(1.24,1.029,.746),vec3(1.185,1.054,.812),mist);
  float upperLight=smoothstep(3.9,27.,p.y);
  vec3 bounce=mix(vec3(.611,.542,.413),vec3(1.011,.801,.529),upperLight);
  float scatter=.22+.21*mist+.074*bubbles;
  daylight=daylight*daylightTint*(.648+.332*upperLight+.461*through);
  daylight=mix(daylight,bounce,scatter)
           +vec3(.19,.149,.105)*(.38+.62*bubbles)*sun*upperLight;

  // Microjets have slightly different flight times. Integrate a short
  // shutter along their paths so distant grains keep stable contrast.
  vec2 beads=vec2(2.,4.6);
  vec2 eject=uv*beads+vec2((rivulets.g-.5)*.012,(packets.b-.5)*.016);
  vec4 specks=textureGrad(jetCells,eject,dx*beads,dy*vec2(2.,2.));
  float grit=(specks.b-.52)*.67+(specks.g-.5)*.467+(bead.b-.5)*.428;
  float tears=folds.g*.397+.33*packets.a+.273*rivulets.r;
  float filaments=tears+.52*(cluster-.5)+.38*(broken-.5)+.291*grit;
  float gap=smoothstep(.31,.72,filaments);
  float beadsLit=smoothstep(-.241,.22,grit+.147*(glint-.42));
  float crown=smoothstep(29.73,33.82,p.y);
  vec2 brokenUV=vec2(3.,5.412);
  vec4 clumps=textureGrad(jetCells,brokenUV*uv+.28+grit*.019,dx*brokenUV,dy*vec2(3.,2.4));
  float pinch=(clumps.b-.5)+.317*(specks.a-.5);
  float frothing=smoothstep(.53,1.1,timeOfFlight)*(1.-smoothstep(2.1,2.69,timeOfFlight));
  vec2 eyeLocal=vec2(dot(eye.xz,vec2(.91964,.39275)),dot(eye.xz,vec2(-.39275,.91964)));
  float chord=dot(p.xz,eyeLocal)/max(.005,length(eyeLocal));
  float farEdge=sqrt(max(0.,dot(p.xz,p.xz)-chord*chord));
  float nominal=5.448-1.714*timeOfFlight+.083*timeOfFlight*timeOfFlight;
  float edgeFroth=smoothstep(-.098-.69*foam,.094+.16*foam,farEdge-nominal+.132*(wisp-.5))*curtain;
  // The continuous jet splinters into shorter, nearly round sprays.
  // A second, slower family trails the first. Use integral turn counts
  // at the seam and widen the footprint in time along both paths.
  vec2 fanRate=vec2(4.,10.32);
  vec2 fanUV=uv*fanRate+vec2((folds.r-.5)*.031,(packets.g-.5)*.048);
  vec4 spume=textureGrad(jetCells,fanUV,dx*fanRate,dy*vec2(4.,2.56));
  vec2 cloudRate=vec2(6.,13.61);
  vec4 spray=textureGrad(jetCells,uv*cloudRate+.337+spume.rg*.021,
                         dx*cloudRate,dy*vec2(6.,3.87));
  float sprayField=1.93*(spume.b-.5)+1.36*(spray.b-.5)+.65*(spray.g-.5);
  float sheared=smoothstep(.38,1.426,timeOfFlight);
  float hazeWidth=smoothstep(1.383,2.681,timeOfFlight);
  float whitewater=clamp(sprayField+.31*(broken-.5),-.828,1.037);
  vec3 sparkle=skylit*(.33+.19*bubbles);
  daylight+=sparkle*(.723*(beadsLit-.49)+.391*grit+.315*(gap-.54)+1.42*pinch*frothing)*curtain;
  daylight+=vec3(.167,.132,.085)*crown*(.233+.67*cord);
  daylight*=mix(vec3(1.087,1.114,1.063),vec3(1.108,1.046,.931),upperLight);
  daylight*=1.-.478*crown*max(0.,.83-cord)+.328*frothing*pinch;
  daylight*=1.-.191*crown;
  vec3 scatterColor=mix(vec3(.877,.765,.542),vec3(.566,.54,.371),hazeWidth);
  scatterColor+=vec3(.229,.206,.162)*(cluster-.5);
  float halo=.198*edgeFroth+.447*sheared;
  daylight=mix(daylight,scatterColor,halo);
  daylight+=vec3(.821,.792,.697)*whitewater*sheared*(1.-.667*hazeWidth);
  float plunge=1.-smoothstep(-5.91,3.74,p.y);
  vec3 reflected=vec3(.451,.469,.506)*(.717+.281*gap+.382*beadsLit);
  daylight=mix(daylight,reflected,.85*plunge);
  vec3 lit=vapourLight(p);
  float scintillation=.53+.416*wisp+.35*bubbles+.347*glint+.167*beadsLit;
  vec3 glow=lit*(.48+.83*scintillation)+vec3(.177,.225,.264)*(.22*glint+.16*bubbles);
  glow*=1.+sheared*(whitewater*.69+.075);
  outgoingLight=mix(max(daylight,vec3(.03)),glow,sgNight);
  float thin=.741+1.375*cord+.249*coverage+.15*rim;
  float aerated=.14+.22*body+.193*bubbles+1.114*gap+.21*gaps+.628*upperLight;
  float path=(1.-.729*edgeFroth)*inversesqrt(.78+.46*incidence*incidence);
  float opticalDepth=mix(aerated,thin,film)*path;
  float density=1.-smoothstep(.07,1.,age);
  float torn=smoothstep(.12,.61,filaments+.195*ripples+1.176*density);
  float clear=1.-smoothstep(.39,.91,plunge);
  diffuseColor.a=(1.-exp(-opticalDepth))*(.418+.59*torn)*(.28+.72*clear);
  diffuseColor.a*=.801+.197*smoothstep(-5.9,-3.6,p.y);
  diffuseColor.a*=1.-edgeFroth*(.81-.436*torn);
  diffuseColor.a*=1.-.221*frothing*(1.-smoothstep(-.302,.01,pinch));
  // The spray disperses after the long free fall. Widen the soft
  // grazing region along the last metres, before the overflow.
  float shearDist=farEdge/nominal;
  float wake=smoothstep(.43,1.032,shearDist+.117*(cluster-.5)+.046*roll);
  diffuseColor.a*=1.-.816*smoothstep(1.82,2.539,timeOfFlight)*wake;
  float porous=smoothstep(.034,.387,abs(whitewater));
  diffuseColor.a*=1.-sheared*((1.-porous)*.17+.084-.341*whitewater);
  float openings=smoothstep(.5,4.25,p.y)*sgNight;
  float fray=smoothstep(.67,1.073,shearDist+.29*(cluster-.5)+.063*roll);
  diffuseColor.a*=1.-openings*(.043+.421*fray+.298*(1.-smoothstep(-.48,.26,whitewater)));
  diffuseColor.a=clamp(diffuseColor.a,.012,.99);
`


// Viewed through the return wall the apparent depth is the chord inside
// the shower, not a pattern printed on the clear acrylic. Integrate each
// half separately so that the free jet can occlude the far mist.
export const sleeve=`
  vec3 ray=reflect(-eye,n);
  vec2 aim=vec2(dot(ray.xz,vec2(.91964,.39275)),dot(ray.xz,vec2(-.39275,.91964)));
  vec2 look=vec2(dot(eye.xz,vec2(.91964,.39275)),dot(eye.xz,vec2(-.39275,.91964)));
  float t=rainTime;
  float angle=atan(p.z,p.x);
  vec2 axis=look/max(.019,length(look));
  float halfChord=dot(p.xz,axis);
  float nearest=length(p.xz-halfChord*axis);
  float edge=1.-smoothstep(.36,5.862,nearest);
  float height=p.y-eye.y*halfChord/max(.15,length(look));
  float base=1.-smoothstep(-6.,-4.89,p.y);
  float top=smoothstep(.2,4.13,p.y);
  float splash=1.-smoothstep(-5.88,-1.424,height);
  float elevation=smoothstep(.069,.731,eye.y);
  float across=smoothstep(-.372,.496,halfChord);
  float weight=mix(.496,1.,across);
  float fresnel=pow(max(0.,1.-incidence),3.);
  float y=max(0.,4.442-p.y);
  float release=t-sqrt(.204*y+.025);
  vec2 flow=vec2(angle*.159154943,release*.642);
  vec2 slope=vec2(-p.z,p.x)*(.159154943/max(.001,dot(p.xz,p.xz)));
  vec2 dx=vec2(dot(slope,dFdx(p.xz)),dFdx(flow.y));
  vec2 dy=vec2(dot(slope,dFdy(p.xz)),dFdy(flow.y));
  vec4 runs=textureGrad(jetCells,flow,dx,dy);
  vec2 cell=vec2(4.,2.46);
  vec4 spray=textureGrad(jetCells,flow*cell+.31+(runs.rg-.5)*.018,dx*cell,dy*cell);
  float beads=smoothstep(.594,.88,.38*runs.a+.31*spray.g+.31*spray.a);
  float trails=smoothstep(.564,.845,.32*runs.r+.48*runs.a+.2*spray.r);
  vec2 scatter=texture2D(sgGrain,vec2(angle*1.27324+.049*t,(p.y+t*.85)*.159)).rg-.5;
  float eddies=dot(scatter,vec2(.041,.139))+(spray.r-.5)*.071;
  // Along an eye ray, sample a slow turbulent plume behind the
  // acrylic, then the much faster field of beads on the inner wall.
  // The tangent planes separate as the viewer walks around the well.
  vec2 focal=p.xz-halfChord*axis;
  vec2 mistUV=vec2(dot(focal,vec2(.173,.143))-.024*t,height*.147+.097*t);
  vec4 vapour=texture2D(jetCells,mistUV+.023*scatter);
  vec4 drift=texture2D(jetCells,mistUV*.346+.036*vapour.rg+vec2(.013*t,.025*t));
  float density=(vapour.r-.5)*.34+(drift.r-.5)*.484;
  // A nearly stationary layer of capillary droplets clings to the
  // sleeve. Its contrast stays separate from the distant downdraught.
  vec2 wetRate=vec2(7.,.381);
  vec2 capillary=vec2(flow.x,p.y-.031*sin(angle*4.-t*.157)+t*.069)*wetRate;
  vec4 dew=textureGrad(jetCells,capillary,vec2(dx.x*wetRate.x,dFdx(capillary.y)),
                        vec2(dy.x*wetRate.x,dFdy(capillary.y)));
  vec2 fogRate=vec2(8.,5.414);
  vec4 drops=textureGrad(jetCells,flow*fogRate+.031*runs.rg,dx*fogRate,dy*fogRate);
  float dust=(drops.b-.5)*.13+(dew.b-.5)*.314+(dew.g-.5)*.166;
  float thickness=abs(halfChord)*(.394+.271*edge+.168*splash+eddies);
  // Air escapes in the return basin. The descending mist obscures
  // the opposite side before the black sill at the viewer's feet.
  float torus=exp(-.411*(height+4.829)*(height+4.829));
  float veil=(.482+.72*across)*torus*(.51+.43*edge+.33*runs.g);
  float opening=smoothstep(-.73,3.692,p.y)*elevation;
  float haze=weight*(thickness+.17+.26*trails+.616*beads)+veil+opening*1.77;
  float alpha=1.-exp(-haze*max(.39,1.+density*.495+dust));
  float film=trails*.077+beads*.228+eddies*.849+density*.396+dust;
  vec3 shadow=vec3(.153,.133,.185);
  vec3 plume=vec3(.659,.667,.816);
  vec3 foam=mix(shadow,plume,.677+.27*edge+.044*splash-.391*base+film);
  foam+=vec3(.129,.061,.028)*splash*(1.-base);
  foam*=1.017-.087*top+.065*cos(angle*3.);
  foam+=vec3(.052,.064,.077)*veil*(1.-.81*base);
  vec3 downwash=mix(vec3(.408,.372,.246),vec3(.64,.575,.391),edge);
  foam=mix(foam,downwash*(.91+.094*runs.b+.137*beads),elevation*.832);
  vec3 warm=vec3(.92,.697,.456);
  float band=p.y< -1.02?-1.451:3.749;
  vec2 h=p.xz+aim*(band-p.y)/max(.038,ray.y)+.031*scatter;
  float cove=1.-smoothstep(.019,.064+distanceEye*.004,abs(length(h)-9.381));
  float lobe=pow(max(.0,cos(atan(h.y,h.x)*52.)),6.);
  float spot=lobe*(1.-smoothstep(.061,.431,abs(length(h)-12.733)));
  float cone=smoothstep(0.,.067,ray.y);
  // Reflected shop glazing is interrupted by mullions and bright
  // soffits. Reflect actual directions, retaining parallax at the rim.
  float range=dot(p.xz,aim);
  float u2=max(.016,dot(aim,aim));
  float distanceToWall=(sqrt(range*range+u2*(361.-dot(p.xz,p.xz)))-range)/u2;
  vec2 loc=p.xz+aim*distanceToWall;
  float bay=fract(atan(loc.y,loc.x)*8.9126768+.4);
  float lamp=.5+.5*cos(atan(loc.y,loc.x)*7.+.3);
  float acrossWall=1.-smoothstep(.364,.487,abs(bay-.5));
  float fromCeiling=p.y+ray.y*distanceToWall+1.65;
  float glass=smoothstep(-4.,-3.61,fromCeiling)*(1.-smoothstep(-.41,-.03,fromCeiling));
  float trim=1.-smoothstep(.083,.16+distanceEye*.006,abs(fromCeiling+.361));
  vec3 shops=warm*acrossWall*(.091*glass+.224*trim)*(.23+.79*lamp);
  vec3 reflected=warm*cone*(.138*cove+.381*spot);
  reflected+=vec3(.142,.134,.149)*fresnel+shops*(.64+.86*fresnel);
  float groove=abs(fract(angle*1.9098593+.23)-.5);
  float joint=1.-smoothstep(.00026,.00158+.00014*distanceEye,groove);
  vec3 light=mix(foam,.994*vapourLight(p)*(.779+.42*edge+film)+vec3(.031,.034,.051),sgNight);
  float overlook=smoothstep(2.639,5.321,cameraPosition.y);
  float rimLight=exp(-.923*y);
  float rollIn=.5+.5*cos(angle*9.+.47*sin(angle*19.));
  float under=smoothstep(.134,3.7,y);
  vec3 well=vec3(.067,.054,.039)*(.594+.73*edge);
  well+=vec3(.567,.513,.336)*(.612+.838*rollIn)*rimLight;
  well+=vec3(.32,.318,.217)*(.386*under+.549*beads+.277*trails);
  well*=.875+.44*dust+.429*density;
  vec3 wellNight=vapourLight(p)*(.344+2.61*rimLight+under*.136+beads*.78);
  light=mix(light,mix(well,wellNight,sgNight),overlook);
  outgoingLight=light+reflected*across+.092*joint;
  alpha=mix(alpha,.901+.094*beads+.08*density,overlook);
  diffuseColor.a=clamp(alpha+fresnel*.163+joint*.043,.021,.978);
`
