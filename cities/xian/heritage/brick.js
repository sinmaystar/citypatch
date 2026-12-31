// The bell platform UVs span 4 m by 1/.26 m per repeat. Use its local
// axes so that the stagger continues across the split above the vault.
export const brickwork=/* glsl */`
 float firing(vec2 block){
  vec3 a=fract(block.xyx*vec3(.1261,.1373,.1739));
  a+=dot(a,a.zyx+25.139);
  return fract((a.x+a.z)*a.y)-.5;
 }
 float platformHeight(vec2 uv){
  return clamp(-uv.y/(8.6*.26),0.,1.);
 }
 vec2 brickFace(inout vec3 tint,vec2 uv,float cloud,float fleck){
  vec2 wall=uv*vec2(4.,-1./.26);
  vec2 coursing=uv*vec2(8.,-32.);
  vec2 gradient=max(vec2(.0001),fwidth(coursing));
  float grit=texture(xaPrint,vec3(mat2(.736,.677,-.773,.823)*wall+vec2(fleck,cloud)*.217,3.)).r-.57;
  float crumble=texture(xaPrint,vec3(mat2(1.361,-.692,.72,.98)*uv+vec2(cloud,fleck)*.344,3.)).r-.62;
  coursing+=vec2(.014,.042)*(grit+.53*crumble);
  coursing.x+=mod(floor(coursing.y),2.)*.5+.092*firing(vec2(floor(coursing.y)));
  vec2 id=floor(coursing);
  vec2 q=abs(fract(coursing)-.5);
  float variation=firing(id);
  float lot=firing(floor((id+vec2(1.5*fleck,.63*cloud))/vec2(5.,7.)));
  float wear=smoothstep(.38,.76,1.-fleck*.58-cloud*.42);
  vec2 opening=vec2(.0102,.037)*(.69+.76*wear+.43*variation+.58*grit);
  // Integrate the mortar over the pixel. A smoothed step alone lets a
  // sub-pixel joint cover half a pixel every time it crosses the centre.
  vec2 halfPixel=gradient*.5;
  vec2 distanceToJoint=.5-q;
  vec2 seam=clamp((opening+halfPixel-distanceToJoint)/gradient,vec2(0.),min(vec2(1.),opening*2./gradient));
  vec2 resolve=1.-smoothstep(vec2(.172),vec2(.774),gradient);
  seam*=resolve;
  float groove=max(seam.x,seam.y);
  float bond=variation*(1.-smoothstep(.42,1.42,max(gradient.x,gradient.y)));
  float repair=lot*(1.-smoothstep(1.6,5.2,max(gradient.x,gradient.y)));
  float streak=texture(xaPrint,vec3(wall*vec2(.23,.036),3.)).r;
  float wash=1.-smoothstep(.306,.767,streak*.41+fleck*.313+cloud*.277);
  float leak=exp(-2.06*abs(wall.x-4.86))+.48*exp(-1.63*abs(wall.x+9.64));
  float joint=min(abs(wall.x-10.42),abs(wall.x+9.64));
  float dx=.5*gradient.x;
  float channel=clamp((.016+.5*dx-joint)/dx,0.,min(1.,.032/dx));
  float shadow=smoothstep(7.12,7.95,wall.y);
  float foot=1.-smoothstep(.1,.73,wall.y+.21*lot);
  // Repairs follow courses and usually terminate at whole brick ends.
  float band=max(abs(id.x-30.)*.227,abs(id.y-21.)*.183);
  float patching=1.-smoothstep(.65,1.15,band+.38*lot+.27*variation);
  float erosion=smoothstep(.086,.39,.18-.64*lot-.28*cloud-.17*crumble);
  float drain=abs(wall.x-5.18-wall.y*.278);
  float deposit=1.-smoothstep(.61,1.56,drain+lot*.754+variation*.48);
  float drip=smoothstep(2.9,8.2,wall.y)*(wash*.217+leak*.29);
  float washout=.24*foot+.18*shadow+.12*wear+drip+.151*patching+.163*erosion;
  washout+=.211*deposit+.084*smoothstep(.47,.85,1.-cloud);
  tint*=vec3(.795,.764,.686)*(1.+repair*.145+bond*.201+.119*grit+.176*crumble);
  float edge=smoothstep(.351,.488,max(q.x,q.y))*resolve.y*resolve.y;
  float spall=smoothstep(.22,.496,.03-grit*.461-.437*crumble+.17*edge-.412*bond)*resolve.y;
  float efflorescence=smoothstep(.32,.657,.03+crumble+.624*grit-.572*bond);
  tint*=1.-min(.604,washout+.257*spall);
  tint*=1.-channel*(.275+.116*wash);
  tint+=vec3(.181,.174,.152)*efflorescence*(.116+deposit+.28*edge+.41*wash);
  // The lit arris and its shadow touch across the seam. Integrate each
  // side separately so the sign change also cancels at long range.
  float d=fract(coursing.y+.5)-.5;
  vec2 flank=abs(vec2(d+.072,d-.072));
  float width=gradient.y+.046;
  vec2 bandLight=clamp((.046+.5*width-flank)/width,0.,min(1.,.092/width));
  float rim=(bandLight.x-bandLight.y)*(1.-smoothstep(.104,.47,gradient.y));
  tint=mix(tint,mix(vec3(.046,.043,.039),vec3(.257,.234,.183),.429*sgNight),.77*groove);
  // Uplights pick up broken lower edges under the corbelled courses.
  tint*=1.+(.084-.67*sgNight)*rim;
  return vec2((.067*bond-.246*groove+grit*.084+crumble*.136-.104*spall)*resolve.y,
   .153*wash+.23*foot+.106*deposit);
 }
`
