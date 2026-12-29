import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import {plate} from '../../../src/models/materials/stone.js'
import {stillWater} from '../render/water.js'
import {faceDirection} from '../render/face.js'
import texts from './inscriptions.json' with {type:'json'}

export const P={
  plaster:paint(0xd4cfc4,.33,1),plinth:paint(0x817f78,.21,1),
  limestone:paint(0xc4bfb7,.36,2,.11),ivory:paint(0xd6d1ca,.38,2,.18),
  granite:paint(0xa79988,.23,2,.21),ceramic:paint(0xebeae1,.43,3,.27),
  roof:paint(0x9d4c35,.06,4,.13),ridge:paint(0x864337,.07,1,.18),
  flags:paint(0xb4afa6,.13,5,.25),sidewalk:paint(0xa4a09a,.13,6,.14),
  asphalt:paint(0x666461,.05,7,.11),marble:paint(0xb0a595,.78,5,.34),
  lawn:paint(0x757a39,.08,8),leaf:paint(0x425522,.12,8),
  hedge:paint(0x687833,.18,8),basalt:paint(0x4c4c44,.22,2,.18),
  black:paint(0x222325,.14,0,.18),iron:paint(0x444744,.24,0,.37),
  glass:paint(0x182f40,.73,9,.51),blue:paint(0x073553,.38,9,.59),
  cobalt:paint(0x073962,.39,9,.56),brick:paint(0xb88874,.32,2,.17),
  sky:paint(0x0d4673,.39,9,.56),recess:paint(0x1c2325,.22,1),
  room:paint(0xe2d6bc,1.04,1),oak:paint(0x875a3a,.54,13,.22),
  white:paint(0xe4e1d5,.66,0,.15),frame:paint(0xa6a499,.32,0,.38),
  steel:paint(0x858885,.25,0,.68),joint:paint(0x716d68,.24,0,.19),
  silver:paint(0xbabcb9,.43,0,.86),foil:paint(0xecba65,1.26,0,.66),
  copper:paint(0x806349,.57,1,.55),bronze:paint(0x514438,.41,1,.51),
  clay:paint(0x91483a,.33,1,.18),rose:paint(0xb39781,.36,2,.16),
  stone:paint(0xe3d7be,.47,1,.13),tread:paint(0x9c806a,.22,1,.15),
  amber:paint(0xffdc9b,3.16,0,.12,1),fluorescent:paint(0xfff0dc,2.48,0,.08,1),
  paint:paint(0xc59939,.114,1,.12),flag:paint(0xb6251e,.72,10),red:paint(0x9a3026,.54),yellow:paint(0xebad33,.46),
  teal:paint(0x215955,.54),ink:paint(0x0b1014,.24,0,.18),
  mulberry:paint(0x652c34,.27,0,.39),tablet:paint(0x16354f,.39),
  poster:paint(0x215d7b,.71),jade:paint(0x29704f,.64),
  clock:paint(0xdadbcf,1.64,12,.14),flat:paint(0x888784,.13,1),
  water:paint(0x1588a2,.23,11,.71),foam:paint(0xd5f2f4,1.72,11,.71),
  circular:paint(0xa2665e,.31,1,.12),glazing:paint(0x162f42,.17,0,.31)
}

const keys=Object.keys(texts)
// Leave unused width for short inscriptions. Mip selection then follows the height of a glyph.
const coverage=name=>Math.min(1,texts[name].length/5)
export function ink(name,p){
  const slot=keys.indexOf(name)
  if(slot<0)throw Error(name)
  return {...p,layer:64+slot,span:coverage(name)}
}
export function lettering(g,name,x,y,z,w,h,p=P.ink){
  const glyph=ink(name,p)
  g.wall(x-w/2,y,x+w/2,y+h,z,glyph,[0,0,glyph.span,1])
}

function engravings(){
  const w=640,h=104,canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillStyle='#fff'
  const bytes=new Uint8Array(w*h*keys.length)
  for(const [i,key] of keys.entries()){
    const text=texts[key]
    ctx.font=['name','library','century','water','park','tu','shu','guan'].includes(key)?
      'bold 86px "STKaiti","KaiTi","Noto Serif CJK SC",serif':
      'bold 89px "Noto Sans CJK SC",Arial,sans-serif'
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.scale(w*coverage(key)/(ctx.measureText(text).width+6),1)
    ctx.fillText(text,(ctx.measureText(text).width+6)*.5,h*.46)
    ctx.restore()
    const pixels=ctx.getImageData(0,0,w,h).data
    for(let j=0;j<w*h;j++)bytes[w*h*i+j]=pixels[4*j+3]
  }
  const texture=new T.DataArrayTexture(bytes,w,h,keys.length)
  texture.format=T.RedFormat
  texture.generateMipmaps=texture.needsUpdate=true
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  return texture
}

const shared=`
  varying vec3 pt;
  varying vec4 tint,coat;
  varying vec2 panelUV;
  uniform float skyTime;
`
const fields=faceDirection+`
  uniform sampler2D campusGrain;
  uniform highp sampler2DArray campusWords;
  uniform float sgWet,sgNight,sgDirect,sgHour;
  uniform vec3 sgLightDir,sgAir,sgZenith;
  float campusHash(vec2 a){
    vec3 q=fract(a.xyx*vec3(.1321,.1143,.1934));
    q+=dot(q,q.yzx+27.71);
    return fract((q.x+q.y)*q.z);
  }
  vec2 seams(vec2 a,vec2 d,float gap){
    vec2 w=max(fwidth(a),vec2(.00001));
    return (1.-smoothstep(d-w,d+w,abs(fract(a+.5)-.5)))
      *(1.-smoothstep(.16,.65,w))*min(vec2(1.),(d+gap)/w);
  }
`

const facing=`
  float kind=floor(coat.x+.5);
  vec3 N=surfaceFace(pt);
  vec3 rgb=tint.rgb;
  float gloss=coat.z;
  float lit=coat.y;
  bool paving=kind>=5.&&kind<=7.&&lit<.55;
  vec2 p=abs(N.y)>.78?pt.xz:vec2(abs(N.z)>abs(N.x)?pt.x:pt.z,pt.y);
  vec3 fine=texture2D(campusGrain,p*.321).rgb-.5;
  float stains=texture2D(campusGrain,p*vec2(.071,.026)).b-.5;
  float relief=.0;
  vec3 light=vec3(1.03,.745,.466);
  if(kind>=64.){
    float mask=texture(campusWords,vec3(panelUV.x,1.-panelUV.y,kind-64.)).r;
    // Keep hairlines as the inscription shrinks to the width of a few strokes.
    float size=fwidth(panelUV.y);
    float edge=.46-.16*smoothstep(.012,.057,size)+.095*smoothstep(.106,.22,size);
    if(mask<edge)discard;
  }else if(kind>0.&&kind<9.){
    relief=fine.b*.018;
    rgb*=clamp(1.+fine.b*.57+stains*.48,.61,1.33);
    if(kind==2.||kind==3.||kind==5.||kind==6.){
      vec2 size=kind==2.?vec2(.95,1.05):kind==3.?vec2(.107,.247):kind==5.?vec2(.782,.782):vec2(.411,.247);
      vec2 slab=p/size;
      if(kind==6.)slab.x+=.5*mod(floor(slab.y),2.);
      vec2 edge=seams(slab,vec2(kind==3.?.013:.0085),.018);
      float mortar=max(edge.x,edge.y);
      float wear=(campusHash(floor(slab))-.5)*(1.-smoothstep(.28,.8,length(fwidth(slab))));
      rgb*=1.-mortar*.46+wear*(kind==3.?.107:.133);
      rgb*=1.-.043*(1.-smoothstep(.02,.17,fract(slab.y)));
      relief-=.012*mortar;
      gloss*=1.+wear;
    }
    if(kind==4.){
      vec2 tiles=vec2(p.x/.21,p.y/.303);
      vec2 grout=seams(tiles,vec2(.073,.044),.02);
      float ridge=sin(6.283*tiles.x)*(1.-smoothstep(.14,.39,fwidth(tiles.x)));
      rgb*=1.+ridge*.17-grout.y*.42-grout.x*.21;
      relief+=.017*ridge-.013*grout.y;
    }
    if(kind==5.&&N.y>.78){
      vec2 q=abs(mod(p-vec2(3312.2,1489.6)+4.72,9.44)-4.72);
      float strip=max(q.x,q.y);
      rgb*=.774+.226*smoothstep(.16,.22,abs(strip-4.26));
    }
    if(kind==8.){
      vec2 specks=texture2D(campusGrain,p*1.335).gb-.5;
      rgb*=clamp(.97+stains+fine.b*1.08+specks.x*2.72,.23,1.68);
      relief+=specks.y*.047;
    }
  }
  if(kind==13.){
    vec2 grain=p*vec2(.42,5.31);
    float line=texture2D(campusGrain,grain).b-.5;
    rgb*=1.+.47*line+.19*stains;
    relief=.0012*line;
  }
  if(kind==14.){
    vec2 q=panelUV;
    float w=max(fwidth(q.x),fwidth(q.y));
    float label=smoothstep(.091-w,.091+w,min(q.x,1.-q.x))
      *(1.-smoothstep(.057-w,.057+w,abs(q.y-.192)));
    float stripe=1.-smoothstep(.012-w,.012+w,abs(q.y-.817));
    rgb=mix(rgb,vec3(.68,.56,.4),max(label,stripe)*.84);
    rgb*=.58+.42*smoothstep(.0,.16,min(q.x,1.-q.x));
  }
  if(kind==11.){
    vec2 q=pt.xz*vec2(.59,1.31);
    vec2 a=texture2D(campusGrain,q+vec2(.058,.114)*skyTime).rg-.5;
    vec2 b=texture2D(campusGrain,q*.49-vec2(.04,.19)*skyTime).rg-.5;
    relief=(a.x+b.y)*.036;
    rgb*=1.+(a.x+b.y)*.79;
  }
  if(kind==12.){
    vec2 pos=panelUV-.5;
    if(coat.w>1.5&&length(pos)>.5)discard;
    vec2 a=vec2(sin(sgHour*.523599),cos(sgHour*.523599));
    vec2 b=vec2(sin(sgHour*6.283185),cos(sgHour*6.283185));
    float hour=length(pos-a*clamp(dot(pos,a),-.059,.298))-.029;
    float minute=length(pos-b*clamp(dot(pos,b),-.071,.386))-.017;
    float width=max(length(fwidth(pos))*.54,.001);
    rgb*=.026+.974*smoothstep(-width,width,min(hour,minute));
  }
  float pane=0.;
  if(kind==9.){
    vec2 bay=panelUV;
    vec2 q=fract(bay);
    float tone=campusHash(floor(bay));
    vec2 bar=seams(bay,vec2(.014,.012),.012);
    float post=max(bar.x,bar.y);
    float edge=1.-smoothstep(.0,.078,min(q.x,1.-q.x));
    float shadow=.49+.51*smoothstep(.0,.19,1.-q.y);
    float blind=1.-smoothstep(.52+tone*.51,.57+tone*.51,q.y);
    float band=1.-smoothstep(.04,.08,abs(q.y-.74));
    float glare=.13*band+.13*edge;
    rgb*=shadow*(.54+.64*tone+.13*blind);
    rgb+=vec3(.016,.023,.026)*band*(1.-step(.46,tone));
    rgb=mix(rgb,vec3(.047,.057,.056),post*.85);
    float room=step(.436,tone);
    float occupied=smoothstep(4.,6.,sgHour)-smoothstep(22.,24.,sgHour);
    float openHours=max(.083,occupied);
    pane=(1.-post)*shadow*(.211+.33*tone+.65*glare)*(room*.81+.063)*openHours;
    light=mix(vec3(.97,.618,.296),vec3(.87,.852,.74),step(.74,tone));
    lit=.12;
  }
  diffuseColor.rgb=rgb*tint.a*(1.-sgWet*(paving?.25:.094));
  totalEmissiveRadiance=tint.a*light*(lit*rgb*mix(coat.w>.5?.32:kind==3.?.68:.047,1.,sgNight)+pane*coat.y*sgNight);
`

const sheen=`
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float rim=pow(max(0.,1.-dot(eye,normal)),3.);
  float solar=max(0.,dot(ray,sgLightDir));
  float highlights=gloss+sgWet*(paving?.42:.076);
  outgoingLight+=vec3(1.,.922,.827)*highlights*sgDirect*pow(solar,14.+132.*highlights)*.42;
  if(kind==9.||gloss>.65||paving&&sgWet>.02){
    vec2 h=ray.xz/max(length(ray.xz),.045);
    float silhouette=.163+.066*cos(h.x*13.+h.y*11.)+.099*sin(h.x*24.-h.y*9.)+fine.r*.25;
    float sky=smoothstep(silhouette-.045,silhouette+.052,ray.y);
    vec3 env=mix(sgAir,sgZenith,smoothstep(.06,.83,ray.y));
    vec3 scene=mix(vec3(.036,.048,.031),env,sky);
    float reflected=kind==9.?.082+.284*rim:gloss>.65?.26+.3*rim:sgWet*(.017+.165*rim);
    outgoingLight+=reflected*scene*(1.-sgNight*.88);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(paving&&N.y>.82)gl_FragColor.a=.125;
    if(kind==11.&&N.y>.92)gl_FragColor.a=${stillWater};
  #endif
`
let atlas
const materials=new WeakMap()
export function material(uniforms){
  if(materials.has(uniforms))return materials.get(uniforms)
  const m=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  m.customProgramCacheKey=()=> 'xian-xingqing'
  m.onBeforeCompile=s=>{
    atlas??=engravings()
    const {sgNight,sgWet,sgLightDir,sgHour,sgAir,sgZenith,sgDirect,skyTime}=uniforms
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgHour,sgAir,sgZenith,sgDirect,skyTime,
      campusGrain:{value:plate('rock')},campusWords:{value:atlas}})
    s.vertexShader=shared+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(abs(inlay.x-10.)<.5){
        transformed.z+=uv.x*(.24*sin(uv.x*10.-skyTime*2.2)+.06*cos(uv.y*5.+skyTime));
        transformed.y-=uv.x*(.21+.12*cos(uv.x*7.4-skyTime*2.2));
      }
      pt=transformed;
      panelUV=uv;
      tint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      coat=inlay*vec4(1.,.05,.00392157,1.);
    `)
    s.fragmentShader=shared+fields+s.fragmentShader
      .replace('#include <color_fragment>',facing)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 da=cross(b,normal),db=cross(normal,a);
        vec3 slope=da*dFdx(relief)+db*dFdy(relief);
        normal=normalize(normal-slope/max(abs(dot(da,a)),.0000001));
      `)
      .replace('#include <opaque_fragment>',sheen)
  }
  materials.set(uniforms,m)
  return m
}
