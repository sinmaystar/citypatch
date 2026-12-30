// Wall UVs are in metres from the foot of a storey. Keep firing marks
// on the brick grid, but let water and airborne deposits cross the joints.
export const pagodaBrick=/* glsl */`
 float firedClay(inout vec3 tint,vec2 wall,vec2 world,float cloud,float dust,bool platform){
  float grit=texture(xaPrint,vec3(world*vec2(1.17,1.63),3.)).r-.58;
  float sand=texture(xaPrint,vec3(world*4.8,3.)).r-.58;
  float run=texture(xaPrint,vec3(world*vec2(.46,.066),3.)).r;
  vec2 course=wall*(platform?vec2(2.,8.32):vec2(2.66,10.3));
  vec2 size=max(fwidth(course),vec2(.0001));
  vec2 visible=1.-smoothstep(vec2(.2),vec2(.87),size);
  course+=vec2(.018,.052)*(grit+.74*sand);
  float row=floor(course.y);
  course.x+=.5*mod(row,2.)+.147*firing(vec2(row));
  vec2 id=floor(course)+vec2(0.,floor((world.y-wall.y)*3.+.173));
  float brick=firing(id)*visible.x*visible.y;
  float lot=firing(floor((id+vec2(2.17*run,3.6*cloud))/vec2(4.,6.)))*(1.-smoothstep(1.,5.,size.y));
  // A broken arris widens the mortar locally. Limit the covered area
  // of a subpixel joint before the whole course fades into the wall.
  vec2 edge=.5-abs(fract(course)-.5);
  vec2 gap=(platform?vec2(.015,.045):vec2(.012,.036))*clamp(.94+.81*grit+.62*sand-.55*brick,.52,1.98);
  vec2 joint=clamp((gap+.5*size-edge)/size,vec2(0.),min(vec2(1.),2.*gap/size))*visible;
  float seam=max(joint.x,joint.y);
  float lip=1.-smoothstep(.0,.087,min(edge.x*3.8,edge.y));
  float chip=smoothstep(.17,.51,.16*lip-.42*grit-.47*sand-.39*brick)*visible.y;
  float wash=1.-smoothstep(.27,.72,.46*run+.34*cloud+.2*dust);
  float damp=1.-smoothstep(.03,.43,wall.y+.21*lot+.21*brick+.19*grit-.296*wash);
  float soot=smoothstep(.33,.81,wash-.24*lot+.16*grit);
  float salt=smoothstep(.42,.85,dust+.19*lot+.4*grit);
  float weather=.234*soot+damp*(.19+.38*soot)+.124*chip;
  tint*=.84+.216*brick+.093*lot+.165*grit+.116*sand;
  tint=mix(tint,tint*vec3(.24,.266,.294),weather);
  tint+=vec3(.063,.061,.053)*salt*(.24+soot+damp);
  tint*=1.-.43*seam-.115*chip-sgWet*(.17*damp+.18*soot);
  return .068*brick+.152*grit+.109*sand-(platform?.18:.28)*seam-.157*chip;
 }
`
