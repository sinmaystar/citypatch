import {center,bay,reach} from './yuanshuo.js'
import {cloud,opera,library} from './culture.js'
import {arena} from './grade.js'

export const riverGlimmer=`
  float blur(float d,float width){
    return 1.-smoothstep(width*.35,width,abs(d));
  }
  vec3 across(vec3 color,vec3 wp,vec3 eye,vec2 motion){
    if(abs(eye.x)<.11)return color;
    bool west=eye.x>0.;
    float x=west?${library.x+45}.:${cloud.x-48}.;
    float t=(wp.x-x)/eye.x;
    if(t<1.||t>995.)return color;
    vec2 wave=motion*(12.2+.149*t);
    float z=wp.z-t*eye.z+wave.x*.7;
    float height=wp.y+t*eye.y+wave.y;
    float mask=0.;
    vec3 skin=vec3(0.);
    vec3 warm=vec3(1.,.638,.327);
    float ripple=clamp(.414+.026*wave.x,.073,.58);
    float bank=smoothstep(7.,21.,height-370.+.47*wave.x);
    if(west){
      float k=z+${-library.z}.;
      float y=height-${library.y};
      float width=k/158.;
      float peak=32.8+8.4*width*width;
      float eave=blur(y-peak,1.7);
      float column=blur(fract(k*.063)-.5,.155);
      float wall=1.-blur(k,18.);
      skin=vec3(.06,.124,.155)*sgDay;
      skin+=vec3(.29,.307,.32)*max(column,eave)*sgDay;
      skin+=warm*sgNight*(.052+.24*column+.83*eave);
      skin+=vec3(.173,.095,.048)*sgNight*smoothstep(.31,.62,sin(k+.4*sin(y)));
      mask=(1.-smoothstep(peak,peak+2.,y))*smoothstep(-4.,1.,y)*blur(width,1.19)*max(eave,wall);
    }else if(z< -13400.){
      float k=z+${-cloud.z}.;
      float y=height-${cloud.y};
      float h=45.37+abs(k)*.043;
      float body=smoothstep(.3,1.,max(.0,abs(k+32.)-36.1));
      float link=blur(y-39.,8.);
      float window=blur(fract(y/5.38)-.408,.214);
      float crown=blur(y-h,2.);
      vec3 lamp=mix(vec3(.21,.55,.94),warm,smoothstep(.1,.9,cos(z*.021+sgTime*.046)));
      skin=vec3(.37,.413,.431)*sgDay*(.92-.44*window);
      skin+=lamp*sgNight*(.133+.214*window+.61*crown);
      skin=mix(vec3(.063,.073,.083)+warm*.227*sgNight,skin,smoothstep(6.,8.,y)*body);
      mask=(1.-smoothstep(h,h+2.,y))*smoothstep(-2.,1.,y)*(1.-smoothstep(186.,204.,abs(k-7.)))*max(body,link);
    }else if(z> -12659.){
      float k=z+${-opera.z}.;
      float y=height-${opera.y};
      float h=22.+12.*pow(.5+.5*sin(k*.043-2.1),1.84);
      float lip=blur(y-h,1.5);
      float wall=smoothstep(5.,8.,y);
      vec3 lamp=mix(vec3(.32,.37,.88),warm,.5+.5*sin(z*.0419+.018*sgTime+.067*height));
      skin=mix(vec3(.061,.103,.12),vec3(.42,.434,.46),wall)*sgDay;
      skin+=mix(warm,lamp,wall)*sgNight*(.15+.13*wall+.67*lip);
      mask=(1.-smoothstep(h,h+2.,y))*smoothstep(-2.,1.,y)*(1.-smoothstep(147.,168.,abs(k-19.)));
    }else{
      t=(wp.x-${arena.x-149}.)/eye.x;
      float k=wp.z-eye.z*t+${-arena.z}.+wave.x;
      float y=wp.y+eye.y*t-${arena.y}+wave.y;
      float w=k/168.;
      float h=57.-11.*w*w+2.*cos(k*.18);
      vec3 petals=mix(vec3(.093,.27,1.),vec3(.91,.037,.124),.5+.5*cos(.068*k+.14*sgTime+.063*y));
      skin=vec3(.417,.452,.479)*sgDay+petals*sgNight*.431;
      mask=(1.-smoothstep(h,h+2.,y))*smoothstep(31.,54.,y)*blur(w,1.08);
    }
    return mix(color,skin,ripple*bank*mask*(1.-smoothstep(664.,995.,t)));
  }

  vec3 lakeReflection(vec3 color,vec3 wp,vec3 eye,vec2 motion){
    if(eye.y<=0.)return color;
    vec2 travel=vec2(.047,.016)*sgTime;
    vec2 ripples=texture2D(xaCurrent,wp.xz*.028+travel,-3.1).rg-.5;
    vec2 swell=texture2D(xaCurrent,wp.zx*.012-travel*.37,-2.6).gr-.5;
    motion+=ripples*.61+swell*.81;
    color=across(color,wp,eye,motion);
    vec2 axis=vec2(${Math.cos(center.angle)},${Math.sin(center.angle)});
    vec2 normal=vec2(-axis.y,axis.x);
    float cosine=dot(eye.xz,normal);
    if(abs(cosine)<.13)return color;
    vec2 rel=wp.xz-vec2(${center.x}.,${center.z});
    float t=(dot(rel,normal)-sign(cosine)*17.69)/cosine;
    if(t<1.||t>946.)return color;
    vec2 wave=motion*(8.4+.101*t);
    float parallax=dot(eye.xz,axis)/cosine;
    float along=dot(rel-t*eye.xz,axis)+wave.x*.43;
    float u=abs(along);
    if(u>${reach+5}.)return color;
    float y=wp.y+eye.y*t+wave.y-375.45;
    float axisT=t+17.69/abs(cosine);
    float k=abs(abs(along-sign(cosine)*17.69*parallax)-${bay}.);
    float j=wp.y+eye.y*axisT+wave.y-375.45;
    float b=clamp((${reach}.-u)/${reach-bay}.,0.,1.);
    float p=u/${bay}.;
    float cord=u<${bay}.?7.56+77.52*p*p:4.18+80.9*b*(.51+.49*b);
    float hanger=blur(fract(u*.114)-.5,.121);
    float line=blur(y-cord,2.12)+.382*hanger*step(y,cord)*step(0.,y);
    float spread=17.69*(1.-smoothstep(2.,92.,j));
    float tower=blur(k-abs(parallax)*spread,7.32)*(1.-smoothstep(87.,111.,j));
    float deck=blur(y+.4,2.87);
    float mask=max(deck,max(line,tower))*smoothstep(-6.,-2.,y);
    float trim=blur(y-.14,1.73);
    vec3 paint=vec3(.214,.248,.275)*sgDay;
    paint+=vec3(1.,.694,.36)*sgNight*(.45*tower+.283*line);
    paint+=vec3(.232,.46,.92)*sgNight*trim;
    return mix(color,paint,clamp(.493+.04*wave.x,.17,.64)*mask*(1.-smoothstep(601.,946.,t)));
  }
`
