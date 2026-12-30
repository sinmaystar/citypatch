// Inlaid black stone alternates across a narrow ribbon of pale granite.
// Work in metres so the fret survives changes in paving and mesh detail.
export const courtInlay=`
 float fret(vec2 p){
  vec2 span=max(vec2(.0001),fwidth(p));
  float dx=abs(p.x+63.);
  float slope=clamp(p.y-1173.,-12.,7.)*.052;
  float band=dx<6.5?dx-2.32+slope:dx-10.82+slope;
  float u=abs(band);
  float frame=.219-u;
  float t=p.y/.314;
  float x=mod(floor(t),2.)<.5?band:-band;
  float y=(fract(t)-.5)*.314;
  float line=max(abs(y)-.015,x-.104);
  float end=max(abs(y)-.084,abs(x-.105)-.014);
  float halfSpan=.5*max(span.x,span.y);
  float ink=1.-smoothstep(-halfSpan,halfSpan,min(line,end));
  float edge=1.-smoothstep(.012-.5*span.x,.012+.5*span.x,abs(frame));
  float detail=1.-smoothstep(.043,.24,max(span.x,span.y));
  float panel=mix(1.216,1.55-ink*1.34,detail);
  float base=mix(1.,panel,smoothstep(-span.x*.5,span.x*.5,frame));
  return mix(base,.174,edge*min(1.,.024/span.x));
 }

 // The mall and the opposite curb light the polished side of the court.
 float graniteGleam(vec3 toLamp,vec3 reflection,float grain){
  float alignment=max(0.,dot(normalize(toLamp),reflection));
  return pow(alignment,32.+14.*grain)*(1.+sgWet*1.24)
    /(1.+dot(toLamp,toLamp)*.00025);
 }
 vec3 polished(vec3 eye,vec3 n,float grain){
  vec3 r=reflect(-eye,n);
  float fleck=texture2D(relief,site.xz*.894).a;
  float w=graniteGleam(vec3(-115.,421.,1238.)-site,r,fleck);
  float e=graniteGleam(vec3(-21.,418.,1209.)-site,r,fleck);
  float l=graniteGleam(vec3(-144.,418.,1194.)-site,r,fleck);
  vec3 spill=w*vec3(.269,.281,.392)+l*vec3(.111,.144,.127)+e*vec3(.169,.124,.091);
  return sgNight*grain*(.39+.96*fleck)*spill;
 }
`
