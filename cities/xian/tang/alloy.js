// The stone scan supplies small-scale relief. Two longer wavelengths spread
// darker oxide across hollows and along vertical runnels on the castings.
export const age=`
  vec2 grainPoint=vec2(southPoint.x+.733*southPoint.z,southPoint.y+.147*southPoint.z);
  float wash=texture2D(grain,grainPoint*vec2(.36,.171)).b-.5;
  float flecks=texture2D(grain,grainPoint*2.38).b-.5;
  float pits=texture2D(grain,grainPoint*8.13).b-.5;
  float rust=.61*wash+.34*flecks+.084*pits+.14*(1.-dye.a);
  float oxide=smoothstep(.011,.117,rust);
  vec3 verdigris=vec3(.024,.067,.054);
  albedo=mix(albedo,verdigris,oxide*.743);
  albedo*=clamp(.963+1.927*flecks+1.16*pits+.426*mottled,.49,1.49);
  gloss*=clamp(.897-2.32*rust,.19,1.21);
`

export const relief=`
  #include <normal_fragment_maps>
  if(dot(patinaNormal,patinaNormal)>.18){
    vec3 n=normalize(patinaNormal);
    normal=dot(n,vViewPosition)<0.?-n:n;
  }
  if(abs(layer-8.)<.5||abs(layer-9.)<.5||abs(layer-1.)<.5||abs(finish.w-24.)<.5){
    vec3 axis=inverseTransformDirection(normal,viewMatrix);
    vec3 w=axis*axis;
    vec3 p=southPoint*vec3(.724,.581,.724);
    vec2 a=texture2D(grain,p.zy).rg-.502;
    vec2 b=texture2D(grain,p.xz).rg-.502;
    vec2 c=texture2D(grain,p.xy).rg-.502;
    vec3 rough=w.x*vec3(.0,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c,0.);
    float gain=abs(layer-8.)<.5?.695:.288;
    normal=normalize(normal+mat3(viewMatrix)*(rough-axis*dot(rough,axis))*gain);
  }
`

// Model the vertical floodlights between the stone steps. Near-horizontal
// light falls away towards the crown, leaving the projecting edges picked out.
export const spotlights=`
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 v=inverseTransformDirection(eye,viewMatrix);
  float spill=.5+.5*sin(southPoint.x*1.91+sin(southPoint.z*1.03));
  float bounce=.5+.5*sin(southPoint.z*1.396+.33*southPoint.y);
  vec3 gold=normalize(vec3(-.58+.37*spill,-.551,.837));
  vec3 rose=normalize(vec3(.791,-.897,-.284));
  vec3 cool=normalize(vec3(-.097,.784,-.775));
  float key=pow(max(0.,dot(n,gold)),1.36);
  float foot=pow(max(0.,dot(n,rose)),1.71);
  float sky=max(0.,dot(n,cool));
  float reflected=pow(max(0.,dot(n,normalize(v+gold))),21.);
  float flare=pow(max(0.,dot(n,normalize(v+rose))),37.);
  float high=pow(max(0.,dot(n,normalize(v+cool))),14.);
  vec3 warm=vec3(1.,.808,.556)*(.476+1.611*bounce);
  vec3 red=vec3(1.27,.427,.303)*(.103+.671*spill);
  vec3 blue=vec3(.57,.679,.78);
  vec3 glaze=(warm*reflected+red*flare+blue*high*.67)*gloss*.234;
  float crown=step(21.5,finish.w);
  vec3 arc=normalize(vec3(.416,-.37,-.932));
  vec3 ivory=vec3(1.,.794,.582)*(.66+.56*spill);
  vec3 overhead=ivory*max(0.,dot(n,arc))*crown;
  float glint=pow(max(0.,dot(n,normalize(arc+v))),16.);
  glaze+=ivory*glint*gloss*.17*crown;
  vec3 diffuse=albedo*(.091+warm*key+red*foot+overhead+blue*sky*.837);
  outgoingLight+=(diffuse*power+glaze)*dye.a*sgNight;
  outgoingLight+=vec3(.064,.078,.096)*gloss*rim*dye.a;
`
