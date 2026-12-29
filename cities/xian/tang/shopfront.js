// Recessed glass seen between the outer posts. Horizontal parallax moves
// the interior piers and transoms separately from the face of the glass.
export const glass=`
  vec3 delta=cameraPosition-southPoint;
  vec3 facing=surfaceFace(southPoint);
  vec3 sight=normalize(delta);
  vec3 along=cross(vec3(0.,1.,0.),facing);
  float depth=max(.21,abs(dot(facing,sight)));
  vec2 interior=st-vec2(dot(sight,along),sight.y)*.227/depth;
  float bay=noiseCell(floor(st)+floor(southPoint.xz*.021));
  float frame=max(panelEdge(st,.032),line(st.x*3.,.021));
  frame=max(frame,line(st.y-.213,.017));
  float floorGlow=1.-smoothstep(.01,.35,abs(fract(interior.y)-.118));
  float back=max(line(interior.x*1.5,.057),line(interior.y,.031));
  float sheen=pow(1.-depth,2.);
  float v=clamp(sight.y+.33,.0,1.);
  float gold=smoothstep(.42,.72,bay);
  vec3 room=mix(vec3(.031,.022,.019),vec3(.226,.104,.037),gold);
  room+=vec3(.119,.079,.046)*floorGlow;
  vec3 sky=mix(vec3(.079,.061,.054),vec3(.177,.225,.316),v);
  vec3 reflected=mix(sky,vec3(.029,.027,.043),sgNight);
  vec3 wall=mix(room*(1.-.78*back),reflected,sheen*.75+.25);
  albedo=mix(wall,vec3(.032,.021,.017),frame);
  float grille=line(interior.y-.86,.016);
  power*=(.11+.78*gold+.37*floorGlow+grille*1.19)*(1.-.83*frame);
  beam=vec3(.997,.755,.539);
`

export const fascia=`
  // At an oblique view a narrow flute can span less than a pixel even
  // when the UV derivative on the bevel itself is small.
  float distanceToFace=length(cameraPosition-southPoint);
  float focus=1.-smoothstep(18.,56.,distanceToFace);
  float detail=focus*(1.-smoothstep(.153,.543,fwidth(st.x)));
  float shadow=1.-smoothstep(.04,.116,abs(cell.x-.174));
  float relief=1.-smoothstep(15.,38.,distanceToFace);
  float fin=step(22.5,finish.w);
  float rib=step(23.5,finish.w);
  shadow=mix(.158,shadow,detail);
  float bevel=mix(.06,line(st.x-.051,.03),detail);
  float lit=smoothstep(.17,.886,st.y);
  float fall=1.-smoothstep(.93,1.007,st.y);
  float seam=line(st.y*4.,.006);
  float rack=1.-smoothstep(.1,.17,abs(fract(st.x*.037)-.5));
  float red=.808+.113*detail*cos(st.x*6.283)+.15*bevel-.401*shadow;
  red*=mix(1.,.269+.24*rib,fin*relief);
  albedo*=red*(.889+.321*mottled-.142*seam-.053*rack);
  beam=mix(vec3(.833,.442,.517),vec3(1.21,.187,.291),lit);
  power*=(1.-fin*relief*(.704-.414*rib))*(.139+1.83*lit)*(.17+.79*fall)*(.81+.16*cos(st.x*.279))*(1.-.64*shadow);
`

export const drip=`
  vec2 q=cell*2.-1.;
  float rim=length(vec2(q.x,.81*q.y));
  if(st.y<.34&&rim>1.03)discard;
  float mould=1.-smoothstep(.68,.961,rim);
  float cap=line(st.x,.08);
  float teeth=.5+.5*sin(st.x*18.85+st.y*.71);
  albedo*=.273+.713*mould+.361*teeth*cap;
  power*=.268+1.488*mould*(1.-.54*st.y);
  beam=vec3(1.077,.82,.446);
`
