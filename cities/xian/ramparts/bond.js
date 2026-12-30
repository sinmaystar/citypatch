// Metre coordinates stay fixed to the wall as tiles change detail.
// Parapet heights follow the local grade. The deck runs across the path.
export const brickBond=`
 vec3 bond(float style,vec3 view,bool underpass,inout vec3 normal){
  bool sill=style==20.;
  bool deck=style==21.||style==22.;
  bool blocks=style==5.;
  vec2 st=brickST;
  if(sill)st.y=coat.z;
  if(deck)st=style==21.?site.zx:site.xz;
  vec2 pitch=deck?vec2(.418,.202):blocks?vec2(.982,.427):vec2(.408,.125);
  vec2 bed=st/pitch;
  vec2 span=max(vec2(.00001),fwidth(st));
  float footprint=max(span.x,span.y);
  float closeUp=1.-smoothstep(.005,.026,footprint);

  float stain=texture2D(relief,st*vec2(.048,.093)).a;
  float vein=texture2D(relief,st*vec2(.152,.322)).a;
  vec4 grit=texture2D(relief,st*.639);
  vec4 grainMap=texture2D(relief,st*1.97);
  float drip=texture2D(relief,st*vec2(.237,.013)+.024*vein).a;
  float damp=smoothstep(.492,.724,.56*drip+.44*stain);
  float old=smoothstep(.423,.669,.52*stain+.27*vein+.21*drip);
  float age=sill?.95:blocks?.57:deck?.46:.21+.79*old;
  float dust=grit.a;
  float sand=grainMap.a;
  float chip=smoothstep(.546,.767,.46*dust+.33*sand+.21*grit.r);
  float rough=age*(.49+.29*vein+.68*chip);
  bed+=(vec2(vein,dust)-.5)*vec2(.077,.072)+vec2(.027,.032)*(sand-.5)*rough;
  // Every fourth brick course shows the short ends of the bricks.
  float row=floor(bed.y);
  bool header=!blocks&&!deck&&mod(row,4.)==0.;
  if(header)pitch.x*=.5;
  bed.x=bed.x*(header?2.:1.)+.5*mod(row,2.)+.039*mod(row,3.);
  vec2 id=floor(bed);
  vec2 sampleAt=(mat2(137.,-89.,257.,51.)*mod(id,512.)+.5)/512.;
  float firing=textureLod(relief,sampleAt,0.).r;
  float batch=textureLod(relief,sampleAt.yx-vec2(.299,.248),0.).r;
  float face=1.-smoothstep(.33,1.26,max(span.x/pitch.x,span.y/pitch.y));

  vec2 pos=fract(bed);
  vec2 dist=(.5-abs(pos-.5))*pitch;
  float radius=.003+.008*rough;
  float corner=min(0.,.39*(dist.x+dist.y-1.45*radius));
  dist+=corner;
  float joint=(deck?.0022:.0034)+rough*(.002+.0027*chip+.003*(grit.r-.5));
  // Integrate the lime joint over each pixel. A long footprint along a
  // course must not make the joint wider across it.
  vec2 cut=clamp(min(span*.5+joint-dist,vec2(2.*joint))/span,0.,1.);
  float recess=max(cut.x,cut.y);
  vec2 edgeMask=1.-smoothstep(vec2(joint)-span*.52,vec2(joint+.006+.007*rough)+span*.52,dist);
  vec2 lip=edgeMask-cut;
  float shade=.39*lip.y*sign(pos.y-.5)+.22*lip.x*sign(pos.x-.5);
  float foot=mix(.28,.58,sand)*max(lip.x,lip.y);

  float mortar=deck?.435:blocks?.523:mix(.542,1.636,age);
  float strength=deck?.174:blocks?.302:.391+.207*age;
  float color=1.+(firing-.5)*strength+.066*(batch-.5);
  vec3 clay=mix(vec3(.946,.964,1.073),vec3(1.067,1.021,.927),batch);
  vec3 base=mix(vec3(1.),clay,(deck||blocks)?.41:1.)*color;
  vec3 lime=vec3(1.066,1.02,.919)*mortar*(.77+.46*sand);
  vec3 material=mix(vec3(1.),max(vec3(.063),mix(base,lime,recess)+shade-foot),face);
  float salt=smoothstep(.561,.754,.251*vein+.304*dust+.262*sand+.183*grainMap.r);
  float pits=smoothstep(.083,.216,grainMap.r);
  float abrasion=.45*(dust-.5)+.391*(sand-.5)+.375*(grit.r-.5)+.264*(grainMap.r-.5);
  float speck=1.+abrasion*(.496+.52*age)+age*(.389*salt-.165*(1.-pits));
  float wash=deck?.644+.384*stain+.287*vein:1.006-.433*damp+.237*(vein-.5);
  vec2 slopeST=sign(.5-pos)*max(vec2(0.),lip)*.862;
  float height=.0031*dust+.0017*sand;
  float edge=1.;
  if(style==6.){
   edge-=.234*((1.-smoothstep(.0,.073,coat.z))+.62*smoothstep(.49,.72,coat.z));
  }
  if(sill)edge*=.73+.27*smoothstep(.0,.18,st.y);
  material*=mix(vec3(1.,1.,1.028),vec3(1.068,1.01,.934),old);
  if(underpass){
   float saltLine=smoothstep(.536,.707,.47*vein+.26*dust+.27*stain);
   material*=vec3(.83,.86,.89)+vec3(.99,1.,1.13)*saltLine;
  }

  // The bevel follows the nearest bed or end joint. Use the same
  // view-space basis for sloping walls, paving and upright faces.
  vec3 dx=dFdx(view),dy=dFdy(view);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  float gx=dot(slopeST,dFdx(st))+dFdx(height);
  float gy=dot(slopeST,dFdy(st))+dFdy(height);
  vec3 slope=(gx*u+gy*v)*closeUp*sign(det)/max(1.e-10,abs(det));
  normal=normalize(normal-slope*min(1.,.79/max(.001,length(slope))));
  return material*(speck*wash*edge);
 }
`
