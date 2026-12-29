// The bell platform UVs span 4 m by 1/.26 m per repeat. Use its local
// axes so that the stagger continues across the split above the vault.
export const brickwork=/* glsl */`
 float firing(vec2 block){
  vec3 a=fract(block.xyx*vec3(.1261,.1373,.1739));
  a+=dot(a,a.zyx+25.139);
  return fract((a.x+a.z)*a.y)-.5;
 }
 vec2 brickFace(inout vec3 tint,vec2 uv,float cloud,float fleck){
  vec2 wall=uv*vec2(4.,-1./.26);
  vec2 coursing=uv*vec2(8.,-32.);
  vec2 gradient=max(vec2(.0001),fwidth(coursing));
  float grit=texture(xaPrint,vec3(wall*vec2(1.084,.975),3.)).r-.57;
  float crumble=texture(xaPrint,vec3(uv*vec2(1.637,1.061),3.)).r-.62;
  coursing+=vec2(.014,.042)*(grit+.53*crumble);
  coursing.x+=mod(floor(coursing.y),2.)*.5+.092*firing(vec2(floor(coursing.y)));
  vec2 id=floor(coursing);
  vec2 q=abs(fract(coursing)-.5);
  float variation=firing(id);
  float lot=firing(floor((id+vec2(1.5*fleck,.63*cloud))/vec2(5.,7.)));
  float wear=smoothstep(.38,.76,1.-fleck*.58-cloud*.42);
  vec2 opening=vec2(.0102,.037)*(.69+.76*wear+.43*variation+.58*grit);
  vec2 brick=1.-smoothstep(.5-opening-.5*gradient,.5-opening+.5*gradient,q);
  vec2 resolve=1.-smoothstep(vec2(.23),vec2(.96),gradient);
  vec2 seam=resolve*(1.-brick);
  float groove=max(seam.x,seam.y);
  float bond=variation*(1.-smoothstep(.42,1.42,max(gradient.x,gradient.y)));
  float repair=lot*(1.-smoothstep(1.6,5.2,max(gradient.x,gradient.y)));
  vec2 weather=texture(xaPrint,vec3(wall*vec2(.23,.036),3.)).rg;
  float wash=1.-smoothstep(.17,.61,weather.r*.72+fleck*.28);
  float leak=exp(-2.06*abs(wall.x-4.86))+.48*exp(-1.63*abs(wall.x+9.64));
  float shadow=smoothstep(7.12,7.95,wall.y);
  float foot=1.-smoothstep(.1,.73,wall.y+.21*lot);
  // Repairs follow courses and usually terminate at whole brick ends.
  float band=max(abs(id.x-30.)*.227,abs(id.y-21.)*.183);
  float patching=1.-smoothstep(.65,1.15,band+.38*lot+.27*variation);
  float erosion=smoothstep(.086,.39,.18-.64*lot-.28*cloud-.17*crumble);
  float drip=smoothstep(2.9,8.2,wall.y)*(wash*.165+leak*.225);
  float washout=.27*foot+.16*shadow+.11*wear+drip+.187*patching+.125*erosion;
  tint*=vec3(.782,.749,.699)*(1.+repair*.117+bond*.208+.243*grit+.213*crumble);
  tint+=vec3(.034,.031,.023)*smoothstep(.7,1.,fleck);
  float chips=max(0.,.37-.87*(.47+grit))*resolve.y;
  tint*=1.-.53*chips;
  tint*=1.-min(.61,washout);
  tint=mix(tint,vec3(.037,.034,.032),.68*groove);
  float facing=smoothstep(.354,.473,q.y)*resolve.y;
  tint*=1.+.089*sign(fract(coursing.y)-.5)*facing;
  return vec2((.064*bond-.275*groove+grit*.089+crumble*.16)*resolve.y,.093*wash+.17*foot);
 }
`
