// Resolve avenues, railway embankments and building shadows on the ground
// beneath the distant blocks, between detailed streets and the regional grid.
export const mapStreets=/* glsl */`
  uniform sampler2D xaStreets;
  uniform vec4 xaFrame;
  float cityShadow(vec2 uv,vec2 travel,float rise,float d){
    float height=texture2D(xaStreets,uv+travel*d).b*127.5;
    return smoothstep(.6,4.+d*.36,height-d*rise);
  }
  float streets(vec3 p,vec2 grain,inout vec4 plan){
    if(xaFrame.w<.002)return 1.;
    vec2 boundary=abs(p.xz-xaFrame.xy)/xaFrame.z;
    float enabled=xaFrame.w*(1.-smoothstep(.316,.442,max(boundary.x,boundary.y)));
    if(enabled<.002)return 1.;
    vec2 uv=p.xz/xaFrame.z;
    vec4 ink=texture2D(xaStreets,uv);
    float roof=smoothstep(.004,.045,ink.b);
    float verge=clamp(ink.g-ink.r*.92,0.,1.);
    vec3 stone=vec3(.067,.07,.073)*(1.+grain.y*.42);
    vec3 hedge=mix(vec3(.037,.062,.024),vec3(.099,.073,.036),xaSeason.x+.42*xaSeason.y);
    vec3 block=mix(plan.rgb,vec3(.096,.094,.089),.171*roof);
    block=mix(block,hedge,verge*.932);
    block=mix(block,stone,ink.r*.981);
    plan.rgb=mix(plan.rgb,block,enabled);
    float lights=ink.a*.79+min(.036,plan.a*.091);
    plan.a=mix(plan.a,lights,enabled);
    float y=max(.14,sgLightDir.y);
    vec2 ray=sgLightDir.xz/xaFrame.z;
    float shade=cityShadow(uv,ray,y,6.);
    shade=max(shade,cityShadow(uv,ray,y,17.));
    shade=max(shade,cityShadow(uv,ray,y,35.)*.938);
    shade=max(shade,cityShadow(uv,ray,y,68.)*.83);
    shade=max(shade,cityShadow(uv,ray,y,119.)*.623);
    return 1.-enabled*max(.37*roof,shade*.854);
  }
`
