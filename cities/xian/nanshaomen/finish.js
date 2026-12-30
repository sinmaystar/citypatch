import {CanvasTexture,DoubleSide,MeshLambertMaterial} from 'three'
import {paint} from '../heritage/finishes.js'
import {plate} from '../../../src/models/materials/stone.js'
import {faceDirection} from '../render/face.js'
import signs from './signs.json' with {type:'json'}

export const P={
  stone:paint(0x514f4d,.14,1,.22),slate:paint(0x343b3f,.14,1,.24),
  granite:paint(0x89867f,.15,1,.21),cream:paint(0xd3c6b4,.23,1,.2),
  brick:paint(0x976f57,.13,2,.04),taupe:paint(0xb49b87,.15,2,.04),
  tactile:paint(0xc6a155,.203,13,.13),studs:paint(0xcca95c,.203,14,.17),
  picket:paint(0xd2d8d3,.182,15,.32),marking:paint(0xe1e0d6,.14,16,.26),
  leaf:paint(0x466035,.18),sunflower:paint(0xf4be34,.25),vermilion:paint(0xbe3421,.21),
  road:paint(0x0b4f9d,.236,0,.176),grille:paint(0xa4acac,.097,18,.36),
  court:paint(0xb6a996,.19,12,.31),
  paving:paint(0xb5b1ad,.14,3,.23),band:paint(0x878583,.14,3,.28),
  tile:paint(0xaba095,.13,4,.16),roof:paint(0x888580,.12,4,.18),
  dark:paint(0x212728,.11,0,.36),iron:paint(0x454d4e,.13,0,.42),
  silver:paint(0xbec4c5,.18,0,.66),zinc:paint(0x8c9594,.15,0,.53),
  white:paint(0xe2dfd5,.27,0,.17),paper:paint(0xfaecd2,.44),black:paint(0x14181a,.13),
  bronze:paint(0x82664b,.15,0,.53),gold:paint(0xc49d64,.23,0,.63),
  oak:paint(0xb68150,.23,5,.12),walnut:paint(0x764d36,.23,5,.14),
  glass:paint(0x2c414e,.18,6,.75),wall:paint(0x536371,.16,6,.73),
  pane:paint(0x4a5555,.17,7,.63),blue:paint(0x5a7678,.18,8,.78),
  louvre:paint(0x47494a,.14,9,.25),sand:paint(0xb3a594,.15,10,.13),
  red:paint(0xa23028,.33),copper:paint(0x863a26,.35),wine:paint(0x732628,.29),
  navy:paint(0x15314c,.27),ocean:paint(0x0257ad,.31),jade:paint(0x146b58,.38),
  tea:paint(0x245143,.32),turquoise:paint(0x058789,.32),amber:paint(0xe4881d,.38),
  strip:paint(0xfff5dd,2.53,0,.02,1),light:paint(0xffd090,2.56,0,.03,1),
  emerald:paint(0x46ee95,1.95,0,.04,1),led:paint(0xff5431,2.3,0,.05,1),
  label:paint(0xfff7e6,1.72,0,.06,1),letter:paint(0xf3e3c6,.83)
}

const keys=Object.keys(signs),columns=5,rows=Math.ceil(keys.length/columns)

export function label(g,name,x,y,z,width,h,color=P.label){
  const i=keys.indexOf(name),u=i%columns,v=Math.floor(i/columns)
  if(i<0)throw Error(name)
  const w=Math.min(width,h*signs[name].replace(/[\x20-\x7e]{2}/g,'x').length*.93)
  g.wall(x-w/2,y,x+w/2,y+h,z,{...color,layer:color===P.road?17:11},[u/columns,1-(v+1)/rows,(u+1)/columns,1-v/rows])
}

function lettering(){
  const canvas=document.createElement('canvas')
  const w=400,h=96
  canvas.width=w*columns
  canvas.height=h*rows
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  ctx.font='bold 79px "Noto Sans CJK SC",sans-serif'
  for(const [i,key] of keys.entries()){
    const word=signs[key]
    ctx.save()
    ctx.translate((i%columns+.5)*w,(Math.floor(i/columns)+.44)*h)
    ctx.scale((w-29)/ctx.measureText(word).width,1)
    ctx.fillText(word,0,0)
    ctx.restore()
  }
  const tex=new CanvasTexture(canvas)
  tex.anisotropy=8
  return tex
}

const vars=/* glsl */`
  varying vec3 pos;
  varying vec2 panel;
  varying vec4 baseColor,finish;
`

const fields=faceDirection+/* glsl */`
  uniform sampler2D nsGrain,nsLetters;
  uniform vec3 sgLightDir,sgAir,sgZenith;
  uniform float sgWet,sgDirect,sgNight,sgHour;
  float nsHash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1839,.1359,.1537));
    a+=dot(a.yzx,a+17.29);
    return fract((a.x+a.y)*a.z);
  }
  float seams(vec2 q,vec2 px,vec2 gutter){
    vec2 d=abs(fract(q+.5)-.5);
    vec2 line=1.-smoothstep(gutter-.65*px,gutter+.65*px,d);
    line*=min(vec2(1.),gutter*2./px)*(1.-smoothstep(.32,.86,px));
    return max(line.x,line.y);
  }
`

const surfaces=/* glsl */`
  vec3 N=surfaceFace(pos);
  vec2 uv=abs(N.y)>.68?pos.xz:vec2(abs(N.z)>.68?pos.x:pos.z,pos.y);
  vec3 dye=baseColor.rgb;
  float type=floor(finish.x+.5),elevation=0.,shine=finish.z;
  bool pane=type==6.||type==7.||type==8.;
  bool floorTile=type==3.||type==4.;
  float wet=type==12.?0.:sgWet;
  vec3 grain=texture2D(nsGrain,uv*.41).rgb-.5;
  float age=texture2D(nsGrain,uv*vec2(.26,.067)).b-.5;
  float streak=texture2D(nsGrain,uv*vec2(1.17,.148)).b-.5;
  float stain=grain.b*.76+age*.65+streak*.45;
  vec3 spill=vec3(0.);
  if(type==11.){
    float alpha=texture2D(nsLetters,panel).a;
    if(alpha<.41)discard;
  }else if(type==19.){
    // Curtain-wall cassettes follow arc length, even as the brushed
    // metal swings past the major axis of the building.
    vec2 px=max(fwidth(panel),vec2(.00001));
    float joint=seams(panel,px,vec2(.009,.0037));
    float age=nsHash(floor(panel));
    float variation=(age-.5)*(1.-smoothstep(.28,.88,px.x));
    dye*=clamp(.973+.24*stain+variation*.087,.69,1.36)*(1.-.54*joint);
    elevation=.0024*streak-.003*joint;
  }else if(type==18.){
    vec2 q=panel-.5;
    float r=length(q);
    float fade=1.-smoothstep(.014,.088,length(fwidth(panel)));
    if(r>.478)discard;
    float grill=smoothstep(.59,.78,cos(r*132.))+.74*step(.98,cos(8.*atan(q.x,q.y+.0001)));
    float spoke=mix(.22,.094+.258*grill,fade);
    dye*=mix(spoke,.82,step(.43,r)+step(r,.106));
  }else if(type==17.){
    float alpha=texture2D(nsLetters,panel).a;
    dye=mix(dye,vec3(.95,.966,.93),smoothstep(.021,.77,alpha));
  }else if(pane){
    vec2 px=max(fwidth(panel),vec2(.00001));
    float joint=seams(panel,px,vec2(.019,.013));
    vec2 q=fract(panel),room=floor(panel);
    float transom=seams(vec2(.3,q.y+.21),px,vec2(.001,.009));
    float seed=nsHash(room+floor(pos.xz*.024));
    float lamps=nsHash(floor(room*vec2(.5,1.))+floor(pos.xz*.024));
    float blind=(.43+.48*seed)*step(.65,lamps);
    float curtain=step(1.-blind,q.y);
    float shadow=.6+.4*smoothstep(.0,.25,1.-q.y);
    float side=1.-.19*step(.72,seed)*step(q.x,.14);
    if(type!=8.){
      float line=1.-smoothstep(.02,.073,abs(fract(q.y*73.)-.5));
      curtain*=1.-.31*line*(1.-smoothstep(.002,.015,px.y));
      joint=max(joint,transom);
      dye*=mix(.83+seed*.35,1.67,curtain)*shadow*side;
      float occupied=step(type==7.?.56:.44,lamps)*step(.17,seed);
      float hours=1.-smoothstep(21.28,type==7.?24.:22.67,sgHour);
      vec3 tone=mix(vec3(1.,.689,.365),vec3(.749,.843,1.),step(.69,seed));
      spill+=tone*occupied*hours*shadow*sgNight*(.16+.158*seed)*(1.-joint)*(1.-.56*curtain);
    }else{
      dye*=1.09+.36*seed;
      spill+=vec3(.23,.32,.34)*(1.-sgNight)*(.54+.46*seed);
    }
    dye=mix(dye*(1.+streak*.22),vec3(.023,.027,.032),joint);
    shine*=1.-joint;
  }else if(type==13.||type==14.){
    vec2 q=panel/.307,px=max(fwidth(q),vec2(.00001));
    vec2 cell=abs(fract(q)-.5);
    float border=seams(q,px,vec2(.012));
    float stud=length(fract(q*4.)-.5);
    float bar=max(abs(fract(q.y*4.)-.5),cell.x*.56);
    float bump=(1.-smoothstep(.183,.247,type==13.?bar:stud))*(1.-smoothstep(.07,.35,px.y));
    dye*=clamp(1.+stain+grain.g*.27-.36*border+.14*bump,.61,1.38);
    elevation=.005*bump-.004*border+.003*grain.b;
  }else if(type==15.){
    vec2 p=vec2(abs(fract(panel.x)-.5),panel.y);
    float dist=abs(length(vec2(p.x,max(0.,p.y-.851)*3.036))-.397);
    if(dist>.068)discard;
    dye*=1.+stain-.36*dist/.068;
  }else if(type==16.){
    dye*=clamp(1.+stain+.49*grain.g,.46,1.29);
    elevation=.004*grain.b;
  }else if(type==12.){
    vec2 q=uv/.6,px=max(fwidth(q),vec2(.00001));
    float line=seams(q,px,vec2(.0058));
    float distanceToEdge=min(panel.x,panel.y);
    float arc=1.-smoothstep(.11,.142,abs(distanceToEdge-.86));
    float trim=1.-smoothstep(.024,.043,abs(distanceToEdge-1.13));
    float edge=max(arc,trim);
    float colour=(nsHash(floor(q))-.5)*.19;
    dye*=clamp(1.+stain+colour,.64,1.46)*(1.-.59*line);
    dye*=1.-.56*edge-.16*(1.-smoothstep(.08,1.2,distanceToEdge));
    elevation=grain.b*.007-.003*line;
  }else if(type>=1.&&type<=4.){
    bool brick=type==2.;
    vec2 size=brick?vec2(.25,.063):type==1.?vec2(1.16,.68):type==3.?vec2(.6,.3):vec2(1.8,1.2);
    vec2 q=uv/size,px=max(fwidth(q),vec2(.00001));
    if(brick||type==3.)q.x+=.5*mod(floor(q.y),2.);
    float line=seams(q,px,vec2(brick?.0048:.0036)/size);
    float firing=(nsHash(floor(q))-.5)*(1.-smoothstep(.27,.88,px.y));
    dye*=clamp(1.+stain+(brick?.49:.12)*firing,.48,1.58);
    dye=mix(dye,brick?dye*.68+vec3(.134):dye*.41,line);
    elevation=grain.b*.006-line*(brick?.007:.0038);
  }else if(type==5.){
    dye*=.98+stain+.093*sin(uv.y*167.+4.3*streak+age*8.);
  }else if(type==9.){
    vec2 q=uv*vec2(.17,14.);
    float line=seams(q,max(fwidth(q),vec2(.00001)),vec2(.001,.15));
    dye*=1.+stain*.54-.61*line;
    elevation=.012*line;
  }else{
    dye*=clamp(1.+stain*(type==10.?1.:.33),.59,1.51);
    elevation=grain.b*(type==10.?.014:.002);
  }
  diffuseColor.rgb=baseColor.a*dye*(1.-wet*(floorTile?.29:.041));
  totalEmissiveRadiance=spill+baseColor.a*dye*finish.y*mix(finish.w>.5?.32:.021,1.,sgNight);
`

const glints=/* glsl */`
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float edge=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
  float sun=max(0.,dot(ray,sgLightDir));
  float gloss=shine+wet*(floorTile?.37:.038);
  outgoingLight+=vec3(1.,.92,.79)*sgDirect*pow(sun,27.+94.*gloss)*gloss*.32;
  if(pane||gloss>.48){
    float ridge=.193+.047*sin(ray.x*53.+ray.z*39.)+.074*cos(ray.z*28.-ray.x*34.);
    float skyline=smoothstep(ridge-.047,ridge+.063,ray.y+.26*grain.b);
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.08,.84,ray.y));
    vec3 env=mix(vec3(.042,.048,.044),sky,skyline);
    outgoingLight+=gloss*env*(.149+.41*edge)*(1.-.89*sgNight)*(pane?1.:.47);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(floorTile&&N.y>.8)gl_FragColor.a=.125;
  #endif
`

let letters
const cache=new WeakMap()
export function material(uniforms){
  if(cache.has(uniforms))return cache.get(uniforms)
  const m=new MeshLambertMaterial({side:DoubleSide,flatShading:true})
  m.customProgramCacheKey=()=> 'nanshaomen'
  m.onBeforeCompile=s=>{
    const {sgLightDir,sgAir,sgZenith,sgWet,sgDirect,sgNight,sgHour}=uniforms
    letters??=lettering()
    Object.assign(s.uniforms,{sgLightDir,sgAir,sgZenith,sgWet,sgDirect,sgNight,sgHour,
      nsGrain:{value:plate('rock')},nsLetters:{value:letters}})
    s.vertexShader=vars+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pos=transformed;
      panel=uv;
      baseColor=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
    `)
    s.fragmentShader=vars+fields+s.fragmentShader
      .replace('#include <color_fragment>',surfaces)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 a=cross(dy,normal),b=cross(normal,dx);
        vec3 slope=a*dFdx(elevation)+b*dFdy(elevation);
        normal=normalize(normal-slope/max(abs(dot(a,dx)),.0000001));
      `)
      .replace('#include <opaque_fragment>',glints)
  }
  cache.set(uniforms,m)
  return m
}
