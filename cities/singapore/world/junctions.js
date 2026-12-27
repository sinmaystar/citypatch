// The stop lines of River Valley Road and Hill Street are nearly 122°
// apart. Use the road axes rather than a rectangular decal. Feather each
// stripe across one screen pixel to keep it stable on shallow approaches.
// LTA GIS data collection v3.3 gives 450 mm edges, 200 mm diagonals.
export const junctionPaint=`
  vec2 job=pavingPoint.xz+vec2(3749.46,1674.76);
  float spread=clamp(length(fwidth(pavingPoint.xz))*.56,.009,.89);
  if(dot(job,job)<1380.){
    vec2 axis=mat2(.9902,.1395,-.6218,.7831)*vec2(17.66,0.);
    vec2 other=vec2(-.6218,.7831)*10.18;
    vec2 normal=normalize(vec2(other.y,-other.x));
    vec2 perp=normalize(vec2(-axis.y,axis.x));
    float a=dot(normal,job),b=dot(perp,job);
    float edgeA=abs(a)-dot(axis,normal);
    float edgeB=abs(b)-dot(other,perp);
    float boxEdge=max(edgeA,edgeB);
    float corners=ribbon(boxEdge,.225,spread);
    vec2 ab=axis+other,ba=axis-other;
    float f=abs(dot(job,normalize(vec2(-ab.y,ab.x))));
    float g=abs(dot(job,normalize(vec2(-ba.y,ba.x))));
    float centre=ribbon(min(f,g),.1,spread);
    float diagonal=centre*(1.-smoothstep(.0,spread+.01,boxEdge));
    float old=smoothstep(.14,.59,boxEdge);
    white*=old;
    yellow=max(yellow*old,max(corners,diagonal));
    // Rows of small white crossing dashes and the short stop lines.
    float ticks=ribbon(mod(a-.38,1.02)-.51,.287,spread);
    float walk=max(ribbon(edgeB-1.26,.089,spread),ribbon(edgeB-4.32,.089,spread));
    float stop=ribbon(edgeB-5.72,.16,spread)*step(.5,sign(a*b));
    white=max(white,max(stop,walk*ticks)*(1.-smoothstep(-.42,.02,edgeA)));
  }
  vec2 commercial=pavingPoint.xz+vec2(3862.,333.);
  if(dot(commercial,commercial)<22000.&&w>5.15){
   float t=dot(commercial,vec2(.529318,-.848424));
   float centreLine=t<57.2?clamp(.542-.00947*t,.0,.615):.0155*(t-57.2);
   float side=dot(commercial,vec2(.848424,.529318))-centreLine;
   if(t> -26.&&t<132.&&abs(side)<7.193){
    // Restricted bus lane along the low-numbered side of Cecil Street.
    float across=side+3.464;
    float keep=1.-smoothstep(.165,.381,abs(across));
    float segments=ribbon(mod(t-1.7,4.678)-2.339,1.19,spread);
    float full=smoothstep(38.413,40.608,t);
    float bus=ribbon(across,.118,spread)*mix(segments,1.,full);
    white*=1.-keep;
    float guides=ribbon(mod(t-1.29,5.461)-2.73,1.266,spread);
    float shortLane=ribbon(side+5.335,.151,spread)*guides*(1.-smoothstep(28.,30.,t));
    vec2 stripe=vec2(t-12.465,side-5.229);
    vec2 extent=vec2(4.426,1.472);
    vec2 bounds=abs(stripe)-extent;
    float frame=max(bounds.x,bounds.y);
    float slashes=ribbon(abs(dot(stripe,vec2(.3156,-.94889))),.091,spread);
    float seam=ribbon(abs(dot(stripe,vec2(.3156,.94889))),.091,spread);
    float crossbars=max(slashes,seam)*(1.-smoothstep(.0,.057+spread,frame));
    float activeBox=1.-smoothstep(.053,.29+spread,frame);
    yellow*=1.-activeBox;
    white*=1.-activeBox;
    float message=0.;
    float y=(t-33.9)*.422;
    float x=side+5.08;
    if(abs(y)<1.4&&abs(x)<1.4&&spread<.51){
     // Open counters in the elongated B, U and S road stencil.
     vec2 p=vec2(x,y*1.19);
     vec2 B=vec2(abs(p.x+.819),abs(abs(p.y)-.466))-vec2(.272,.418);
     vec2 U=vec2(abs(p.x),abs(p.y))-vec2(.279,.901);
     vec2 S=vec2(abs(p.x-.824),abs(abs(p.y)-.452))-vec2(.272,.443);
     float outB=ribbon(max(B.x,B.y),.073,spread);
     float outU=ribbon(max(U.x,U.y),.072,spread)*(1.-step(.861,p.y)*step(U.x,-.04));
     float slit=step(.0,(p.x-.824)*p.y)*step(S.y,-.057);
     float outS=ribbon(max(S.x,S.y),.073,spread)*(1.-slit);
     message=max(max(outS,outU),outB);
    }
    yellow=max(yellow,max(max(bus,shortLane),max(message,max(ribbon(frame,.154,spread),crossbars))));
    float oldSurface=smoothstep(-25.,-10.,t)*(1.-smoothstep(112.,132.,t));
    tint*=mix(1.,1.56+.18*step(.16,abs(across)),oldSurface);
   }
  }
`
