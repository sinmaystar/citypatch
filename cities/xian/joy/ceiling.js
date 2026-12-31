export const ceiling=`
 float jelly(vec2 p,float t){
  float cap=length(vec2(p.x,p.y*1.4));
  float dome=(1.-smoothstep(.98,1.,cap))*smoothstep(-.21,-.12,p.y);
  float rim=exp(-97.*abs(cap-.98))*smoothstep(-.18,.02,p.y);
  float fan=cos(9.*atan(p.x,abs(p.y)+.035)+.29*sin(7.*p.y+t));
  float thread=(.051+.53*pow(.5+.5*sin(29.*p.x+1.36*sin(p.y*6.+t)),7.));
  float tail=smoothstep(-2.,-.69,p.y)*(1.-smoothstep(-.13,-.02,p.y));
  tail*=thread*(1.-smoothstep(.45,.79,abs(p.x+.082*sin(p.y*5.+t))));
  return (.315+.143*fan)*dome+rim*.77+tail;
 }
 vec3 marine(vec2 p){
  float t=sgTime*.283;
  float ray=pow(.5+.5*cos(4.31*p.x+p.y*1.29+sin(p.x*1.45+p.y*.2+t)),4.);
  vec3 colour=mix(vec3(.036,.041,.19),vec3(.037,.494,.642),smoothstep(-1.,1.19,p.y+.34*ray));
  vec2 u=vec2(p.x*1.81+t*.36,p.y*2.46);
  float id=floor(u.x*.2);
  float shift=sin(id*16.+t);
  u.x=mod(u.x,5.)-2.5+shift*.265;
  u.y+=.56*shift-.24;
  float bell=jelly(u*(1.32+.26*sin(4.5*id)),t*3.+id);
  vec2 plankton=p*vec2(19.,11.)+vec2(t,-t);
  float star=step(.94,cell(floor(plankton)))*exp(-71.*dot(fract(plankton)-.5,fract(plankton)-.5));
  return colour+vec3(.88,.58,.84)*(bell+star)*1.23;
 }
 vec3 lantern(vec2 uv){
  float time=sgTime*.217;
  float u=uv.x*.036+uv.y*.053;
  float shift=sin(7.*u-time*.67);
  float silk=cos(12.*(uv.y*.069+shift*.27)-time);
  float wave=pow(.5+.5*cos(8.*u+1.21*silk-time),4.);
  return mix(vec3(.042,.125,.442),vec3(.571,.074,.212),.5+.5*shift)
    +pow(wave,3.)*vec3(.117,.241,.436)+wave*.24;
 }
`
