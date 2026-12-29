// A pavilion is mostly gaps. Clip the projected gallery to its four diagonal
// faces as well as its axial bounds. Each has three bays, one lamp per bay.
export const diagonal=`
  if(hall.w<0.){
    mat2 turn=mat2(.707107,.707107,-.707107,.707107);
    vec2 delta=turn*offset;
    vec2 path=turn*dir;
    vec2 rc=sign(path)/max(abs(path),vec2(.0001));
    vec2 p0=(delta-plot.zw)*rc,p1=(delta+plot.zw)*rc;
    vec2 nearD=min(p0,p1),farD=max(p0,p1);
    float d=max(nearD.x,nearD.y);
    float end=min(min(exitAt.x,exitAt.y),min(farD.x,farD.y));
    if(max(dist,d)>end||d>hit)continue;
    if(d>dist){
      dist=d;
      y=water.y+dist*ray.y-hall.x;
      vec2 tang=dist*path-delta;
      u=nearD.x>nearD.y?tang.y:tang.x;
    }
  }
`

export const galleryImage=`
  if(towers<0.||towers==1.){
    float oct=towers<0.?1.:0.;
    float pitch=mix(4.93,.828427*halfSpan/3.,oct);
    float u=fract(panel/pitch+.5)-.5;
    float column=smoothstep(.387,.474,abs(u));
    float amber=exp(-u*u*67.-2.63*(h-4.11)*(h-4.11));
    float bays=mix(.116,.298,shimmer);
    vec3 lamp=vec3(.913,.426,.108);
    float rail=exp(-29.*(h-.9)*(h-.9));
    vec3 shade=mix(.62*color,vec3(.093,.023,.017),column);
    shade+=vec3(.047,.022,.013)*rail;
    vec3 base=mix(color*.69,vec3(.091,.067,.044),max(1.-oct,column));
    base=mix(base,vec3(.147,.109,.076),step(-.48,h));
    shade=mix(shade,base,foundation);
    shade=mix(shade,vec3(.024,.024,.028),smoothstep(4.03,5.34,h));
    vec3 lit=lamp*(amber*1.936+edgeLight*.191+crest*bays);
    lit+=lamp*column*.189*(1.-smoothstep(4.31,5.08,h))*(1.-foundation);
    tower=shade+lit*sgNight;
  }
`
