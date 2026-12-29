// Analytic underwater stripes and specular highlights make lane lines
// stable at a distance without putting the coarse terrain over the pool.
export const caustics=`
  vec3 poolLight(vec2 uv,vec3 view,vec3 detail){
    float t=sgTime;
    vec2 wave=vec2(sin(dot(uv,vec2(1.4,2.1))+1.27*t),
                   sin(dot(uv,vec2(3.1,-1.1))-.91*t));
    wave+=vec2(cos(uv.y*6.4+.73*t),cos(uv.x*7.7-2.4*t))*.58;
    wave+=.42*detail.xy;
    vec2 slope=.016*wave;
    mat2 local=mat2(.991168,-.132608,.132608,.991168);
    vec2 ray=local*view.xz;
    float up=max(.05,view.y);
    float refraction=.744*inversesqrt(1.-.554*(1.-up*up));
    float depth=uv.x<17.?2.5:5.5;
    vec2 p=uv+depth*(-refraction*ray+.043*wave);
    vec3 clear=vec3(.011,.455,.641);
    if(uv.x<17.){
      float lane=2.5*(fract((p.y+12.5)*.4)-.5);
      float end=abs(abs(p.x+11.)-23.);
      float dist=min(abs(lane),max(end,abs(lane)-.37));
      float stripe=stroke(dist,.115,clamp(length(fwidth(uv))*.51,.02,.65));
      clear*=1.-.76*stripe*(1.-smoothstep(12.,13.,abs(p.y)));
    }
    vec2 sparkle=sin(uv*3.44+wave*.79+t*.34);
    clear*=.934+.087*detail.y+.162*pow(max(.0,1.-abs(sparkle.x+sparkle.y)),6.);
    float glint=pow(1.-up,3.);
    vec2 mirror=uv+(ray+2.*slope)*24./max(.11,up-dot(slope,ray));
    vec2 lamp=abs(fract(mirror*vec2(.08333,.1031))-.5);
    float light=1.-smoothstep(.032,.08,max(lamp.x*.37,lamp.y));
    float far=smoothstep(12.,54.,abs(mirror.y));
    vec3 hall=mix(vec3(.21,.268,.28),vec3(.08,.293,.449),far);
    return mix(clear,hall,.131+.63*glint)+vec3(.79,.96,1.)*light*(.37+.24*glint)*(1.-far);
  }
`
