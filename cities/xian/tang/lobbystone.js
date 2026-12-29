// The gallery floor uses the same six rings, spacing and suspension
// heights as the cut-glass ceiling. Reflect only the broad pools of
// colour, blurred by the honed stone. No extra camera or render target.
export const lobbyStone=`
  vec2 floorRay(vec3 ray){
    return vec2(.82668*ray.x+.56275*ray.z,.82668*ray.z-.56275*ray.x);
  }
  vec3 scatteredLight(vec2 point,vec3 ray){
    if(-ray.y<.161)return vec3(0.);
    vec2 r=floorRay(ray)/max(.161,-ray.y);
    vec2 q=point+12.7*r;
    vec2 uv=vec2(0.);
    float h=0.;
    for(int i=0;i<2;i++){
      uv=vec2(atan(q.y,q.x),length(q));
      h=12.09+1.721*sin(uv.x*2.+uv.y*.351)+.133*uv.y;
      q=point+h*r;
    }
    float ring=(uv.y-2.41)/1.621;
    float field=smoothstep(-1.1,.71,ring)*(1.-smoothstep(4.31,6.22,ring));
    float groove=.5+.5*cos(6.283*ring);
    float sparkle=.5+.5*cos(uv.x*38.+uv.y*5.743);
    vec3 hue=mix(vec3(.29,.37,.619),vec3(.703,.443,.263),.5+.5*sin(uv.x*3.3+ring*.849));
    return hue*field*(.11+.28*groove*groove+.13*sparkle);
  }
  void tileStone(vec2 st,vec3 ray,inout vec3 hue,inout vec3 spec){
    vec2 centre=st+vec2(0.,16.8);
    float radius=length(centre);
    vec2 uv=st/1.413;
    vec2 ff=fwidth(uv);
    float seam=max(joint(uv.x,.00491,ff.x),joint(uv.y,.00491,ff.y));
    float metal=joint(uv.x*.25,.00341,ff.x*.25);
    float rho=abs(radius-9.918);
    float circle=1.-smoothstep(.057,.137,rho);
    float shade=tenant(floor(uv));
    vec3 stone=texture2D(prismRock,st*.241).rgb;
    vec3 tint=mix(vec3(.14,.127,.139),vec3(.311,.291,.274),smoothstep(.7,.86,abs(cos(.17*st.x))));
    hue=mix(hue,tint,.643)*(.741+.103*shade+.317*stone.r-.433*seam);
    hue=mix(hue,vec3(.583,.387,.247),max(metal,circle));
    float wall=smoothstep(16.,22.,abs(st.x));
    float end=smoothstep(28.,37.,abs(st.y));
    spec=vec3(.149,.089,.062)*(.37+.39*wall+.54*end)+scatteredLight(centre,ray);
    vec2 door=st+floorRay(ray)*(-st.y/max(.073,floorRay(ray).y));
    float windowWash=(1.-smoothstep(3.3,6.1,abs(door.x)))*smoothstep(.02,.6,floorRay(ray).y);
    spec+=mix(vec3(.21,.133,.093),sgAir,sgDay)*.41*windowWash*smoothstep(-23.,-.51,st.y);
    spec*=.841+.349*stone.b-.517*seam;
  }
`
