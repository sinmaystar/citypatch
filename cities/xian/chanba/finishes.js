import {lettering} from './signs.js'
import {caustics} from './caustics.js'
import {waterGarden,breeze,cycleLane} from './riparian-shader.js'
import {cladding} from './culture-shader.js'
import {spectrum} from './spectrum.js'
import {arena,gym,pool,tower} from './grade.js'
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
  glass:paint(0x364654,.52,2,.78),champagne:paint(0xb99561,.43,0,.5),
  light:paint(0xffecd1,3.2),flood:paint(0xf4fbff,6.5),
  cycle:paint(0x9c5646,.18,34,.17),lawn:paint(0x4b602e,.17,3),field:paint(0xffffff,.55,4,.06),
  membrane:paint(0xbfc6c1,.26,5,.24),
  blade:paint(0xd9dddd,.86,6,.34),screen:paint(0xd7d8d6,.89,7,.32),
  seats:paint(0xdbaa50,.31,8,.07),riser:paint(0x826039,.31,8,.03),
  nets:paint(0xf8f8f1,.55,9),panel:paint(0x354454,.83,10,.36),
  steps:paint(0x9c9d9d,.21,12,.12),tread:paint(0xa6a6a1,.26,13,.11),
  maple:paint(0xb59872,.71,14,.22),ribbon:paint(0xc9dbfa,1.57,15),
  blue:paint(0x4888b2,.87,8,.07),azure:paint(0x4d9ac8,.91,8,.05),
  roof:paint(0x8e989e,.18,24,.48),stripe:paint(0xcbcecd,4.42,25,.56),
  rafter:paint(0xb1bcc2,1.18,26,.36),shutter:paint(0x484e51,.36,27,.21),
  hedge:paint(0x618237,.18,28),practice:paint(0x638448,.27,22,0,2),rose:paint(0xb7b4af,.31,20,.09,3),splash:paint(0x507d93,.19,21,0,3),
  procession:paint(0xb5afa6,.18,37,.14,2),
  track:paint(0x8a5046,.19,1),path:paint(0xd9c29e,.16,1),wood:paint(0x935839,.17),
  water:paint(0xffffff,.93,17,.47),tile:paint(0xd2d4d1,.72,18,.12),
  rope:paint(0xffffff,.77,19,.28),silver:paint(0xe7e9ea,.82,16,.46),door:paint(0x4b5458,.4,11,.25),gold:paint(0xf0ab32,.52,0,.18)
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
    return texture2D(cbSigns,(cell+clamp(vec2(p.x,1.-p.y),.031,.969))*vec2(.5,.0625)).rgb;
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
    s.vertexShader=varying+'uniform float sgTime; attribute vec4 pigment,inlay;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        ${breeze}
        site=position; skin=normalMatrix*normal; panel=uv;
        shade=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
        coat=inlay*vec4(1.,.05,1./255.,1.);
      `).replace('#include <project_vertex>',`
        #include <project_vertex>
        // Preserve the order of the applied paving and inlaid stone as
        // distance grows and the depth buffer loses centimetre precision.
        gl_Position.z-=inlay.w*1.36e-7*gl_Position.w;
      `)
    s.fragmentShader=atmosphereFields+varying+ground+'uniform sampler2D cbGrit,cbGrain,cbSigns;\n'+finish+caustics+spectrum+cycleLane+s.fragmentShader
      .replace('#include <color_fragment>',`
        float id=floor(coat.x+.5);
        vec3 stadiumPoint=site-vec3(${arena.x}.0,${arena.y},${arena.z}.0);
        vec2 roof=(id>=5.&&id<=7.)?vec2(1.):sunInArena(stadiumPoint);
        vec3 gymPoint=site-vec3(${gym.x}.0,${gym.y}.0,${gym.z}.0);
        if(gymPoint.y<28.){
          float hall=1.-smoothstep(67.,86.,length(gymPoint.xz));
          roof*=vec2(1.-hall,1.-.33*hall);
        }
        vec3 poolPoint=site-vec3(${pool.x},${pool.y},${pool.z});
        if(poolPoint.y<22.){
          vec2 q=abs(mat2(.991168,-.132608,.132608,.991168)*poolPoint.xz);
          float under=1.-smoothstep(-6.,3.,max(q.x-80.,q.y-55.));
          roof*=vec2(1.-under,1.-.193*under);
        }
        vec3 towerPt=site-vec3(${tower.x},${tower.y},${tower.z});
        if(length(towerPt.xz)<33.&&towerPt.y<80.&&id!=24.&&id!=25.&&id!=26.){
          vec2 q=abs(mat2(.785,-.619,.619,.785)*towerPt.xz);
          float bandIndex=clamp(floor((towerPt.y-6.15)/11.26),0.,6.);
          float inside=1.-smoothstep(-1.,3.,max(q.x,q.y)-(16.16-bandIndex*.992));
          roof*=vec2(1.-.94*inside,1.-.29*inside);
        }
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
          vec2 grass=texture2D(cbGrit,p*.012).rg-.5;
          tint+=vec3(.054,.032,.009)*(grass.r+.57*sin(p.y*.37+p.x*.117));
          tint*=clamp(.98+1.19*fine+1.51*stain+.88*grass.g,.35,1.46);
        }else if(id==4.){
          tint=turf(panel,fine+.64*stain);
          lamp=vec3(.91,.96,1.);
        }else if(id==5.){
          float seam=max(joint(panel.x*7.,.011),joint(panel.y*4.,.004));
          float hue=.93+.104*hashStone(floor(panel*vec2(.93,1.6)));
          tint*=hue-.26*seam+.082*grain.b+.13*stain;
        }else if(id==6.||id==7.){
          float blade=panel.y*20.;
          float jointMask=joint(panel.x*14.,.01);
          float end=abs(2.*fract(blade)-1.);
          float slot=smoothstep(.73,.92,end)*(1.-smoothstep(.18,.85,fwidth(blade)));
          vec3 pearl=mix(vec3(.82,.855,1.),vec3(.82,1.,.87),smoothstep(.35,.83,panel.y));
          float sheen=sin(15.7*panel.y+1.93*cos(6.283*panel.x));
          float bias=.88+.105*fract(blade);
          float lip=.68+.32*smoothstep(.018,.38,abs(sin(3.14159*panel.x)));
          tint*=pearl*(bias+.056*sheen-.16*jointMask-.24*slot)*lip;
          if(id==7.)tint*=.935-.37*slot;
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
        }else if(id==10.||id==36.){
          vec2 q=panel*2.-1.;
          light=1.23;
          float dots=max(joint(panel.x*80.,.1),joint(panel.y*45.,.12));
          tint=mix(vec3(.026,.102,.34),vec3(.501,.058,.082),smoothstep(-.5,.5,q.x));
          vec2 word=vec2(panel.x,q.y*1.1+.5);
          float mask=printSign(id==36.?3.:0.,word).r;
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
          float proximity=1.-smoothstep(33.,118.,length(cameraPosition-site));
          float riser=step(face.y,max(face.x,face.z));
          tint*=.95+.45*fine+.28*stain-.17*riser*proximity;
        }else if(id==14.){
          vec2 slat=panel*vec2(4.71,.586);
          slat.y+=floor(slat.x)*.173;
          float hue=hashStone(floor(slat));
          tint*=.89+.18*hue+.063*grain.b-.29*max(joint(slat.x,.014),joint(slat.y,.003));
          lamp=vec3(.97,.94,.92);
        }else if(id==15.){
          float wave=sin(6.283*(panel.x-.09*sgTime)-2.7*panel.y);
          lamp=mix(vec3(1.,.2,.1),vec3(.1,.64,1.),smoothstep(-.58,.02,wave));
          tint*=lamp;
        }else if(id==16.){
          float seam=joint(panel.x,.013);
          tint*=.973+.033*grain.b-.23*seam;
          lamp=mix(vec3(.38,.61,1.),vec3(1.,.86,.71),smoothstep(.2,.93,panel.y));
        }else if(id==17.){
          tint=poolLight(panel,normalize(cameraPosition-site),grain);
          lamp=vec3(.91,.97,1.);
        }else if(id==18.){
          float seam=max(joint(panel.x/.3,.007),joint(panel.y/.3,.007));
          tint*=.98+.08*grain.b-.48*seam;
          lamp=vec3(.91,.97,1.);
        }else if(id==19.){
          float r=panel.x,edge=joint(r*8.,.039);
          tint*=.981-.31*edge-.16*joint(r,.02);
          lamp=vec3(.91,.97,1.);
        }else if(id==20.){
          float r=length(panel),a=atan(panel.y,panel.x);
          float wave=cos(12.*a)*1.85+.29*cos(24.*a);
          float ring=min(abs(r-33.8+wave),abs(r-43.4+wave));
          float edge=min(ring,min(abs(r-22.4),abs(r-54.2)));
          float line=1.-smoothstep(1.12,1.46,edge);
          float center=1.-smoothstep(12.35,12.61,r);
          vec2 paving=vec2(r*.94,a*17.1887);
          vec2 tile=floor(paving);
          float stone=hashStone(tile);
          vec3 field=mix(vec3(.229,.222,.199),vec3(.41,.384,.36),.29+.37*stone);
          vec3 inset=mix(vec3(.706,.691,.646),vec3(.766,.711,.579),center);
          tint=mix(field,inset,max(line,center));
          float frame=max(joint(paving.x,.013),joint(paving.y,.009));
          tint*=clamp(.94+.48*fine+.39*stain+.09*stone-.39*frame,.45,1.45);
          gloss+=sgWet*.49;
          light+=.22*line;
        }else if(id==21.){
          vec2 q=panel+vec2(.81,-.62)*sin(panel.y*.24);
          float d=min(length(q-vec2(-8.,2.))*.87,length(q-vec2(6.8,-4.)));
          vec3 c=mix(vec3(.027,.093,.139),vec3(.051,.177,.239),smoothstep(.09,.18,cos(.93*d)));
          c=mix(c,vec3(.064,.184,.111),1.-smoothstep(2.76,2.97,d));
          c=mix(c,vec3(.043,.133,.078),smoothstep(7.48,7.7,d)*(1.-smoothstep(9.45,9.65,d)));
          c=mix(c,vec3(.02,.072,.109),smoothstep(18.36,18.62,length(q)));
          tint=c*clamp(.96+1.08*fine+.46*stain,.62,1.36);
        }else if(id==22.){
          vec2 q=abs(panel);
          float line=abs(max(q.x-25.,q.y-17.));
          float penaltyArea=abs(max(18.2-q.x,q.y-8.));
          line=min(line,min(q.x,abs(length(q)-5.)));
          line=min(line,min(penaltyArea,abs(max(22.4-q.x,q.y-4.5))));
          tint*=.856+.13*sin(panel.x*1.2)+fine;
          if(q.x<25.08&&q.y<17.08)tint=mix(tint,vec3(.845),stroke(line,.055,.29*length(fwidth(q))+.002));
        }else if(id==24.){
          float seam=joint(panel.x,.045);
          float jointMask=joint(panel.y,.013);
          tint*=.886+.096*hashStone(floor(panel))+.06*grain.b;
          tint*=1.+.68*seam-.14*jointMask-.24*joint(panel.x-.094,.033);
        }else if(id==25.||id==26.){
          float y=site.y-${tower.y};
          lamp=towerLamp(y);
          if(id==25.)tint=mix(tint,vec3(1.),sgNight);
          else tint*=.936+.092*grain.b-.23*max(joint(panel.x,.013),joint(panel.y,.032));
        }else if(id==27.){
          tint*=.98+.057*grain.x-.41*joint(panel.y*6.,.111);
        }else if(id==28.){
          float band=abs(fract(panel.y*.76+.5)-.5);
          float diamond=abs(panel.x-.5)+band;
          float flower=smoothstep(.28,.32,diamond);
          tint=mix(tint,vec3(.249,.043,.031),flower);
          tint*=clamp(1.+3.2*fine+2.1*stain,.25,1.47);
        ${cladding}
        ${waterGarden}
        }else if(id==37.){
          vec2 tile=panel*vec2(.84,1.68);
          float tone=hashStone(floor(tile));
          float seam=max(joint(tile.x,.008),joint(tile.y,.009));
          float line=abs(fract(tile.x*.5)-.5);
          float u=clamp(fwidth(tile.x)*.24,.003,.23);
          float band=(1.-smoothstep(.082-u,.082+u,line))*(1.-smoothstep(.061,.23,u));
          float paver=smoothstep(.6,.65,fract(tile.y*.05));
          tint=mix(vec3(.364,.331,.303),vec3(.491,.459,.407),.42*tone+.31*paver);
          tint=mix(tint,vec3(.652,.617,.569),band);
          tint*=clamp(.93+.096*tone+.59*fine+.39*stain-.42*seam,.42,1.46);
          gloss+=sgWet*.53;
        }else if(id>=40.){
          tint=printSign(id-40.,panel);
          if(id>=56.&&id<=58.){
            if(tint.r<.26)discard;
            tint*=mix(vec3(.39,.46,.49),vec3(.89,.91,.93),smoothstep(.4,.72,panel.y));
            gloss=.84;
          }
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
        float indoor=0.;
        if(length(gymPoint.xz)<86.&&gymPoint.y<31.)indoor=1.-smoothstep(51.,84.,length(gymPoint.xz));
        if(length(poolPoint.xz)<92.&&poolPoint.y<23.)indoor=1.-smoothstep(65.,92.,length(poolPoint.xz));
        diffuseColor.rgb=tint*shade.a*(1.-.155*sgWet);
        totalEmissiveRadiance=lamp*tint*light*shade.a*mix(.025,1.,sgNight);
        totalEmissiveRadiance+=tint*shade.a*indoor*(1.-sgNight)*(.17+.135*min(4.,light));
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(dot(skin,skin)>.1)normal=normalize(skin)*(dot(skin,normal)<0.?-1.:1.);
        if(id==13.){
          float t=smoothstep(34.,138.,length(vViewPosition));
          normal=normalize(mix(normal,mat3(viewMatrix)*vec3(0.,1.,0.),t));
        }
        if(id==1.||id==3.||id==4.||id==37.)normal=normalize(normal+mat3(viewMatrix)*vec3(grain.x,0.,grain.y)*.43);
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
        if(id==2.||id==31.){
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
