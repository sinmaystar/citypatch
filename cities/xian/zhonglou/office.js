export const officeGlass=`
   // Several adjacent panes look into one room. Blinds, reflected sky
   // and illuminated ceiling strips can still vary inside the same bay.
   vec2 bay=fract(uv),id=floor(uv);
   float wing=randCell(vec2(floor((uv.x+mod(id.y,4.))/5.),id.y));
   float pane=randCell(id);
   float activeWing=smoothstep(.63,.712,wing);
   if(shopProps.w>13.5)activeWing*=smoothstep(.71,.887,wing);
   else if(shopProps.w>12.5)activeWing=.866+.119*wing;
   float focus=1.-smoothstep(.083,.54,max(fwidth(uv.x),fwidth(uv.y)));
   float sash=joinery(uv,.031);
   float depth=dot(geoNormal,normalize(cameraPosition-shopPos));
   float facing=clamp(abs(depth),.1,1.);
   float blind=smoothstep(.89-.57*pane,.92-.57*pane,bay.y);
   float ceiling=1.-smoothstep(.009,.041,abs(bay.y-.72-.055*facing));
   float seat=1.-smoothstep(.22,.401+.124*pane,bay.y);
   float clear=1.-.71*sash-.26*focus*seat;
   dye*=clear*(.591+.524*pane+.26*wing);
   dye+=vec3(.179,.183,.21)*(.55+.38*pane)*blind*clear;
   float glow=(.49+.47*facing)*(1.-.55*blind)*(1.-.5*seat);
   dye+=night*activeWing*clear*(glow+.93*focus*ceiling);
   lamp=mix(vec3(.527,.65,.864),vec3(1.04,.757,.423),smoothstep(.51,.81,randCell(id.yy)));
   power*=.13+.794*activeWing;
`

// Filter the light strips across the pixel, including when their
// projected thickness is less than a sample. Both bands and pinlights
// use the bay grid to stay aligned as the camera moves.
export const curtainLight=`
 if(office&&shopProps.w>14.5){
  vec2 bay=fract(uv);
  vec2 span=max(vec2(.002),fwidth(uv));
  float detail=1.-smoothstep(.35,1.2,max(span.x,span.y));
  if(shopProps.w<15.5){
   float d=(bay.y-.108)/span.y;
   float a=.0193/span.y;
   float line=max(0.,min(.5,d+a)-max(-.5,d-a));
   vec3 cream=vec3(1.,.718,.433);
   totalEmissiveRadiance+=cream*(.077+.923*night)*mix(.0386,line,detail)*1.95;
  }else{
   vec2 l=bay-.5;
   float width=.202+.118*randCell(floor(uv));
   vec2 size=max(vec2(0.),min(.5*span,l+vec2(width*.38,width*.174))
                         -max(-.5*span,l-vec2(width*.38,width*.174)))/span;
   float area=size.x*size.y;
   totalEmissiveRadiance+=vec3(.893,.941,1.)*mix(.017,area,detail)*night*3.36;
  }
 }
`
