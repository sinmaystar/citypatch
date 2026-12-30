// Natural fractures run across several pieces of the same rock. Use the
// world frame for their planes, the exposed face for grain and weathering.
export const graniteFinish=`
  float joint(float section,float width){
    float pixel=max(fwidth(section),.0001);
    return (1.-smoothstep(width*.18,width+pixel,abs(section)))*width/(width+pixel);
  }
  vec3 weatheredRock(vec3 q,vec3 n,vec3 wt,inout vec3 color){
    vec3 grain=stone(q*5.21,wt);
    vec3 coarse=stone(q*.224,wt);
    vec3 scale=stone(q*.917,wt);
    vec3 grit=stone(q*12.09,wt);
    vec3 blot=stone(q*.071,wt);
    // Parallel splits on the eastern face, interrupted by cross joints.
    vec2 plane=vec2(dot(q,vec3(.914,-.241,.371)),dot(q,vec3(.218,.738,-.54)));
    vec2 uv=plane*vec2(.52,.141)+vec2(.13,-.084)*part.w;
    vec3 seam=(texture2D(granite,uv+.22*coarse.xy).gbr-.5)*.76;
    vec3 band=(texture2D(granite,uv*vec2(.251,.406)).brg-.5)*.64;
    vec2 rough=plane+.276*blot.xy+.62*band.xz+.097*coarse.xy+.031*scale.zx;
    float strike=sin(rough.x*2.1)+.79*sin(rough.x*5.073)+.87*band.y;
    float crosscut=sin(rough.y*2.23)+sin(rough.y*.753)*.861+blot.g;
    float dark=joint(strike,.118)*smoothstep(-.12,.056,seam.b+blot.g+scale.x*.16);
    dark=max(dark,joint(crosscut,.053)*smoothstep(-.093,.119,coarse.y+band.y));
    float mica=joint(strike-.19,.106)*smoothstep(.077,.22,band.g+grain.y+scale.g);
    float rift=seam.b+band.g+coarse.b*.61+scale.y*.34;
    float front=clamp(.43+.58*n.y+.46*n.x-.13*n.z,0.,1.);
    float chalk=smoothstep(-.038,.24,rift+.67*blot.r+.33*grain.y+.16*front);
    float crust=.28*grit.g+.68*grain.b+scale.g*.94+coarse.y*.79;
    float lichen=smoothstep(.123,.249,crust+.75*band.r);
    float moss=smoothstep(.154,.257,.22*crust+.068*n.y+scale.x+.57*coarse.r+.76*blot.b);
    float edge=1.-smoothstep(.021,.147,trail.x+scale.r*.39+grit.b*.24);
    color=mix(color*vec3(.47,.495,.54),color*vec3(1.67,1.62,1.57),chalk);
    color=mix(color,vec3(.46,.48,.384),.92*lichen);
    color=mix(color,vec3(.036,.056,.012),.91*moss);
    color*=clamp(1.+2.28*grain.b+1.48*coarse.b+1.44*scale.z+2.41*grit.b+.94*seam.g,.13,2.43);
    color*=.66+.54*front+.37*edge+.88*mica-.52*dark;
    float wet=1.-smoothstep(.094,.61,trail.y+.38*scale.b+.41*coarse.g);
    color=mix(color,color*vec3(.34,.387,.296),wet);
    float cover=smoothstep(124.,547.,length(cameraPosition-world));
    float mat=smoothstep(-.05,.64,n.y+.57*coarse.x+.33*blot.b);
    color=mix(color,vec3(.026,.038,.021),cover*(.18+.77*mat));
    vec3 detail=scale+grain+grit+coarse+.84*seam;
    vec3 bump=vec3(detail.x,detail.y,detail.x-detail.y);
    return (bump-n*dot(n,bump))*2.11;
  }
`
