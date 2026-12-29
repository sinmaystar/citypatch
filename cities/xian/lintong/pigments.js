import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {paint} from '../heritage/finishes.js'
import {lake} from './spring.js'
import {coping,stage} from './lakefront.js'
import {atlas} from './inscriptions.js'

export const C={
  coping:paint(0xc8bca8,.27,23,.084),
  promenade:paint(0xdccdb3,.24,22,.11),rampart:paint(0x837767,.16,18,.14),
  paving:paint(0xb7b4a9,.21,1,.16),lane:paint(0x928f86,.19,1,.13),
  floor:paint(0x948b7e,.38,1,.28),jamb:paint(0x6e6a65,.26,1,.14),
  garden:paint(0x60713b,.04,2),moss:paint(0x565337,.01,2),
  brick:paint(0x87837b,.26,3,.13),grey:paint(0x544f48,.17,3,.09),
  stone:paint(0xcec5b1,.357,4,.15),white:paint(0xf5edda,.52,4,.24),
  limestone:paint(0xdacbb9,.76,16),ash:paint(0x999790,.47,4),
  block:paint(0xa89985,.81,16),rail:paint(0xbfbcb5,.36,4,.24),
  ruin:paint(0xcdbcaa,.81,16),slab:paint(0xb5a493,.83,16),sand:paint(0xd4ad88,.77,16),
  roof:paint(0x76736d,.071,5,.25),charcoal:paint(0x62615f,.06,5,.26),
  silver:paint(0x90897c,.09,5,.27),
  leaf:paint(0x95a688,.179,5,.37),tile:paint(0x686865,.154,6,.25),
  hip:paint(0x8a877c,.217,6,.26),drip:paint(0x4c4a43,.22,6,.26),
  rim:paint(0xa69a83,.348,6,.37),green:paint(0x7b926e,.28,6,.28),
  roundel:paint(0x96a38a,.29,24,.32),
  teak:paint(0x723725,.46,7,.28),red:paint(0x923d2a,.813,7,.38),
  column:paint(0x983e31,.61,7,.35),railRed:paint(0x90392b,.51,7,.27),
  umber:paint(0x4d2118,.36,7,.21),walnut:paint(0x462120,.34,7,.23),
  door:paint(0x9f5d30,.56,7,.28),dark:paint(0x292528,.14,7,.14),
  peach:paint(0xb84927,.64,7,.21),blue:paint(0x295961,.66,7,.29),
  sea:paint(0x347369,.55,7,.39),coral:paint(0xce7d38,.67,7,.38),
  plaster:paint(0xf3eddf,.62,8),inside:paint(0xc2af91,.44,8),
  silk:paint(0xb2a286,1.15,9,.32),shade:paint(0x65594d,.48,9,.32),
  lacquer:paint(0x63322c,.429,9,.156),
  plaque:paint(0x30241c,.24,10,.31),gold:paint(0xe4b662,.84,10,.66),
  copper:paint(0x9e6933,.73,10,.53),iron:paint(0x332826,.17,10,.44),
  brass:paint(0xd8a553,.83,10,.79),rope:paint(0xac0823,.54,10,.12),
  lamp:paint(0xffdc9c,2.24,11),lantern:paint(0xca3014,1.74,11),
  greyGranite:paint(0x9b9588,.07,26),granite:paint(0xb7b1a5,.08,26),vermilion:paint(0xd13a35),
  rock:paint(0x908570,.11,12),chalk:paint(0xd1c5ab,.14,12),
  well:paint(0x35362a,.04,3,.13),
  bank:paint(0xd6bea0,.271,20,.13),apron:paint(0xd6c571,.31,21,.27),
  skirt:paint(0x434239,.126,6,.29),
  runway:paint(0x646e4d,.53,13,.33),
  fan:paint(0xbab8ad,.374,27,.144),
  marble:paint(0xf3eee3,.78,14,.27),shallow:paint(0x385347,.27,15,.32),
  cable:paint(0x352e26,.036,19),cabin:paint(0x344344,.087,25,.56),
  topiary:paint(0x547536,.073,17),boxwood:paint(0x405b32,.071,17),
  petal:paint(0xe8a299,.24,4),dragon:paint(0x9fa69d,.29,4,.31),pine:paint(0x49653b,.079,2)
}

// Store an upper and lower elevation for roofs and crowns. Sampling the
// field along the live sunlight direction shades the open plinths and
// paved walks beneath the eaves, including from buildings on adjacent tiles.
function cover(s){
  const size=512,bytes=new Uint8Array(size*size*4)
  function fill(u,v,w,d,base,top,alpha,tree=false){
    const left=Math.max(0,Math.floor(2*(u-w/2+64)))
    const back=Math.max(0,Math.floor(2*(v-d/2+96)))
    const right=Math.min(size,Math.ceil(2*(u+w/2+64)))
    const front=Math.min(size,Math.ceil(2*(v+d/2+96)))
    for(let j=back;j<front;j++)for(let i=left;i<right;i++){
      const x=(i+.5-128-2*u)/w,z=(j+.5-192-2*v)/d
      const t=1-x*x-z*z
      if(tree&&t<0)continue
      const y=tree?base+(top-base)*Math.sqrt(t):top-2.1*Math.min(1,Math.max(Math.abs(x),Math.abs(z)))
      const k=(j*size+i)*4
      if(bytes[k]>(y-441)*4||base<441)continue
      bytes[k]=Math.min(255,Math.floor((y-441)*4))
      bytes[k+1]=Math.min(255,Math.floor((base-441)*4))
      bytes[k+2]=alpha
      bytes[k+3]=tree?255:0
    }
  }
  for(const p of s.halls){
    const h=p.ridge??p.eave+p.rise
    fill(p.u,p.v,p.w+2.51,p.d+2.51,p.y+p.eave-1.07,p.y+h,255)
  }
  for(const t of s.trees)fill(t.u,t.v,t.h*.83,t.h*.81,t.y+t.h*.41,t.y+t.h,205,true)
  const texture=new T.DataTexture(bytes,size,size)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

export const palaceFields=`
  ${atmosphereFields}
  uniform vec3 centre;
  uniform vec2 axis;
  uniform sampler2D rock;
  varying vec3 wp;
  varying vec2 st;
  vec3 frame(vec3 p){
    return vec3(dot(p.xz,axis),p.y,dot(p.xz,vec2(-axis.y,axis.x)));
  }
  vec3 air(vec3 rgb){
    float d=sgHaze*distance(wp,cameraPosition-centre);
    return mix(rgb,sgAir,1.-exp(-d*d));
  }
  float noise(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1067,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float joint(float x,float width){
    float aa=max(.001,fwidth(x)*.61);
    float seam=abs(fract(x+.5)-.5);
    float edge=smoothstep(-width-aa,-width+aa,seam)-smoothstep(width-aa,width+aa,seam);
    return mix(edge,2.*width,smoothstep(.33,.96,aa));
  }
`

export function vertexAt(fields='',location='position',map='uv'){
  return `
  ${fields}
  attribute vec4 pigment,inlay;
  varying vec4 dye,finish;
  varying vec2 st;
  varying vec3 wp;
  uniform vec3 centre;
  void main(){
    st=${map};
    vec3 here=${location};
    if(inlay.x==19.){
      // Antialias a subpixel strand by spreading its coverage across
      // one sample. The axis is the 3D tangent of this cable span.
      vec3 view=here-cameraPosition;
      vec3 tangent=vec3(abs(uv.x),uv.y,sqrt(max(0.,1.-uv.x*uv.x)));
      float size=clamp(.000613*length(view),.023,.423);
      vec3 across=cross(tangent,view);
      here+=across*(sign(uv.x)*size/max(.001,length(across)));
    }
    wp=here-centre;
    dye=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
    finish=inlay;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(here-cameraPosition),1.);
  }
  `
}
export const palaceVertex=vertexAt()

// Two interlocking gilded scrolls. Repeat one pair along each side
// of the stage and let mipmaps filter the paint at grazing angles.
function stageScroll(){
  const canvas=document.createElement('canvas')
  canvas.width=192
  canvas.height=384
  const ctx=canvas.getContext('2d')
  ctx.scale(192,192)
  ctx.fillStyle='#254e42'
  ctx.fillRect(0,0,1,2)
  for(const [offset,colour] of [[0,'#9e7e31'],[1,'#b2b25e']]){
    ctx.save()
    ctx.translate(offset,offset)
    ctx.scale(offset?-1:1,1)
    ctx.fillStyle=colour
    for(const dy of [-2,0,2]){
      ctx.beginPath()
      ctx.moveTo(.52,dy-.12)
      ctx.bezierCurveTo(1.18,dy+.25,1.11,dy+.92,.49,dy+.92)
      ctx.bezierCurveTo(-.17,dy+.92,-.09,dy+.12,.43,dy+.12)
      ctx.bezierCurveTo(.9,dy+.12,.9,dy+.72,.48,dy+.72)
      ctx.bezierCurveTo(.22,dy+.72,.21,dy+.35,.44,dy+.35)
      ctx.bezierCurveTo(.59,dy+.35,.62,dy+.46,.49,dy+.51)
      ctx.bezierCurveTo(.81,dy+.51,.67,dy+.21,.43,dy+.23)
      ctx.bezierCurveTo(.08,dy+.24,.08,dy+.81,.5,dy+.8)
      ctx.bezierCurveTo(.99,dy+.79,1.02,dy+.24,.21,dy-.14)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
  const texture=new T.CanvasTexture(canvas)
  texture.wrapT=T.RepeatWrapping
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=8
  return texture
}

const fragmentShader=`
  ${faceDirection}
  ${palaceFields}
  uniform sampler2D canopy,grain,scroll;
  uniform highp sampler2DArray plates;
  varying vec4 dye,finish;

  float lightPath(vec3 p){
    vec3 sun=frame(sgLightDir);
    vec3 stepTo=sun/max(sun.y,.37);
    float shadow=0.;
    for(int i=0;i<11;i++){
      float t=.61+float(i)*(.62+.105*float(i));
      vec3 pos=p+t*stepTo;
      vec4 field=texture2D(canopy,(pos.xz+vec2(64.,96.))/256.);
      float y=pos.y+18.24;
      float hit=smoothstep(-.37,.57,field.r*63.75-y)*smoothstep(-.77,.03,y-field.g*63.75);
      shadow=max(shadow,field.b*hit);
    }
    return 1.-shadow*.899;
  }

  // Below a roof or a canopy, only part of the sky is visible even
  // when the sun is behind clouds. The field stores the underside too.
  float skyAccess(vec3 p){
    vec2 uv=(p.xz+vec2(64.,96.))/256.;
    if(max(abs(uv.x-.5),abs(uv.y-.5))>.5)return 1.;
    vec4 field=texture2D(canopy,uv);
    float below=field.g*63.75-(p.y+18.24);
    float reach=smoothstep(-1.06,.11,below)*(1.-smoothstep(3.41,17.8,below));
    return 1.-field.b*reach*mix(.411,.249,field.a);
  }

  // The small high terraces are separated from the palace by hundreds
  // of metres. Intersect a few roof planes here instead of storing a
  // high-resolution shadow field over the entire mountainside.
  float occlusion(vec2 centre,vec2 halfSize,vec2 axis,float height){
    float dy=height-wp.y;
    if(dy<.03||dy>18.)return 0.;
    vec2 ray=wp.xz-centre+dy*sgLightDir.xz/max(.267,sgLightDir.y);
    vec2 p=abs(vec2(dot(ray,axis),dot(ray,vec2(-axis.y,axis.x))))-halfSize;
    return 1.-smoothstep(-.29,.42,max(p.x,p.y));
  }
  float higherRoofs(){
    if(wp.y<144.)return 1.-.85*occlusion(vec2(331.75,301.125),vec2(1.52),vec2(.63,-.776),123.92);
    if(wp.y>443.){
      float base=occlusion(vec2(562.,1048.),vec2(5.71),vec2(1.,0.),464.97);
      float top=occlusion(vec2(562.,1046.17),vec2(4.21,3.24),vec2(1.,0.),469.056);
      return 1.-.89*max(base,top);
    }
    if(wp.y<303.||wp.y>316.)return 1.;
    vec2 axis=vec2(.98832,-.1524);
    float gate=occlusion(vec2(196.58,648.37),vec2(13.56,9.19),axis,314.44);
    float hall=occlusion(vec2(201.77,679.15),vec2(11.47,7.21),axis,314.96);
    float wing=occlusion(vec2(185.02,683.13),vec2(4.21,16.85),axis,313.12);
    return 1.-.87*max(max(gate,hall),wing);
  }

  void main(){
    vec3 p=frame(wp);
    vec3 eye=normalize(cameraPosition-centre-wp);
    vec3 n=surfaceFace(wp);
    vec3 local=frame(n);
    vec2 q=abs(local.y)>.65?p.xz:abs(local.x)>.64?p.zy:p.xy;
    vec3 base=dye.rgb;
    float layer=floor(finish.x+.5),lamp=finish.y*.05,gloss=finish.z/255.;
    float dist=length(cameraPosition-centre-wp);
    float detail=1.-smoothstep(43.,152.,dist);
    float shadow=1.,soft=1.,emissive=0.;
    vec3 chips=texture2D(rock,q*.362).rgb-.5;
    vec3 dust=texture2D(grain,q*.0887).rgb-.5;
    if(layer<=4.){
      if(layer==1.||layer==3.){
        vec2 cell=layer==1.?q/vec2(.793,.52):q/vec2(.473,.162);
        cell.x+=.5*floor(cell.y);
        float value=noise(floor(cell));
        float edge=max(joint(cell.x,.006),joint(cell.y,.014));
        base*=.958+.175*(value-.5)-.44*edge;
        if(layer==3.&&abs(n.y)<.53){
          float run=texture2D(rock,q*vec2(.391,.078)).b-.5;
          base*=.92+dust.b*.79+run*1.87;
        }
        n=normalize(n+vec3(chips.r,.02,chips.g)*.22*detail);
      }
      if(layer==2.)base*=.921+chips.b*1.721+dust.b*1.53;
      else base*=.977+chips.b*.957+dust.b*.971;
      if(dist<180.&&sgDirect>.02)shadow=p.y<61.?lightPath(p):higherRoofs();
      soft=.743+.257*shadow;
    }else if(layer==5.){
      // Fired half-round tiles, staggered covers and narrow mortar seams.
      float x=st.x+.024*chips.b;
      float t=st.y+.09*dust.b;
      float upper=cos(6.283185*x);
      float rib=smoothstep(-.684,.976,upper);
      float edge=joint(t,.027);
      float cut=joint(x+.5,.056);
      float see=1.-smoothstep(.393,.916,fwidth(x));
      float aged=noise(floor(st+.5))-.5;
      base*=.956+see*(.978*(rib-.49)-.36*edge-.413*cut+.221*aged)+.97*chips.b+.757*dust.b;
      gloss+=rib*see*.394;
    }else if(layer==6.){
      base*=1.+chips.b*.69+dust.b*.78;
    }else if(layer==7.){
      vec2 beam=q*vec2(.436,.067);
      if(abs(local.y)>.44)beam=beam.yx;
      float cut=texture2D(grain,beam).b-.5;
      float bands=sin(q.x*78.+7.*cut);
      base*=.952+.96*cut+bands*.049*detail+.63*chips.b;
    }else if(layer==8.){
      base*=1.+chips.b*.69+dust.b*.58;
      soft=.997-.176*st.y;
    }else if(layer==9.){
      float bars=max(joint(st.x,.046),joint(st.y,.019));
      base=mix(base,vec3(.069,.017,.008),bars);
      lamp*=1.-.737*bars;
      emissive=.073;
    }else if(layer==10.){
      base*=1.+chips.b*.563;
    }else if(layer==11.){
      emissive=.61;
      base*=.96+.072*cos(37.7*st.x);
    }else if(layer==12.){
      float grain=texture2D(rock,q*1.06).b-.5;
      n=normalize(n+vec3(chips.r,grain,chips.g)*1.39);
      base*=1.+chips.b*1.49+grain*1.37;
    }else if(layer==13.){
      float edge=abs(st.x-.5);
      vec2 uv=vec2((edge-.184)/.282,st.y);
      vec3 paint=texture2D(scroll,uv).rgb;
      float stripe=smoothstep(.159,.162,edge)*(1.-smoothstep(.489,.495,edge));
      float band=smoothstep(.182,.185,edge)*(1.-smoothstep(.463,.467,edge));
      base=mix(base,vec3(.469,.307,.046),stripe);
      base=mix(base,paint,band);
      float rib=joint(st.y*93.,.13);
      float gap=joint(st.y*2.,.006);
      base*=1.03-.181*rib-.63*gap+dust.r*.73+chips.b*.49;
      lamp*=.47+.64*base.r;
    }else if(layer==14.){
      base*=1.+chips.b*.36+dust.b*.29;
      soft*=1.318;
      emissive=.136;
    }else if(layer==15.){
      vec2 shift=vec2(.018,.009)*sgTime;
      float water=texture2D(rock,q*.24+shift).r;
      base*=1.+(water-.5)*.94;
    }else if(layer==16.){
      // Warm exhibition wash, worn edges and the darker layer beneath
      // the floor. Use irregular relief on the individual stone faces.
      float wear=texture2D(rock,q*2.192).b-.5;
      n=normalize(n+vec3(chips.r,wear,chips.g)*.429);
      base*=1.+chips.b*1.01+dust.r*1.087+wear*1.069;
      emissive=.319+.189*max(n.y,0.);
      shadow=.18;
    }else if(layer==17.){
      // Broad, clipped shrubs. Break up each crown with two scales
      // of irregular leaf highlights and tightly shaded recesses.
      vec3 leaf=texture2D(rock,q*3.16+chips.r*.31).rgb-.5;
      float tuft=smoothstep(-.24,.17,leaf.g+.53*chips.g);
      base*=.676+.627*tuft+chips.r*.957+leaf.g*.84;
      n=normalize(n+vec3(leaf.r,leaf.b,leaf.g)*2.19);
      soft=.722+.271*tuft;
    }else if(layer==18.){
      vec2 course=q/vec2(.467,.122);
      course.x+=.5*floor(course.y);
      float seam=max(joint(course.y,.046),joint(course.x,.011));
      float wear=noise(floor(course));
      base*=.911+.271*(wear-.5)+dust.r*.856+chips.b*1.05-.717*seam;
    }else if(layer==20.){
      // Irregular fieldstones bedded in pale lime mortar.
      vec2 grid=q/vec2(.361,.263)+vec2(chips.b,dust.b)*.784;
      vec2 cell=floor(grid);
      float first=9.,second=9.,tone=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 id=cell+vec2(i,j);
        float s=noise(id);
        vec2 offset=.123+.754*vec2(s,noise(id+11.23));
        vec2 v=abs(id+offset-grid);
        float dist=length(v)+.273*max(v.x,v.y);
        second=min(second,max(first,dist));
        if(dist<first){
          first=dist;
          tone=s;
        }
      }
      float mortar=1.-smoothstep(.034,.168,second-first);
      float stains=texture2D(rock,q*vec2(.53,.071)).b;
      float low=1.-smoothstep(-.487,.289,p.y+.793*(stains-.5));
      base*=mix(.392+1.015*tone,1.59,mortar)+1.413*dust.b+1.53*chips.b;
      base*=mix(vec3(1.),vec3(.289,.334,.277),low);
      n=normalize(n+vec3(chips.x,chips.y,0.)*.865);
    }else if(layer==21.){
      vec2 uv=fract(st)-.5;
      float theta=atan(uv.x,uv.y+.0001);
      float r=length(uv);
      float petal=.177+.054*cos(5.*theta);
      float ring=1.-smoothstep(.023,.047,abs(r-petal));
      float core=1.-smoothstep(.051,.093,r);
      vec3 enamel=mix(vec3(.036,.093,.048),vec3(.535,.279,.034),step(.5,fract(st.y*.5)));
      base=mix(base,enamel,max(ring,core)*.92);
      float seam=max(joint(st.x,.022),joint(st.y*4.,.013));
      base*=.99-.38*seam-.16*joint(st.y*128.,.17)+chips.b*.64+dust.b*.82;
    }else if(layer==22.){
      vec2 cell=(p.xz-vec2(${stage.mid.toFixed(2)},${coping.drain}))/vec2(${coping.pitch},.731);
      float seam=max(joint(cell.x,.004),joint(cell.y+.5,.005));
      float cut=texture2D(rock,p.xz*2.46).b-.5;
      float wear=noise(floor(cell));
      base*=.943+.091*wear+chips.g*1.06+cut*.928-.63*seam;
      float edge=${(stage.start-coping.depth).toFixed(3)}-p.z;
      soft=.119+.881*smoothstep(.07,.237,edge+chips.g*.241);
      shadow*=mix(.161,1.,smoothstep(-.079,.091,edge));
    }else if(layer==23.){
      float grit=texture2D(rock,q*2.12).g-.5;
      float stain=texture2D(rock,q*vec2(.742,7.3)).b-.5;
      base*=.98+grit*1.74+chips.b*1.42+dust.r*1.57+stain*1.163;
      n=normalize(n+vec3(chips.g,grit,stain)*.395);
    }else if(layer==24.){
      vec2 uv=st-.5;
      float r=length(uv);
      if(r>.49)discard;
      float theta=atan(uv.y,uv.x+.0001);
      float petal=.204+.064*cos(theta*8.);
      float pattern=smoothstep(.019,.041,abs(r-petal));
      float hollow=smoothstep(.071,.119,r)*(1.-smoothstep(.363,.412,r));
      base*=1.19-.797*hollow*pattern+.42*chips.r;
    }else if(layer==26.){
      vec3 stratum=texture2D(rock,q*vec2(.174,.538)+chips.r*.039).rgb-.5;
      float crack=abs(sin(4.43*q.y+q.x+1.36*stratum.b+.46*chips.b));
      float seam=1.-smoothstep(.013,.065,crack);
      float feldspar=texture2D(rock,q*1.8).b-.5;
      base*=1.+.947*stratum.r+1.117*chips.b+1.631*feldspar-.524*seam;
      base*=mix(vec3(.77,.863,.933),vec3(1.14,1.,.891),smoothstep(-.11,.127,dust.r));
      n=normalize(n+vec3(chips.b,feldspar,stratum.g)*1.563);
    }else if(layer==27.){
      // Concentric fans of dark stone around the marble court figure.
      vec2 curb=p.xz-vec2(49.,81.41);
      vec2 d=abs(curb)-vec2(1.671,1.524);
      float u=max(d.x,d.y);
      float along=d.x>d.y?curb.y:curb.x;
      if(abs(u)<.128){
        float holes=length(vec2(u,.192*(fract(along/.192)-.5)));
        base*=.79-.571*(1.-smoothstep(.009,.031,holes))-.49*joint(along/1.152,.005);
      }else{
        vec2 tile=curb/vec2(1.327,.456);
        float x=fract(tile.x+.5*floor(tile.y))-.5;
        float t=tile.y+.426*x*x*4.;
        float radius=abs(fract(t)-.5);
        float edge=smoothstep(.162,.204,radius);
        float block=joint(atan(x,.72)*7.26,.034);
        base*=1.033-.36*edge-.451*joint(t,.031)-edge*.46*block;
      }
      base*=1.+1.317*dust.b+.924*chips.b;
    }else if(layer>39.){
      float ink=texture(plates,vec3(st.x,1.-st.y,layer-40.),-.89).r;
      if(ink<.21)discard;
      base*=smoothstep(.13,.743,ink);
      if(lamp>0.){
        emissive=.379;
        lamp+=.69;
      }else{
        float inset=texture(plates,vec3(st.x,1.-st.y-.033,layer-40.)).r;
        base*=.521+.66*inset+.39*chips.b;
      }
    }
    if(p.y<61.&&dist<180.&&layer<19.)soft*=mix(skyAccess(p),1.,smoothstep(139.,180.,dist));
    float up=.5+.5*n.y;
    vec3 sky=mix(vec3(.162,.169,.185),vec3(.524,.571,.631),up);
    float direct=max(0.,dot(sgLightDir,n))*sgDirect*shadow;
    float wet=sgWet*(.38+.61*up);
    // A bright stratus ceiling fills the open terraces from the entire
    // hemisphere. Reduce that lobe under eaves, for rain and at twilight.
    float cloud=sgOvercast*(1.-sgRain)*smoothstep(.038,.398,sgSolar.y);
    float scatter=cloud*(.11+.86*up*up);
    float ceramic=step(4.5,layer)*step(layer,6.5);
    float openAir=.46+.54*smoothstep(.45,.92,soft);
    float pale=layer==1.||layer==18.?.234:.22;
    if(layer==4.||layer==20.)pale=.571;
    if(layer==13.)pale=.436;
    vec3 skylight=sky*(1.-.16*sgOvercast);
    skylight+=vec3(1.057,1.,.946)*scatter*(pale+.36*ceramic)*openAir;
    vec3 daylight=skylight*soft+sgSunTint*direct*(.966-.139*up*smoothstep(.38,.86,sgDirect));
    vec3 glow=vec3(1.,.566,.241);
    vec3 night=vec3(.024,.037,.073)*(.69+up)+glow*lamp*(.46+.37*up);
    vec3 colour=base*(mix(daylight,night,sgNight)+glow*emissive)*dye.a*(1.-.23*wet);
    if(layer==10.&&gloss>.56)colour+=base*(.182+.127*up);
    float shiny=gloss+.23*wet;
    float highlight=pow(max(0.,dot(normalize(eye+sgLightDir),n)),37.+46.*gloss);
    colour+=shiny*shiny*highlight*sgSunTint*direct*.74;
    colour+=shiny*.074*pow(max(0.,1.-abs(dot(n,eye))),3.)*sky;
    if(layer==10.&&gloss>.74){
      float h=reflect(-eye,n).y;
      colour+=base*sgDay*.529*smoothstep(.04,.331,h);
    }
    if(layer==25.){
      float height=reflect(-eye,n).y;
      vec3 scene=mix(vec3(.057,.081,.053)*sgDay,sgAir,smoothstep(-.13,.263,height));
      colour+=scene*.184;
    }
    if(layer==19.)colour=mix(colour,sgAir,.911*smoothstep(24.,228.,dist));
    gl_FragColor=vec4(air(colour),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function palette(u){
  return {...u,rock:{value:plate('rock')},centre:{value:new T.Vector3(lake.x,lake.y,lake.z)},
    axis:{value:new T.Vector2(Math.cos(lake.angle),Math.sin(lake.angle))}}
}

const cache=new WeakMap()
export function palaceFinish(s,u){
  if(cache.has(u))return cache.get(u)
  const material=new T.ShaderMaterial({
    uniforms:{...palette(u),grain:{value:plate('wood')},scroll:{value:null},plates:{value:null},canopy:{value:cover(s)}},
    side:T.DoubleSide,vertexShader:palaceVertex,fragmentShader
  })
  material.onBeforeCompile=()=>{
    material.uniforms.plates.value??=atlas(u)
    material.uniforms.scroll.value??=stageScroll()
  }
  cache.set(u,material)
  return material
}
