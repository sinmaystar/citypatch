// All basins supply a low-frequency reflection for scenery outside the
// frame. Reconstruct the visible bank, bridge spans and passersby from the
// current depth and radiance buffers. The target has a spare alpha channel.
export const moatWater=.015625
export const openWater=.0625
export const stillWater=.03125
export const polishedGlass=.046875
export const waterFilm=`
  bool surfaceWater(float tag){
    return abs(tag-${moatWater})<.0007||min(abs(tag-${openWater}),abs(tag-${stillWater}))<.0007||abs(tag-${polishedGlass})<.0007;
  }
  vec2 rippleSlope(vec2 x,float z,bool pond){
    vec2 drift=sgTime*vec2(.027,-.021);
    float mip=clamp(log2(1.+z*.22),0.,4.64);
    vec2 a=textureLod(grit,x*.031+drift,mip).rg-.498;
    vec2 b=textureLod(grit,x.yx*vec2(.068,.136)-drift*1.73,mip+.68).gr-.498;
    vec2 slope=(a+.72*b)*(pond?.048:.123)*(1.+.79*sgRain);
    if(sgRain>.004&&z<26.){
      vec2 drops=impact(x,sgTime)+.61*impact(x.yx*1.24,sgTime+.43).yx;
      slope+=.067*drops*sgRain*(1.-smoothstep(12.,26.,z));
    }
    return slope;
  }
  vec2 screenAt(vec3 q){
    return .5-q.xy*focal/(q.z*dims);
  }
  vec3 reflectedBank(vec3 base,float z,float surface){
    bool glass=surface==${polishedGlass};
    bool pond=surface==${stillWater};
    bool moat=surface==${moatWater};
    vec3 eye=beam(coord)*z;
    vec3 incident=mat3(world)*eye;
    vec3 p=world[3].xyz+incident;
    incident=normalize(incident);
    if(incident.y>=0.)return base;
    vec2 slope=glass?vec2(.0):rippleSlope(p.xz,z,pond);
    if(moat)slope*=mix(.432,.777,sgRain);
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(incident,normal);
    float grazing=clamp(1.+dot(normal,incident),0.,1.);
    float power=(.073+.815*pow(grazing,3.4))*(1.-smoothstep(134.,338.,z));
    if(moat){
      float contrast=.055+.937*smoothstep(.44,.811,grazing);
      power=mix(power,contrast*(1.-smoothstep(171.,335.,z)),sgDay);
    }
    if(glass)power=.139+.773*pow(grazing,2.3);
    power*=smoothstep(.003,.031,r.y);
    if(power<.018)return base;
    vec3 ray=r*mat3(world);
    float bias=.021+z*.0021;
    // At grazing angles several early steps can project to the source
    // pixel. Move at least one pixel in screen space before testing depth.
    float motion=length(ray.xy+eye.xy*(ray.z/z))*focal;
    float progress=motion+ray.z;
    if(progress<.01)return base;
    float stepSize=max(.073+.018*z,z/progress);
    float t=.0;
    // A short geometric progression reaches the opposite bank. Refine
    // the first crossing only. Reject occluders closer than the water.
    for(int i=0;i<17;i++){
      float lo=t;
      // Always test the endpoint. Dropping a whole step when the
      // stride changes leaves parallel bands on calm water.
      t=min(t+stepSize,468.);
      vec3 q=eye+t*ray;
      if(q.z>-.13)break;
      vec2 uv=screenAt(q);
      if(max(abs(uv.x-.5),abs(uv.y-.5))>.496)break;
      float delta=-q.z-zAt(uv);
      // The depth buffer includes the lake itself. At the horizon a
      // pixel can cover metres of water. A rounded water depth is never
      // a bank, including during refinement of a bracketed crossing.
      if(delta>bias&&!surfaceWater(texelFetch(beauty,ivec2(uv*dims),0).a)){
        float hi=t;
        for(int k=0;k<6;k++){
          float mid=(lo+hi)*.5;
          vec3 a=eye+mid*ray;
          vec2 st=screenAt(a);
          if(-a.z-zAt(st)>bias&&!surfaceWater(texelFetch(beauty,ivec2(st*dims),0).a))hi=mid;
          else lo=mid;
        }
        q=eye+hi*ray;
        uv=screenAt(q);
        float gap=-q.z-zAt(uv);
        float front=1.-smoothstep(.281+hi*.121,.66+hi*.591,gap);
        float edge=max(abs(uv.x-.5),abs(uv.y-.5));
        float mask=front*(1.-smoothstep(.408,.497,edge))*smoothstep(.11,.31,hi);
        if(mask<.003)break;
        float spread=glass?.007:pond?.016:moat?.005:.042;
        float lod=min(1.42,.145+z*.0107)+log2(1.+hi*spread)*(.86+.34*sgRain);
        vec3 bank=textureLod(beauty,uv,min(lod,3.84)).rgb;
        vec3 reflected=min(bank,vec3(3.9))*vec3(.863,.881,.836);
        if(moat){
          vec3 gain=mix(vec3(.246,.277,.174),vec3(.587,.571,.464),smoothstep(.051,.499,max(max(bank.r,bank.g),bank.b)));
          reflected*=mix(vec3(1.),gain,sgDay);
        }
        mask*=1.-(glass?smoothstep(43.,104.,hi):smoothstep(95.,395.,hi));
        return mix(base,reflected,power*mask);
      }
      if(t>=468.)break;
      stepSize*=1.61;
    }
    return base;
  }
`
