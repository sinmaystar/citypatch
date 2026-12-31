// Metre coordinates stay fixed to the wall as tiles change detail.
// Parapet heights follow the local grade. The deck runs across the path.
export const brickBond=`
 // Coverage of a strip centred on a joint with half-width w.
 vec2 seam(vec2 dist,vec2 span,float w){
  return clamp(min(span*.5+w-dist,vec2(2.*w))/span,0.,1.);
 }

 vec3 bond(float style,vec3 view,bool underpass,bool courtFace,bool zhuque,inout vec3 normal){
  bool ring=style==24.;
  bool sill=style==20.||style==26.;
  bool cap=style==23.||style==27.;
  bool deck=style==21.||style==22.;
  bool westWalk=coat.x>48.5&&coat.x<49.5;
  bool blocks=style==5.;
  vec2 st=brickST;
  if(sill)st.y=coat.z;
  if(ring)st=vec2(coat.y,(zhuque?.35:.31)*coat.z);
  if(deck)st=style==21.?site.zx:site.xz;
  vec2 pitch=deck?vec2(.418,.202):blocks?vec2(.982,.427):vec2(.408,.125);
  if(courtFace)pitch=vec2(.383,.111);
  if(cap)pitch.x=.205;
  if(ring)pitch=vec2(.126,.31);
  if(zhuque)pitch=blocks?vec2(1.04,.35):ring?vec2(.109,.35):vec2(.462,.109);
  vec2 bed=st/pitch;
  float station=style==27.?brickST.x:coat.z;
  if(cap)bed=vec2(station/pitch.x,.5);
  vec2 span=max(vec2(.00001),fwidth(st));
  if(cap)span=vec2(max(.00001,fwidth(station)),.0001);
  float footprint=max(span.x,span.y);
  float closeUp=1.-smoothstep(.005,.026,footprint);

  vec4 weathering=texture2D(relief,st*vec2(.048,.093));
  float stain=weathering.a;
  vec4 veins=texture2D(relief,st*vec2(.152,.322));
  float vein=veins.a;
  vec4 grit=texture2D(relief,st*.639);
  vec4 grainMap=texture2D(relief,st*1.97,.63);
  float drip=texture2D(relief,st*vec2(.157,.017)+.027*vein).a;
  float damp=smoothstep(.516,.757,.49*drip+.51*stain);
  float old=smoothstep(.423,.669,.52*stain+.27*vein+.21*drip);
  float age=(sill||cap)?.73+.26*old:blocks?.54:deck?.43:.23+.65*old;
  if(westWalk)age=.63;
  float dust=grit.a;
  float sand=grainMap.a;
  float chip=smoothstep(.493,.697,.42*dust+.31*sand+.27*grit.r);
  float rough=age*(.49+.29*vein+.68*chip);
  bed+=(vec2(vein,dust)-.5)*vec2(.087,.092)+vec2(.048,.037)*(sand-.5)*rough;
  if(westWalk)bed.y+=.157*(vein-.5)+.111*(dust-.5)+.087*(sand-.5);
  // Every fourth brick course shows the short ends of the bricks.
  float row=floor(bed.y);
  bool header=!ring&&!cap&&!blocks&&!deck&&mod(row,4.)==0.;
  if(header)pitch.x*=.5;
  bed.x=bed.x*(header?2.:1.)+.5*mod(row,2.)+.039*mod(row,3.);
  vec2 id=floor(bed);
  vec2 sampleAt=(mat2(137.,-89.,257.,51.)*mod(id,512.)+.5)/512.;
  float firing=textureLod(relief,sampleAt,0.).r;
  float batch=textureLod(relief,sampleAt.yx-vec2(.299,.248),0.).r;
  float face=1.-smoothstep(.33,1.26,max(span.x/pitch.x,span.y/pitch.y));

  vec2 pos=fract(bed);
  vec2 dist=(.5-abs(pos-.5))*pitch;
  float loss=(sill||cap||deck)?smoothstep(.531,.724,.532*dust+.261*sand+.207*firing):0.;
  if(westWalk)loss=smoothstep(.461,.764,.472*dust+.311*sand+.217*firing);
  float radius=.004+.017*rough+.037*loss;
  vec2 corner=max(vec2(0.),radius-dist);
  dist-=length(corner)-max(corner.x,corner.y);
  float joint=(deck?.0026:.0036)+.008*loss+rough*(.0015+.0036*chip+.003*(grit.r-.5));
  // Integrate the lime joint over each pixel. A long footprint along a
  // course must not make the joint wider across it.
  if(westWalk)joint+=.0058*weathering.r-.002;
  vec2 cut=seam(dist,span,joint);
  float recess=max(cut.x,cut.y);
  vec2 broad=smoothstep(vec2(.004),vec2(.021),span);
  float bevel=.004+.005*rough;
  vec2 shoulder=1.-smoothstep(vec2(joint)-span*.5,vec2(joint+bevel*2.)+span*.5,dist);
  vec2 lip=max(vec2(0.),mix(shoulder,seam(dist,span,joint+bevel),broad)-cut);
  lip*=1.-cut.yx;
  float shade=dot(vec2(.22,.35)*lip*(1.-broad),sign(pos-.5));
  float foot=mix(.26,.56,sand)*max(lip.x,lip.y);

  float mortar=deck?.435:blocks?.523:mix(.542,1.84,age)*(.79+.44*vein);
  if(zhuque&&!blocks)mortar=ring?.578:underpass?1.47+.637*vein:1.89+1.307*dust;
  float strength=deck?.31:blocks?.278:sill?.813:.298+.281*age;
  if(style==6.||style==32.)strength=.247+.181*age;
  if(zhuque)strength+=underpass?.063:blocks?.412:ring?.16:.324;
  float oblique=smoothstep(.051,.147,span.x);
  if(westWalk){
   // Worn end joints cut deeper and stay dark after the long
   // beds start to fill with dust.
   recess=max(min(1.,(1.84+1.22*oblique)*cut.x),cut.y*(.394+.606*chip));
   mortar=.104;
   strength=.492;
  }
  float color=1.+(firing-.5)*strength+.066*(batch-.5);
  vec3 clay=mix(vec3(.926,.962,1.109),vec3(1.097,1.021,.913),batch);
  vec3 base=mix(vec3(1.),clay,(deck||blocks)?.41:1.)*color;
  vec3 lime=vec3(1.066,1.02,.919)*mortar*(.77+.46*sand);
  vec3 material=mix(vec3(1.),max(vec3(.063),mix(base,lime,recess)+shade-foot),face);
  if(deck){
   // Past the last individually visible row, average the end joints
   // of alternating rows. The seams along the path last much longer.
   float end=(.5-abs(fract(st.x/.209+.078)-.5))*.209;
   float cutEnd=westWalk?.533*cut.y:seam(vec2(end),span,.008).x;
   material*=1.-.43*(1.-face)*cutEnd;
  }
  float salt=smoothstep(.521,.661,.251*vein+.304*dust+.262*sand+.183*grainMap.r);
  float pits=smoothstep(.083,.216,grainMap.r);
  float abrasion=.45*(dust-.5)+.391*(sand-.5)+.375*(grit.r-.5)+.264*(grainMap.r-.5);
  float speck=1.-.32*loss*(1.-recess)*face+abrasion*(.52+.62*age)+age*(.46*salt-.227*(1.-pits));
  float wash=deck?.624+.402*stain+.31*vein:.972-.34*damp+.189*(vein-.5);
  if(westWalk||zhuque){
   // Broken edges and pitted faces survive at different scales.
   // Both noise channels use the same filtered samples as the stains.
   float flecks=.746*(weathering.r-.5)+.638*(veins.r-.5);
   if(westWalk){
    speck=mix(1.,speck,.878)*clamp(1.+flecks,.37,1.61);
    wash=mix(.958,wash,.834)*(1.+.116*oblique);
   }else speck*=clamp(1.+flecks,.53,1.53);
  }
  // Raking light catches the horizontal lip of a bed joint. Filter the
  // two sides together once a course is less than two pixels high.
  if(style==6.||style==32.||style==24.){
   float contrast=1.-smoothstep(.046,.091,span.y);
   float joints=seam(dist,span,joint+.0027).y;
   float lipLight=sign(pos.y-.5)*lip.y*(.231+.096*rough);
   if(courtFace){
    // The shallow dents read as long dark beds between the chipped
    // edges. Average both sides across the projected pixel so the
    // lines disappear together as the camera pulls away.
    float bedCut=seam(dist,span,.013+.003*rough).y;
    float lipRim=seam(dist,span,.021+.003*rough).y-bedCut;
    float depth=mix(.94,1.36,smoothstep(.51,.97,coat.z));
    float edge=lipRim*.696-bedCut*.92;
    material*=max(.178,1.+contrast*depth*edge);
   }else if(zhuque&&!ring){
    // Thin white lime sits beside the chipped, darker brick edge.
    float edge=seam(dist,span,joint+.014).y-joints;
    float repair=smoothstep(.392,.681,.594*vein+.406*dust);
    material*=1.+contrast*(1.53*lipLight+(.44+.87*repair)*joints-.847*edge);
   }else material*=1.+(lipLight-.494*joints)*contrast;
   // Salt collects in patches, but only some beds turn white.
   speck=mix(1.,speck,.797);
   wash=mix(.898,wash,.684);
  }
  vec2 slopeST=sign(.5-pos)*max(vec2(0.),lip)*.862;
  float height=.0031*dust+.0017*sand;
  float edge=1.;
  if(style==6.){
   edge-=.234*((1.-smoothstep(.0,.073,coat.z))+.62*smoothstep(.49,.72,coat.z));
  }
  if(sill)edge*=(.73+.27*smoothstep(.0,.18,st.y))*(.91+.104*vein-.142*smoothstep(.59,.83,st.y));
  material*=mix(vec3(1.,1.,1.028),vec3(1.068,1.01,.934),old);
  if(underpass){
   float saltLine=smoothstep(.45,.63,.36*vein+.31*dust+.23*stain+.1*grainMap.r);
   float band=style==1.?1.-smoothstep(.076,1.09,abs(coat.y+1.85-1.12*vein)):0.;
   if(zhuque){
    // The white tide mark lies below the cable, with finer
    // salt deposits on individual courses above it.
    float flake=smoothstep(.454,.701,.343*dust+.234*sand+.266*firing+.157*vein);
    float ridge=abs(coat.y+1.361+.57*(vein-.5)+.352*(stain-.5));
    float low=style==1.?1.-smoothstep(.074,.544,ridge):0.;
    low*=smoothstep(.126,.674,abs(2.*coat.z-1.));
    float high=blocks?0.:style==1.?smoothstep(-1.13,-.51,coat.y):.412;
    saltLine=.168*saltLine+low*(.264+1.865*flake)+high*flake*flake;
    band=.81*low+.481*high;
   }
   material*=vec3(.9,.93,.96)+vec3(.91,.985,1.12)*(.48+1.7*band)*saltLine;
  }

  // The bevel follows the nearest bed or end joint. Use the same
  // view-space basis for sloping walls, paving and upright faces.
  vec3 dx=dFdx(view),dy=dFdy(view);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  vec2 surface=cap?vec2(station,0.):st;
  float gx=dot(slopeST,dFdx(surface))+dFdx(height);
  float gy=dot(slopeST,dFdy(surface))+dFdy(height);
  vec3 slope=(gx*u+gy*v)*closeUp*sign(det)/max(1.e-10,abs(det));
  normal=normalize(normal-slope*min(1.,.79/max(.001,length(slope))));
  return material*(speck*wash*edge);
 }
`
