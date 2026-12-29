import {lettering} from './signs.js'
import {arena} from './grade.js'
import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'

export const M={
  stone:paint(0xccc7bd,.19,1,.09),edge:paint(0xaaaba6,.15,1,.13),
  slate:paint(0x7f817e,.17,1,.07),dark:paint(0x48494b,.12,1),
  white:paint(0xeaeae3,.54,0,.36),alu:paint(0xbdc1be,.26,0,.4),
  stainless:paint(0xb9babe,.24,0,.73),steel:paint(0x616262,.14,0,.32),
  concrete:paint(0xbbbab5,.24,0,.1),charcoal:paint(0x292932,.11),
  glass:paint(0x364654,.39,2,.78),champagne:paint(0xb99561,.43,0,.5),
  light:paint(0xffecd1,3.2),flood:paint(0xf4fbff,6.5),
  lawn:paint(0x667a40,.18,3),field:paint(0xffffff,.55,4,.06),
  membrane:paint(0xd6d9d8,.29,5,.26),
  blade:paint(0xd9dddd,.86,6,.34),screen:paint(0xd7d8d6,.89,7,.32),
  seats:paint(0xdbaa50,.31,8,.07),riser:paint(0x826039,.31,8,.03),
  nets:paint(0xf8f8f1,.55,9),panel:paint(0x354454,.83,10,.36),
  steps:paint(0x9c9d9d,.21,12,.12),tread:paint(0xa6a6a1,.26,13,.11),
  door:paint(0x4b5458,.4,11,.25),gold:paint(0xf0ab32,.52,0,.18)
}

const ground=`
  float stroke(float d,float w,float aa){
    float extent=max(w,aa);
    float alpha=clamp(w/extent,.32,1.);
    return alpha*(1.-smoothstep(extent-.82*aa,extent+.82*aa,abs(d)));
  }
  float penalty(vec2 p,vec2 box){
    vec2 d=p-box;
    return max(d.x,d.y);
  }
  vec3 turf(vec2 p,float grain){
    float aa=clamp(length(fwidth(p))*.33,.002,.3);
    vec2 h=abs(p),end=vec2(h.x,max(0.,h.y-42.195));
    float r=length(end)-36.5;
    bool home=p.x< -36.5&&h.y<59.;
    vec3 color;
    if(r<-.14){
      float cut=smoothstep(-.032,.032,sin(p.y*.53856));
      color=mix(vec3(.074,.201,.036),vec3(.098,.254,.05),cut);
      vec2 goal=vec2(h.x,52.5-h.y);
      float arc=abs(length(goal-vec2(0.,11.))-9.15);
      float chalk=min(min(abs(h.x-34.),abs(goal.y)),h.y);
      chalk=min(chalk,abs(length(p)-9.15));
      chalk=min(chalk,abs(penalty(goal,vec2(20.16,16.5))));
      chalk=min(chalk,abs(penalty(goal,vec2(9.16,5.5))));
      if(goal.y>16.5)chalk=min(chalk,arc);
      if(max(h.x-34.,-goal.y)>0.)chalk=5.;
      else chalk=min(chalk,abs(length(goal-vec2(34.,0.))-1.));
      chalk=min(chalk,min(length(p),length(goal-vec2(0.,11.)))-.061);
      color=mix(color,vec3(.86,.875,.792),stroke(chalk,.061,aa));
    }else if(r<12.34||home&&h.x<49.7){
      color=vec3(.414,.095,.063);
      float d=r-1.22*clamp(floor(r/1.22+.5),0.,9.);
      if(home){
        float straight=h.x-36.5;
        d=min(abs(d),abs(straight-1.22*clamp(floor(straight/1.22+.5),0.,10.)));
        if(straight<12.2)d=min(d,abs(h.y-50.));
      }
      if(h.y<42.195&&r<11.){
        d=min(abs(d),abs(p.y-36.5));
        if(p.x>0.)d=min(d,abs(p.y+33.-floor(r/1.22)*.72));
      }
      color=mix(color,vec3(.86,.855,.761),stroke(d,.039,aa));
      if(r<.14)color=vec3(.79);
    }else{
      color=mix(vec3(.103,.203,.131),vec3(.088,.116,.113),smoothstep(13.,16.,r));
    }
    return color*clamp(1.+grain*1.6,.54,1.54);
  }
`

const finish=`
  vec3 printSign(float n,vec2 p){
    vec2 cell=vec2(mod(n,2.),floor(n*.5));
    return texture2D(cbSigns,(cell+clamp(vec2(p.x,1.-p.y),.031,.969))*vec2(.5,.125)).rgb;
  }
  vec2 sunInArena(vec3 q){
    float r=length(q.xz/vec2(154.,164.));
    if(r>1.27||q.y>53.)return vec2(1.);
    vec2 ray=q.xz+sgLightDir.xz*(57.-q.y)/max(.16,sgLightDir.y);
    float skylight=1.-smoothstep(.93,1.05,length(ray/vec2(75.,102.)));
    float inside=(1.-smoothstep(.91,1.08,r))*(1.-smoothstep(40.,53.,q.y));
    float hit=inside*(1.-skylight);
    float bowl=smoothstep(.36,.95,r);
    return vec2(1.-.94*hit,1.-inside*(.17+.49*bowl));
  }
  float hashStone(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float joint(float n,float halfWidth){
    float aa=max(.001,fwidth(n)*.65);
    float edge=.5-abs(fract(n)-.5);
    return (1.-smoothstep(halfWidth-aa,halfWidth+aa,edge))*(1.-smoothstep(.14,.64,aa));
  }
`
const varying=`
  varying vec3 site,skin;
  varying vec2 panel;
  varying vec4 shade,coat;
`
const cache=new WeakMap()

export function material(uniforms){
  if(cache.has(uniforms))return cache.get(uniforms)
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
  const grit=plate('rock'),weathering=plate('asphalt')
  mat.customProgramCacheKey=()=> 'xian_chanba'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{cbGrit:{value:grit},cbGrain:{value:weathering},cbSigns:{value:lettering()}})
    s.vertexShader=varying+'attribute vec4 pigment,inlay;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        site=position; skin=normalMatrix*normal; panel=uv;
        shade=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
        coat=inlay*vec4(1.,.05,1./255.,1.);
      `)
    s.fragmentShader=atmosphereFields+varying+ground+'uniform sampler2D cbGrit,cbGrain,cbSigns;\n'+finish+s.fragmentShader
      .replace('#include <color_fragment>',`
        float id=floor(coat.x+.5);
        vec3 stadiumPoint=site-vec3(${arena.x}.0,${arena.y},${arena.z}.0);
        vec2 roof=(id>=5.&&id<=7.)?vec2(1.):sunInArena(stadiumPoint);
        vec3 face=abs(cross(dFdx(site),dFdy(site)));
        vec2 p=face.y>max(face.x,face.z)?site.xz:face.x>face.z?site.zy:site.xy;
        vec3 tint=shade.rgb;
        float gloss=coat.z;
        vec3 grain=texture2D(cbGrit,p*.386).rgb-.5;
        float fleck=texture2D(cbGrain,p*.43).b-.5;
        float stain=texture2D(cbGrit,p*.046).b-.5;
        float fine=grain.b+.61*fleck;
        vec3 lamp=vec3(1.,.81,.64);
        float light=coat.y;
        if(id==0.){
          tint*=1.+.153*grain.b+.192*stain;
        }else if(id==1.){
          vec2 grid=p*vec2(.84,1.68);
          grid.x+=floor(grid.y)*.5;
          float tone=hashStone(floor(grid));
          float jointMask=max(joint(grid.x,.004),joint(grid.y,.008));
          tint*=clamp(.941+.108*tone+.68*fine+.34*stain-.33*jointMask,.38,1.47);
          gloss+=sgWet*.49;
        }else if(id==2.){
          float seam=max(joint(panel.x,.013),joint(panel.y,.025));
          tint*=1.-.53*seam;
          light*=.37+.69*hashStone(floor(panel));
        }else if(id==3.){
          tint*=clamp(.99+1.57*fine+1.96*stain,.31,1.63);
        }else if(id==4.){
          tint=turf(panel,fine+.64*stain);
          lamp=vec3(.91,.96,1.);
        }else if(id==5.){
          float seam=max(joint(panel.x*7.,.011),joint(panel.y*4.,.004));
          tint*=1.-.18*seam+.037*grain.b+.06*stain;
        }else if(id==6.||id==7.){
          float blade=panel.y*20.;
          float jointMask=joint(panel.x*14.,.01);
          float end=abs(2.*fract(blade)-1.);
          float slot=smoothstep(.73,.92,end)*(1.-smoothstep(.08,.55,fwidth(blade)));
          vec3 pearl=mix(vec3(.82,.855,1.),vec3(.82,1.,.87),smoothstep(.35,.83,panel.y));
          float sheen=sin(15.7*panel.y+1.93*cos(6.283*panel.x));
          float bias=.88+.105*fract(blade);
          float lip=.68+.32*smoothstep(.018,.38,abs(sin(3.14159*panel.x)));
          tint*=pearl*(bias+.056*sheen-.16*jointMask-.24*slot)*lip;
          if(id==7.)tint*=.86-.25*slot;
          float exterior=smoothstep(-.13,.18,dot(normalize(cameraPosition-site).xz,normalize(stadiumPoint.xz)));
          tint*=mix(.39,1.,exterior);
          float wave=cos(.8976*panel.x+2.63*panel.y+.14*sgTime);
          vec3 band=mix(vec3(.039,.319,1.),vec3(.903,.048,.132),smoothstep(-.77,.63,wave));
          float ribbon=exp(-24.*abs(panel.y-.46-.188*sin(1.346*panel.x+.143*sgTime)));
          lamp=mix(band,vec3(1.,.697,.206),.81*ribbon);
          light*=.83+.27*sheen+.47*ribbon;
        }else if(id==8.){
          float row=floor(panel.y+.01);
          float z=fract(panel.y),x=fract(panel.x);
          float seat=hashStone(floor(panel));
          float seam=joint(panel.x,.046);
          float accent=.43*smoothstep(.84,.96,seat);
          if(row>=64.){
            float a=fract((floor(panel.x)+.5)/756.+.5);
            vec2 q=vec2((a-.5)*1.51+.5,(row-64.)/21.);
            accent=max(accent,printSign(9.,q).r);
          }
          tint=mix(tint,vec3(.098,.167,.235),accent);
          tint*=(.69+.38*seat+.17*z-.58*seam)*(1.-.37*smoothstep(.27,.49,abs(x-.5))*(1.-z));
          lamp=vec3(1.,.95,.87);
        }else if(id==9.){
          float w=max(joint(panel.x,.03),joint(panel.y,.03));
          if(w<.07)discard;
          tint*=.8+.2*w;
        }else if(id==10.){
          vec2 q=panel*2.-1.;
          light=1.23;
          float dots=max(joint(panel.x*80.,.1),joint(panel.y*45.,.12));
          tint=mix(vec3(.026,.102,.34),vec3(.501,.058,.082),smoothstep(-.5,.5,q.x));
          vec2 word=vec2(panel.x,q.y*1.1+.5);
          float mask=printSign(0.,word).r;
          tint=mix(tint,vec3(1.),mask);
          lamp=vec3(.92,.99,1.);
          if(abs(q.y)>.78)tint=mix(tint,vec3(.96,.56,.15),.42);
          tint*=1.-.37*dots;
        }else if(id==11.){
          float frame=max(joint(panel.x,.031),joint(panel.y,.043));
          tint=mix(tint,vec3(.32),frame);
          light*=.59+.19*hashStone(floor(panel));
        }else if(id==12.){
          float stepMask=joint(panel.x*48.,.09);
          tint*=.96-.23*stepMask-.14*joint(panel.x*3.,.012);
        }else if(id==13.){
          tint*=.945+.45*fine+.28*stain;
        }else if(id>=40.){
          tint=printSign(id-40.,panel);
          tint*=tint;
        }
        if(length(stadiumPoint.xz)<193.&&stadiumPoint.y<10.){
          float t=atan(stadiumPoint.z,stadiumPoint.x)*4.45634;
          float d=abs(fract(t)-.5);
          float r=length(stadiumPoint.xz/vec2(150.,158.));
          float wash=exp(-4.9*d-8.6*abs(r-1.));
          light+=.39*wash;
          lamp=mix(lamp,vec3(.5,.71,1.),wash);
        }
        diffuseColor.rgb=tint*shade.a*(1.-.155*sgWet);
        totalEmissiveRadiance=lamp*tint*light*shade.a*mix(.025,1.,sgNight);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(dot(skin,skin)>.1)normal=normalize(skin)*(dot(skin,normal)<0.?-1.:1.);
        if(id==13.){
          float t=smoothstep(34.,138.,length(vViewPosition));
          normal=normalize(mix(normal,mat3(viewMatrix)*vec3(0.,1.,0.),t));
        }
        if(id==1.||id==3.||id==4.)normal=normalize(normal+mat3(viewMatrix)*vec3(grain.x,0.,grain.y)*.43);
      `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=roof.x;
        reflectedLight.indirectDiffuse*=roof.y;
      `).replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        float glint=pow(max(0.,dot(normal,normalize(mat3(viewMatrix)*sgLightDir+eye))),17.+78.*gloss);
        float rime=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
        vec3 reflected=reflect(-eye,normal)*mat3(viewMatrix);
        vec3 sky=mix(sgAir,sgZenith,smoothstep(.0,.92,reflected.y));
        if(id==2.){
          float visible=smoothstep(-.13,.12,reflected.y);
          outgoingLight+=sky*(.12+.53*rime)*visible;
        }
        outgoingLight+=gloss*(.34*glint*sgDirect*sgSunTint*roof.x+.18*rime*sky)*shade.a;
        #include <opaque_fragment>
      `)
  }
  cache.set(uniforms,mat)
  return mat
}
