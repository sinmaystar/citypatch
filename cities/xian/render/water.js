// All basins supply a low-frequency reflection for scenery outside the
// frame. Reconstruct the visible bank, bridge spans and passersby from the
// current depth and radiance buffers. The target has a spare alpha channel.
export const openWater=.0625
export const stillWater=.03125
export const waterFilm=`
  bool surfaceWater(float tag){
    return min(abs(tag-${openWater}),abs(tag-${stillWater}))<.0007;
  }
  vec2 rippleSlope(vec2 x,float z,bool pond){
    vec2 drift=sgTime*vec2(.027,-.021);
    float mip=clamp(log2(1.+z*.28),0.,5.7);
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
    bool pond=surface==${stillWater};
    vec3 eye=beam(coord)*z;
    vec3 incident=mat3(world)*eye;
    vec3 p=world[3].xyz+incident;
    incident=normalize(incident);
    if(incident.y>=0.)return base;
    vec2 slope=rippleSlope(p.xz,z,pond);
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(incident,normal);
    float grazing=clamp(1.+dot(normal,incident),0.,1.);
    float power=(.073+.815*pow(grazing,3.4))*(1.-smoothstep(134.,338.,z));
    power*=smoothstep(.003,.031,r.y);
    if(power<.018)return base;
    vec3 ray=r*mat3(world);
    float bias=.021+z*.0021;
    float stepSize=.073+.018*z;
    float t=.0;
    // A short geometric progression reaches the opposite bank. Refine
    // the first crossing only. Reject occluders closer than the water.
    for(int i=0;i<17;i++){
      float lo=t;
      t+=stepSize;
      vec3 q=eye+t*ray;
      if(q.z>-.13||t>468.)break;
      vec2 uv=screenAt(q);
      if(max(abs(uv.x-.5),abs(uv.y-.5))>.496)break;
      float delta=-q.z-zAt(uv);
      if(delta>bias){
        float hi=t;
        for(int k=0;k<6;k++){
          float mid=(lo+hi)*.5;
          vec3 a=eye+mid*ray;
          if(-a.z-zAt(screenAt(a))>bias)hi=mid;
          else lo=mid;
        }
        q=eye+hi*ray;
        uv=screenAt(q);
        float gap=-q.z-zAt(uv);
        float front=1.-smoothstep(.093+.077*stepSize,.411+.292*stepSize,gap);
        float edge=max(abs(uv.x-.5),abs(uv.y-.5));
        float mask=front*(1.-smoothstep(.408,.497,edge))*smoothstep(.11,.31,hi);
        if(mask<.003||surfaceWater(textureLod(beauty,uv,0.).a))break;
        float spread=pond?.016:.042;
        float lod=.175+log2(1.+hi*spread)*(.71+.37*sgRain);
        vec3 bank=textureLod(beauty,uv,min(lod,3.84)).rgb;
        vec3 reflected=min(bank,vec3(3.9))*vec3(.863,.881,.836);
        return mix(base,reflected,power*mask);
      }
      stepSize*=1.476;
    }
    return base;
  }
`
