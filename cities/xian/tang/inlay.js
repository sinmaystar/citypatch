// Flush glass strips between rows of stone. A narrow recess stays visible
// in daylight. Wider spill affects only the adjacent slabs at night.
export const aisles=`
  vec2 across=abs(point-vec2(1510.1875,5430.75));
  if(across.y<111.36&&across.x>7.61&&across.x<20.1){
    vec2 glass=vec2(abs(across.x-15.17),across.y/4.64);
    float repeatLine=line(glass.y,.031);
    float recess=line(glass.y,.049);
    float span=(1.-smoothstep(3.926,4.098,glass.x));
    float segment=1.-line(point.x*1.738,.037);
    float falloff=1.-smoothstep(3.91,6.407,glass.x);
    float lit=repeatLine*span*segment;
    float halo=1.-smoothstep(.031,.345,abs(fract(glass.y+.5)-.5));
    float choice=.5+.5*cos(floor(glass.y+.5)*1.174+.61*sin(1.34*point.x));
    vec3 cold=mix(vec3(.28,.691,1.),vec3(.43,1.,.653),smoothstep(.28,.977,choice));
    vec3 spill=cold*(.73*halo*halo+.39*halo)*falloff;
    albedo=mix(albedo,vec3(.061,.078,.071),recess*span);
    albedo=mix(albedo,vec3(.371,.462,.448),lit);
    beam+=spill+lit*17.83*cold;
    power+=lit*.11;
  }
`

// The side lanes drain towards a slot in the stone. Fitted inspection
// plates interrupt the channel at intervals along the market frontage.
export const flagstones=`
  float bevel=panelEdge(block+vec2(.011,.02),.008);
  float grout=panelEdge(block,.009);
  float mineral=texture2D(grain,point*vec2(.136,.381)).g-.5;
  float mica=clamp(.91+.164*tile+.25*mineral+.172*fleck,.72,1.13);
  vec3 chips=mix(vec3(.94,.961,.997),vec3(1.067,1.022,.968),tile);
  albedo*=mica*chips*(1.+.139*bevel-.229*grout);
  gloss*=.741+.41*tile;
  float height=abs(point.x-1510.1875);
  if(point.y>4902.25&&point.y<5289.6&&height>34.4&&height<36.8){
    float side=height-35.609;
    float dist=abs(side);
    float channel=1.-smoothstep(.071,.084,dist);
    float curb=1.-smoothstep(.121,.136,dist);
    float slots=line(point.y*18.2,.192);
    float joint=line(point.y/.812,.011);
    float wear=.746+.841*pitting+.277*fleck;
    vec3 alloy=vec3(.164,.151,.138)*wear;
    vec3 grate=alloy*(1.-.666*slots*channel-.526*joint);
    float hatch=abs(fract((point.y-4919.71)/14.01+.5)-.5)*14.01;
    float edge=max(hatch,dist);
    float lid=1.-smoothstep(.231,.246,edge);
    vec2 q=vec2(side,hatch)*13.74;
    float grip=line(q.x+q.y,.054)+line(q.x-q.y,.054);
    vec3 plate=alloy*(.769+.23*grip+.482*line(edge-.217,.008));
    albedo=mix(albedo,grate,curb);
    albedo=mix(albedo,plate,lid);
    gloss=mix(gloss,.596,max(curb,lid));
  }
`
