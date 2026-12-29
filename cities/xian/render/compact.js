// Reconstruct coverage in a single pass for the unmultisampled target.
// A minority corner on a diagonal wants its neighbours along the edge,
// whereas a narrow sign stroke with opposite edges should stay sharp.
export const resolveEdges=`
  float printLuma(vec3 c){
    return sqrt(clamp(dot(c,vec3(.2126,.7152,.0722)),0.,1.));
  }
  vec3 resolveEdges(vec3 center){
    vec2 stepX=vec2(1./dims.x,0.),stepY=vec2(0.,1./dims.y);
    float c=printLuma(center);
    vec4 near=vec4(
      printLuma(textureLod(beauty,coord-stepX,0.).rgb),
      printLuma(textureLod(beauty,coord+stepX,0.).rgb),
      printLuma(textureLod(beauty,coord-stepY,0.).rgb),
      printLuma(textureLod(beauty,coord+stepY,0.).rgb)
    );
    float high=max(c,max(max(near.x,near.y),max(near.z,near.w)));
    float low=min(c,min(min(near.x,near.y),min(near.z,near.w)));
    float range=high-low;
    if(range<.018+high*.105)return center;
    vec2 normal=near.yw-near.xz;
    vec2 tangent=vec2(-normal.y,normal.x);
    float strength=length(tangent);
    if(strength<range*.46)return center;
    vec2 offset=(tangent/strength)*.822/dims;
    vec3 a=textureLod(beauty,coord-offset,0.).rgb;
    vec3 b=textureLod(beauty,coord+offset,0.).rgb;
    vec3 side=.5*(a+b);
    float change=abs(printLuma(side)-c);
    float blend=smoothstep(.08,.48,change/range)*.63;
    return mix(center,side,blend*(1.-smoothstep(.78,1.1,change/range)));
  }
`

export const compactLighting=`
  float contact(vec3 eye,vec3 normal,vec2 stepUV){
    vec3 v=viewPoint(coord+stepUV)-eye;
    float dd=dot(v,v);
    float up=dot(v,normal)*inversesqrt(dd+.0001);
    return max(0.,up-.086)*(1.-smoothstep(.059,.766,dd));
  }
  vec4 incidentLight(float z){
    vec3 eye=beam(coord)*z;
    vec3 normal=eyeNormal(coord,eye);
    vec3 light=vec3(0.);
    if(sgNight>.002){
      vec3 p=mat3(world)*eye+world[3].xyz;
      light=lampLight(p,mat3(world)*normal)*sgNight;
    }
    float ao=0.;
    if(z<55.){
      float spread=clamp(floor(.286*focal/z+.5),2.,12.);
      vec2 u=vec2(spread,0.)/dims,v=vec2(0.,spread)/dims;
      vec2 a=vec2(1.,1.)/dims,b=vec2(-1.,1.)/dims;
      ao=contact(eye,normal,u)+contact(eye,normal,-u)
        +contact(eye,normal,v)+contact(eye,normal,-v)
        +contact(eye,normal,a)+contact(eye,normal,-a)
        +contact(eye,normal,b)+contact(eye,normal,-b);
      ao*=.099*(1.-smoothstep(22.,55.,z));
    }
    return vec4(light,ao);
  }
`
