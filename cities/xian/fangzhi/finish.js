import {CanvasTexture,MeshLambertMaterial,DoubleSide} from 'three'
import {paint} from '../heritage/finishes.js'
import {plate} from '../../../src/models/materials/stone.js'
import {faceDirection} from '../render/face.js'
import signs from './signs.json' with {type:'json'}
import {angle,position} from './grade.js'

export const P={
  indigo:paint(0x30535e,.26,3,.25),claret:paint(0x87271e,.31,3,.34),
  tile:paint(0xbdb29e,.24,1),porcelain:paint(0xe7e1cf,.32,23,.425),
  brick:paint(0x966351,.19,1),red:paint(0xaa6345,.2,1),clinker:paint(0x705146,.16,1),
  grey:paint(0x76756e,.17,1),smoke:paint(0x504d47,.118,1),
  plaster:paint(0xc8c0ab,.27,2),white:paint(0xe0dacd,.33,2),sand:paint(0xb4a288,.25,2),
  cement:paint(0x999589,.24,2),base:paint(0x666560,.17,2),granite:paint(0x514f49,.19,2),
  iron:paint(0x393933,.19,3,.28),steel:paint(0x69726f,.21,3,.42),
  dark:paint(0x242524,.13,3,.22),zinc:paint(0xb1b2ac,.26,3,.57),
  patina:paint(0x416058,.22,3,.25),verdigris:paint(0x60796f,.23,3,.21),
  brass:paint(0xbe8c50,.26,3,.69),ochre:paint(0xe0a02f,.34,3,.2),
  corten:paint(0x955935,.34,4,.26),ballast:paint(0xb3b1a7,.21,22),
  rust:paint(0x8d4727,.27,4,.21),oxide:paint(0x794435,.19,4,.23),
  slate:paint(0x535654,.12,5,.19),membrane:paint(0x747067,.14,5,.12),
  glass:paint(0x1c2d31,.23,6,.51),milk:paint(0x52605b,.13,6,.43),
  light:paint(0x809194,.12,7,.42),soot:paint(0x313631,.15,8,.32),
  concrete:paint(0xa59f92,.15,9,.19),flags:paint(0xbab7ad,.15,10,.26),
  inside:paint(0x938d7c,.32,11,.31),paint:paint(0x9e281c,.51,3,.24),
  ink:paint(0x14181a,.21),tan:paint(0xcdab78,.35,12),oak:paint(0x75513e,.33,12),
  paper:paint(0xf6ebd5,.68),lamp:paint(0xffce81,2.78,0,.18,1),
  strip:paint(0xfff4e2,2.25,0,.11,1),fire:paint(0xd34c23,1.95,0,.14,1),
  textile:paint(0x365467,.42,13),paperArt:paint(0xe2d6bf,.41,14),
  water:paint(0x43605a,.16,15,.93),stream:paint(0xbaccbf,.43,17,.89),
  pine:paint(0x33432c,.11,2),sage:paint(0x627238,.15,2),soil:paint(0x44382d,.11,2)
}

const keys=Object.keys(signs),columns=4,rows=Math.ceil(keys.length/columns)
function glyphs(g,name,x,y,z,w,h,ink){
  const i=keys.indexOf(name),u=i%columns,v=Math.floor(i/columns)
  if(i<0)throw Error(name)
  g.wall(x-w/2,y,x+w/2,y+h,z,ink,[u/columns,1-(v+1)/rows,(u+1)/columns,1-v/rows])
}

export function mark(g,name,x,y,z,w,h,color=P.paper){
  glyphs(g,name,x,y,z,w,h,{...color,layer:16})
}

// Paint shop lettering directly onto the board. A binary stencil loses
// fine strokes at street distance, particularly on an oblique shop front.
export function board(g,name,x,y,z,w,h,base){
  glyphs(g,name,x,y,z,w,h,{...base,layer:24})
}

function lettering(){
  const canvas=document.createElement('canvas')
  const w=448,h=88
  canvas.width=columns*w
  canvas.height=rows*h
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  ctx.font='500 72px "Noto Sans CJK SC",Arial,sans-serif'
  keys.forEach((k,i)=>{
    const text=signs[k]
    ctx.save()
    ctx.translate((i%columns+.5)*w,(Math.floor(i/columns)+.46)*h)
    ctx.scale((w-18)/ctx.measureText(text).width,1)
    ctx.fillText(text,0,0)
    ctx.restore()
  })
  const texture=new CanvasTexture(canvas)
  texture.anisotropy=4
  return texture
}

const varyings=/* glsl */`
  varying vec3 work;
  varying vec4 tint,finish;
  varying vec2 panel;
`

const fields=faceDirection+/* glsl */`
  uniform sampler2D fzGrain,fzLetters;
  uniform vec3 sgLightDir,sgAir,sgZenith;
  uniform float sgWet,sgDirect,sgNight,sgHour,sgTime;
  float speck(vec2 a){
    vec3 d=fract(a.xyx*vec3(.101,.113,.194));
    d+=dot(d.yzx,d.xyz+19.19);
    return fract((d.x+d.y)*d.z);
  }
  vec2 joint(vec2 uv,vec2 halfWidth,vec2 pixel){
    vec2 a=abs(fract(uv+.5)-.5);
    vec2 cover=1.-smoothstep(halfWidth-pixel*.64,halfWidth+pixel*.64,a);
    return cover*(1.-smoothstep(.31,.76,pixel))*min(vec2(1.),2.*halfWidth/pixel);
  }
`

const surface=/* glsl */`
  vec3 N=surfaceFace(work);
  float kind=floor(finish.x+.5);
  vec3 paint=tint.rgb;
  float height=0.,shine=finish.z,lit=finish.y;
  bool pave=kind==9.||kind==10.;
  bool indoors=all(greaterThan(work.xz,vec2(.1)))&&all(lessThan(work.xz,vec2(147.5,94.7)))&&work.y<7.2;
  vec2 m=abs(N.y)>.72?work.xz:vec2(abs(N.x)>.73?work.z:work.x,work.y);
  vec3 grain=texture2D(fzGrain,m*.295).rgb-.5;
  float age=texture2D(fzGrain,m*vec2(.08,.046)).b-.5;
  float leak=texture2D(fzGrain,m*vec2(1.13,.157)).b-.5;
  float noise=grain.b*.92+age*.64;
  vec3 spill=vec3(0.);
  if(kind==16.){
    float mask=texture2D(fzLetters,panel).a;
    if(mask<.435+.06*smoothstep(.01,.036,fwidth(panel.y)))discard;
  }else if(kind==24.){
    float coverage=smoothstep(.063,.778,texture2D(fzLetters,panel).a);
    paint=mix(paint*(1.+noise*.47),vec3(.924,.835,.673),coverage);
    lit=mix(lit,.68,coverage);
    shine*=1.-coverage;
  }else if(kind==1.){
    // Chinese common brick with a running bond and pale recessed lime joints.
    vec2 q=m/vec2(.25,.063);
    vec2 pixel=max(fwidth(q),vec2(.00001));
    q.x+=.5*mod(floor(q.y),2.);
    vec2 line=joint(q,vec2(.018,.065),pixel);
    float course=max(line.x,line.y);
    float firing=(speck(floor(q))-.5)*(1.-smoothstep(.32,1.,pixel.y));
    float damp=1.-smoothstep(-.2,1.44,work.y+age+leak);
    paint*=clamp(1.+.59*firing+.25*leak+noise-.34*damp,.34,1.9);
    paint=mix(paint,paint*.51+vec3(.156,.153,.14),course);
    height=grain.b*.006-.007*course+.004*firing;
  }else if(kind==2.||kind==3.||kind==4.||kind==12.){
    float stain=clamp(noise+leak*.39,-.46,.44);
    if(kind==4.){
      float patina=smoothstep(-.17,.132,age+leak*.94);
      paint=mix(paint*vec3(.64,.52,.48),paint*vec3(1.26,1.24,1.14),patina);
    }
    if(kind==12.)stain+=.139*sin(m.x*34.+2.63*sin(m.y+leak));
    paint*=1.+stain*(kind==3.?.51:1.);
    height=grain.b*(kind==2.?.012:.005);
  }else if(kind==5.||kind==8.){
    vec2 q=kind==5.?m/vec2(.58,4.2):m/vec2(4.,.114);
    vec2 pixel=max(fwidth(q),vec2(.00001));
    vec2 rib=joint(q,kind==5.?vec2(.032,.004):vec2(.001,.094),pixel);
    float edge=max(rib.x,rib.y);
    paint*=clamp(1.+noise+leak*.52+edge*.284,.52,1.48);
    height=edge*.017+grain.b*.005;
  }else if(kind==6.||kind==7.){
    vec2 pane=fract(panel);
    vec2 mullion=joint(panel,vec2(.023,.032),max(fwidth(panel),vec2(.00001)));
    float bars=max(mullion.x,mullion.y);
    float dye=speck(floor(panel)+floor(work.y*.22));
    float room=speck(floor(panel/vec2(9.,7.))+floor(work.xz*.019));
    float shadow=.64+.36*smoothstep(.0,.275,1.-pane.y);
    float lamp=(1.-bars)*(.39+.45*dye)*shadow;
    float open=1.-smoothstep(21.,23.,sgHour);
    float window=kind==7.?.28:.62;
    paint*=max(.23,shadow*(.57+1.05*dye+leak));
    paint=mix(paint,vec3(.016,.019,.018),bars);
    spill+=lamp*(kind==7.?.055:.083)*step(window,room)*vec3(1.,.72,.41)*sgNight*open;
    if(kind==7.)spill+=lamp*vec3(.48,.57,.63)*(1.-sgNight);
    shine*=1.-bars;
  }else if(pave||kind==11.){
    vec2 q=m/(kind==10.?vec2(.42,.84):kind==9.?vec2(3.075,2.96):vec2(1.5375,1.48125));
    vec2 pixel=max(fwidth(q),vec2(.00001));
    if(kind==10.)q.y+=.5*mod(floor(q.x),2.);
    vec2 line=joint(q,vec2(kind==10.?.007:.0029),pixel);
    float seam=max(line.x,line.y);
    float wear=(speck(floor(q))-.5)*.14;
    paint*=clamp(1.+noise*.88+wear,.61,1.28)*(1.-seam*.59);
    height=grain.b*.008-seam*.004;
  }
  if(kind==13.){
    vec2 q=fract(panel*vec2(5.,3.));
    float band=abs(abs(q.x-.5)+abs(q.y-.5)-.51);
    float thread=sin(panel.x*359.)*(1.-smoothstep(.005,.051,fwidth(panel.x)));
    paint=mix(paint,vec3(.64,.57,.42),1.-smoothstep(.024,.1,band));
    paint*=.95+.078*thread+.58*grain.b;
  }
  if(kind==14.){
    vec2 q=panel-.5;
    float r=length(q-vec2(.172,.091));
    if(r<.252)paint=vec3(.593,.129,.047);
    float sky=q.y-.052*age+.1*q.x;
    if(sky<.092*sin(3.6*q.x+.94)-.043)paint=vec3(.081,.232,.237);
    if(sky<.217*sin(4.48*q.x)-.236)paint=vec3(.018,.051,.074);
    if(r<.354&&r>.341)paint=vec3(.71,.425,.154);
    paint*=.89+noise;
  }
  if(kind==23.){
    vec2 q=m/.303;
    vec2 l=joint(q,vec2(.0067),max(fwidth(q),vec2(.00001)));
    float line=max(l.x,l.y);
    paint*=.965+.17*grain.b+.057*speck(floor(q))-.38*line;
    height=.001*noise-.004*line;
  }
  if(kind==22.){
    vec3 chips=texture2D(fzGrain,m*3.288).rgb-.5;
    paint*=clamp(1.+chips.g*1.89+chips.r+grain.g,.24,1.67);
    height=(chips.g+.63*chips.r)*.046;
  }
  if(kind==15.||kind==17.){
    vec2 advection=sgTime*vec2(.121,-.227);
    float wave=texture2D(fzGrain,m*.715+advection).b-.5;
    float swell=texture2D(fzGrain,m.yx*.431+advection*.49).b-.5;
    float ripple=wave+.63*swell;
    if(kind==15.){
      vec2 jet=vec2(work.x-155.68,abs(work.z-36.8)-5.122);
      float dist=length(jet);
      float wake=cos(dist*29.-sgTime*5.12)*exp(-1.72*dist);
      ripple+=wake*.52;
      spill+=sgNight*vec3(.045,.199,.165)*(.71+ripple);
      paint+=vec3(1.-smoothstep(.16,.61,dist+ripple*.17))*.43;
    }
    paint*=1.+ripple*.29;
    height=.027*ripple;
  }
  if(indoors){
    float track=min(abs(work.z-41.475),abs(work.z-53.325));
    float spot=length(vec2((fract(work.x/6.15)-.5)*6.15,track));
    float pool=1.-smoothstep(.15,4.41,spot);
    float side=min(abs(work.z-35.55),abs(work.z-59.25));
    float shade=mix(.55,1.,smoothstep(.07,1.43,side));
    float aisle=1.-smoothstep(1.42,3.075,abs(work.x-70.725));
    paint*=mix(shade,1.,aisle);
    spill+=paint*vec3(.86,.61,.34)*(.08+pool*.64+aisle*.19)*sgNight;
    if(kind==11.){
      float sky=1.-smoothstep(.06,1.84,abs(track-3.64));
      spill+=paint*vec3(.126,.15,.161)*(.22+sky)*(1.-sgNight);
    }
  }
  bool dining=all(greaterThan(work,vec3(198.04,2.72,74.3)))&&all(lessThan(work,vec3(206.04,7.36,80.13)));
  if(dining)spill+=paint*vec3(.77,.562,.291)*(.16+sgNight);
  float wet=indoors||dining?0.:sgWet;
  diffuseColor.rgb=paint*tint.a*(1.-wet*(pave?.31:.073));
  totalEmissiveRadiance=spill+tint.a*paint*vec3(1.,.751,.512)*lit*mix(finish.w>.5?.38:.029,1.,sgNight);
`

const sheen=/* glsl */`
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float fresnel=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
  float gloss=shine+wet*(pave?.37:.04);
  if(!indoors){
    float sun=max(0.,dot(ray,sgLightDir));
    outgoingLight+=vec3(1.,.934,.864)*sgDirect*pow(sun,22.+83.*gloss)*gloss*.28;
  }
  if(kind==6.||kind==7.||pave&&wet>.03||gloss>.55){
    float skyline=.18+.061*sin(ray.x*27.+ray.z*31.)+.064*cos(ray.z*18.-ray.x*43.)+.43*grain.r;
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.07,.82,ray.y));
    float width=kind==3.?.194:kind==15.?.125:.05;
    vec3 env=mix(vec3(.026,.037,.023),sky,smoothstep(skyline-width,skyline+width,ray.y));
    if(kind==3.)env*=.338;
    outgoingLight+=env*gloss*(.145+.367*fresnel)*(1.-sgNight*.9)*(indoors?.18:1.);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(pave&&N.y>.82)gl_FragColor.a=.125;
  #endif
`

let labels
const cache=new WeakMap()
export function material(uniforms){
  if(cache.has(uniforms))return cache.get(uniforms)
  const m=new MeshLambertMaterial({side:DoubleSide,flatShading:true})
  m.customProgramCacheKey=()=> 'fangzhi'
  m.onBeforeCompile=s=>{
    const {sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgDirect,sgHour,sgTime}=uniforms
    labels??=lettering()
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgDirect,sgHour,sgTime,
      fzGrain:{value:plate('rock')},fzLetters:{value:labels}})
    const [x,z]=position(0,0),c=Math.cos(angle),b=Math.sin(angle)
    s.vertexShader=varyings+'uniform float sgTime,sgHour; attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      work=transformed-vec3(${x},423.178,${z});
      work.xz=mat2(${c},-${b},${b},${c})*work.xz;
      // One crank drives the two wheels, the beating reed and shuttle.
      // Axis is the same row in the workshop grid on all four exhibits.
      if(inlay.x>=18.&&inlay.x<=20.&&sgHour>=9.&&sgHour<21.5){
        float phase=sgTime*2.41;
        float a=cos(phase),d=sin(phase);
        if(inlay.x==18.){
          vec2 axis=vec2(.708,47.419);
          work.yz=axis+mat2(a,d,-d,a)*(work.yz-axis);
        }else if(inlay.x==19.){
          work.z+=.095*a*clamp((1.67-work.y)*2.3,0.,1.);
        }else if(inlay.x==20.){
          work.x+=.92*cos(.5*phase);
        }
        transformed=work+vec3(${x},423.178,${z});
        transformed.xz=mat2(${c},${b},-${b},${c})*work.xz+vec2(${x},${z});
      }
      tint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
      panel=uv;
    `)
    s.fragmentShader=varyings+fields+s.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 da=cross(b,normal),db=cross(normal,a);
        vec3 slope=da*dFdx(height)+db*dFdy(height);
        normal=normalize(normal-slope/max(abs(dot(da,a)),.0000001));
      `)
      .replace('#include <opaque_fragment>',sheen)
  }
  cache.set(uniforms,m)
  return m
}
