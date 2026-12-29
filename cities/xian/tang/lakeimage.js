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

  if(towers==5.){
    float tier2=step(7.21,h),tier3=step(15.49,h);
    float above=h-tier2*7.21-tier3*8.28;
    float pitch=4.793-.861*tier2-.911*tier3;
    float bay=abs(fract(panel/pitch)-.5);
    float crest=5.89-1.54*tier3;
    float post=smoothstep(.373,.472,bay);
    float frame=max(smoothstep(.78,1.04,above)*(1.-smoothstep(3.71,4.11,above)),tier3*.71);
    float lattice=.7+.186*cos(panel*6.3);
    float ledge=smoothstep(.07,.31,above)*(1.-smoothstep(.88,1.12,above));
    vec3 top=vec3(.019,.023,.028);
    vec3 frameWood=mix(vec3(.152,.044,.027),vec3(.34,.232,.137),frame*lattice*(1.-post));
    vec3 red=vec3(.916,.147,.038);
    vec3 lamp=vec3(1.,.411,.082);
    vec3 shade=mix(frameWood,top,smoothstep(crest-.48,crest,above));
    float rim=exp(-19.*pow(abs(above-crest+.161),2.));
    float pearl=exp(-bay*bay*103.-5.1*pow(abs(above-3.31),2.));
    vec3 lit=mix(red,lamp,tier2)*pearl*(1.-tier3)*1.386;
    lit+=lamp*(rim*.731+frame*(1.-post)*lattice*.421+ledge*.173+post*.124);
    vec3 wall=shade+lit*sgNight;
    tower=mix(wall,color*.81+vec3(.023,.011,.007)*step(-3.,h),foundation);
  }
`
