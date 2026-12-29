import {Vector4} from 'three'

// Across a shallow bend there are two straight runs of five arches. Solve
// for the nearer side, then project the stone intrados, spandrel and coping.
export function profiles(points){
  const legs=[]
  for(const i of [0,10]){
    const [x,z,y]=points[i],[a,b,h]=points[5]
    legs.push(new Vector4(x,z,a-x,b-z),new Vector4(y,h-y,1/Math.hypot(a-x,b-z),0))
  }
  return {value:legs}
}

export const arches=`
  uniform vec4 tgBridge[4];
  vec3 bridgeImage(vec3 source,vec3 water,vec3 ray,float shimmer){
    if(water.x<3012.||water.x>3538.||water.z<6060.||water.z>6685.||ray.y>.58)return source;
    float distance=361.,inside=-1.,u=0.,cap=0.,rib=0.;
    for(int i=0;i<4;i+=2){
      vec4 leg=tgBridge[i],rise=tgBridge[i+1];
      vec2 axis=leg.zw*rise.z,normal=vec2(-axis.y,axis.x);
      vec2 delta=leg.xy-water.xz;
      float k=dot(normal,ray.xz),v=dot(normal,delta);
      if(k*v<0.||abs(k)<.006)continue;
      float t=max(0.,(abs(v)-1.937)/abs(k));
      if(t>=distance)continue;
      float x=dot(t*ray.xz-delta,axis)*rise.z;
      if(x<0.||x>1.)continue;
      float y=water.y+t*ray.y;
      float d=1.-x;
      float top=rise.x+rise.y*(1.-d*d);
      if(y>top+1.271)continue;
      float z=abs(fract(x*5.)-.5)/.418;
      float spring=tgAtlas.w-.127;
      float high=max(.22,top-.661-spring);
      float shape=high*sqrt(max(0.,1.-z*z));
      float h=y-spring-shape;
      if(h<0.)continue;
      inside=h;
      rib=z;
      u=x*5.;
      cap=y-top;
      distance=t;
    }
    if(inside<0.)return source;
    float slit=1.-smoothstep(.017,.089,abs(cap-.94));
    float baluster=1.-smoothstep(.117,.224,abs(fract(u*6.+.5)-.5));
    float wall=max(max(slit,baluster),1.-smoothstep(.05,.213,cap));
    float trim=exp(-38.*(inside-.241)*(inside-.241))*(1.-smoothstep(.97,1.1,rib));
    float curb=exp(-37.*(cap+.17)*(cap+.17));
    vec3 lit=vec3(.64,.298,.074)*(.076+.541*trim+.306*curb);
    vec3 stone=vec3(.173,.148,.126)*(.67+.38*shimmer);
    vec3 result=mix(stone,lit,sgNight);
    float weight=(1.-smoothstep(127.,361.,distance))*wall*(.32+.389*shimmer);
    return mix(source,result,weight);
  }
`
