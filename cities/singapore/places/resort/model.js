// Blender pack reader. Normals preserve curved shells and hard aluminium
// corners. Sub-centimetre positions are relative to each building section.
import * as T from 'three'
import {surveyBounds} from '../../../../src/models/structures/buffer.js'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from '../buildings/glass.js'
import {nightResort} from '../../render/night.js'
import {landmarkTime} from '../landmarks/model.js'

function buffer(text){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
  const data=atob(text),out=new Uint8Array(data.length)
  for(let j=0;j<data.length;j++)out[j]=data.charCodeAt(j)
  return out
}
const shades=new WeakMap()
function lut(palette){
 let table=shades.get(palette)
 if(!table){
   table=palette.map(([r,g,b,k])=>{
     const c=new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace)
     return [Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),k]
   })
   shades.set(palette,table)
 }
 return table
}
function restore(desc,palette){
  const [name,span,cast,origin,scale,vc,ic,data]=desc
  const raw=data instanceof Uint8Array?data:unzlibSync(buffer(data)),view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  const point=new Float32Array(vc*3),color=new Uint8Array(vc*3),normal=new Int8Array(vc*3),mat=new Uint8Array(vc)
  const table=lut(palette),fac=1/scale
  const g=new T.BufferGeometry()
  for(let i=0,k=0,j=0;i<vc;i++,k+=10,j+=3){
    const c=table[raw[k+9]]
    point[j]=origin[0]+view.getInt16(k,true)*fac
    point[j+1]=origin[1]+view.getInt16(k+2,true)*fac
    point[j+2]=origin[2]+view.getInt16(k+4,true)*fac
    color[j]=c[0];color[j+1]=c[1];color[j+2]=c[2];mat[i]=c[3]
    normal[j]=view.getInt8(k+6);normal[j+1]=view.getInt8(k+7);normal[j+2]=view.getInt8(k+8)
  }
  g.setAttribute('position',new T.BufferAttribute(point,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  g.setAttribute('color',new T.BufferAttribute(color,3,true))
  g.setAttribute('surface',new T.BufferAttribute(mat,1))
  const ix=raw.buffer.slice(raw.byteOffset+vc*10,raw.byteOffset+raw.byteLength)
  g.setIndex(new T.BufferAttribute(vc>=65536?new Uint32Array(ix,0,ic):new Uint16Array(ix,0,ic),1))
  surveyBounds(g)
  g.name=name
  return {g,span,cast,name}
}

// The warm precast concrete, glass fins, steel and timber use different
// micro-roughness. Deeply recessed rooms have a subdued lamp reflection.
const finish=`
 uniform sampler2D deckField,roofField,walkField;
 uniform vec4 deckScale,roofScale,walkScale;
 varying float surfaceClass;
 uniform float resortTime;
 vec3 roomGlass(vec3 eye,vec3 normalDir,vec3 outgoing,vec3 base,float d,float facing,float fin){
   vec3 reflected=reflect(-eye,normalDir);
   float tone=clamp(base.r*7.1+.077,0.,1.);
   reflected.y+=.009*(tone-.349);
   vec3 sky=reflectedGlazing(reflected,worldBlock,d,tone);
   // Resolve the actual district to the west of the hotel. Distant office
   // towers can be reflected above the retail roof, across the open bay.
   float shadow=0.,distanceToTower=0.;vec2 horizon=vec2(0.);
   if(reflected.y<.47&&reflected.y>-.42&&reflected.x<-.19&&d<1340.){
     for(int i=0;i<9;i++){
       float t=463.+float(i)*88.;
       vec2 q=worldBlock.xz+t*reflected.xz;
       vec2 uv=(q+vec2(37892.,24580.))/vec2(61440.,40960.);
       float occ=textureLod(sgHeights,uv,.84).r;
       float Y=worldBlock.y+t*reflected.y;
       float H=occ*103.+smoothstep(.83,1.,occ)*124.;
       float s=smoothstep(Y-7.,Y+7.,H)*(1.-smoothstep(.0,19.,-Y));
       if(s>shadow+.075){shadow=s;distanceToTower=t;horizon=q;}
     }
     float line=dot(horizon,vec2(.694,.329));
     float height=worldBlock.y+distanceToTower*reflected.y;
     float concrete=lot(floor(horizon*.033));
     float strip=.8+.085*cos(.971*line)+.109*sin(1.73*height);
     vec3 bulk=mix(vec3(.052,.094,.139),vec3(.251,.321,.34),concrete);
     sky=mix(sky,bulk*strip,shadow*.812*(1.-smoothstep(982.,1340.,d)));
   }
   float fresnel=.174+.546*pow(1.-facing,3.49);
   float pale=smoothstep(.121,.341,base.r);
   vec3 veil=mix(vec3(.46,.652,.761),vec3(.71,.804,.864),pale);
   float rain=.93+.176*texture2D(sgGrain,worldBlock.xy*vec2(.058,.012)).r;
   vec3 reflectedLight=sky*veil*rain;
   float glaze=.139+fresnel+.055*tone;
   glaze=mix(glaze,min(1.,glaze+.291),fin);
   vec3 room=outgoing*mix(.71,.791,pale)+base*.189;
   vec3 tinted=mix(room,reflectedLight,glaze);
   if(surfaceClass>9.5&&surfaceClass<10.5){
     vec2 tangent=vec2(normalDir.z,-normalDir.x);
     float coord=dot(worldBlock.xz,tangent);
     float row=(worldBlock.y-16.05)/3.51118;
     vec2 uv=vec2(coord*.727,row);
     float curtain=lot(floor(uv*.998));
     float reveal=abs(fract(row)-.5);
     float inner=smoothstep(.315,.481,reveal);
     float away=smoothstep(98.,860.,d);
     float visible=1.-smoothstep(.25,.849,length(fwidth(uv)));
     float inside=(.914+.126*curtain)*(.968-.207*inner);
     vec3 roomDetail=vec3(.179,.161,.128)*smoothstep(.931,.981,curtain);
     tinted=mix(tinted,tinted*inside+roomDetail*.227,.604*visible);
     tinted=mix(tinted,tinted*vec3(.94,.906,.876)+vec3(.012,.011,.008),.45+.4*away);
   }
   return tinted;
 }
 vec3 timberFinish(vec3 local,vec3 n,vec3 lit){
   vec2 st=local.xz+vec2(.2,.09)*local.y;
   vec2 uv=st*vec2(.64,6.19);
   uv.x+=floor(uv.y)*.413;
   float fade=1.-smoothstep(.14,.96,length(fwidth(uv)));
   vec2 edge=abs(fract(uv)-.5);
   float line=smoothstep(.432,.5,max(edge.y,edge.x));
   float seam=lot(floor(uv));
   vec2 stripe=texture2D(sgGrain,st*vec2(.117,1.94)).rg;
   return lit*(1.+fade*(.261*(seam-.5)-.52*line+.42*(stripe.r-.5))+.071*(stripe.g-.5));
 }
 vec3 stoneFinish(vec3 local,vec3 lit,float salt){
   vec2 uv=local.xz*vec2(.834,1.415);
   vec2 g=abs(fract(uv)-.5);
   float width=max(.014,.67*length(fwidth(uv)));
   float seam=smoothstep(.5-width,.501,max(g.x,g.y));
   float fade=1.-smoothstep(.101,.48,width);
   float panel=lot(floor(uv));
   vec2 grain=texture2D(sgGrain,local.xz*vec2(.13,.167)).rg;
   return lit*(1.+fade*(.102*(panel-.5)-.23*seam)+salt*(grain.x-.5)+.18*(grain.y-.5));
 }
 vec3 poolFinish(vec3 local,vec3 eye){
   vec2 t=local.xz;
   vec2 a=texture2D(sgGrain,t*vec2(.311,.157)+resortTime*vec2(-.029,.049)).rg-.5;
   vec2 b=texture2D(sgGrain,t.yx*.154+resortTime*vec2(.037,-.053)).rg-.5;
   vec2 c=texture2D(sgGrain,t*vec2(1.31,.7)+resortTime*vec2(.09,.037)).rg-.5;
   vec2 swell=vec2(cos(t.x*.94+resortTime*.61)+sin(t.y*3.42-resortTime*1.82),
                   sin(t.y*1.87+resortTime*1.376)+cos(t.x*1.83-resortTime*.97));
   vec3 n=normalize(vec3((a.x+b.x)*.241+c.x*.041,1.,(a.y+b.y)*.328+c.y*.046)+vec3(swell.x,0.,swell.y)*.017);
   vec3 ray=reflect(-eye,n);float d=length(cameraPosition-worldBlock);
   ray.y=sqrt(ray.y*ray.y+.0031);
   float edge=pow(1.-clamp(dot(eye,n),0.,1.),4.);
   float spark=pow(max(dot(ray,sgLightDir),0.),242.);
   vec3 sky=reflectedGlazing(ray,worldBlock,d,.62);
   vec2 uv=t*vec2(6.332,6.33)+n.xz;
   float grid=smoothstep(.452,.5,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
   float glimmer=1.-smoothstep(.086,.66,length(fwidth(uv)));
   vec3 bed=vec3(.017,.291,.337)*(1.-glimmer*.17*grid)+.123*(a.x+b.y)+.021*swell.y;
   return mix(bed,sky,.167+.833*edge)+spark*sgDirect*sgSunTint;
 }
 vec3 rainOculus(vec3 local,vec3 eye){
   vec2 p=local.xz+vec2(59.224,211.59);
   float r=length(p);
   float a=atan(p.y,p.x)+.58*log(1.+r*r)+resortTime*.275;
   vec2 drift=vec2(cos(a),sin(a))*r;
   vec2 b0=texture2D(sgGrain,drift*.369+vec2(.0,resortTime*.164)).rg-.5;
   vec2 b1=texture2D(sgGrain,drift*vec2(.93,.318)-resortTime*.122).rg-.5;
   float froth=.6*smoothstep(9.6,11.,r)+1.-smoothstep(1.04,2.67,r);
   float wave=sin(9.4*r+2.5*resortTime+17.*a+1.23*b1.x);
   vec2 nXZ=-p/r*(.13+wave*.056)+(.216+froth*.372)*(b0+b1);
   vec3 n=normalize(vec3(dot(nXZ,vec2(.410322,.911941)),1.,dot(nXZ,vec2(-.911941,.410322))));
   vec3 ray=reflect(-eye,n);
   float f=pow(1.-clamp(dot(eye,n),0.,1.),3.84);
   vec3 sky=reflectedGlazing(ray,worldBlock,length(cameraPosition-worldBlock),.37);
   vec3 core=mix(vec3(.019,.053,.062),vec3(.069,.245,.244),smoothstep(1.23,9.,r));
   vec3 water=mix(core,sky,.256+.642*f);
   float white=smoothstep(.05,.52,b1.y+b0.y+wave*.117);
   return mix(water,vec3(.763,.852,.843),froth*white*.781);
 }
`
const lighting=`
  vec3 wNormal=inverseTransformDirection(normal,viewMatrix);
  vec3 eyeWS=normalize(cameraPosition-worldBlock);
  float incidence=abs(dot(eyeWS,wNormal));
  float radius=length(vViewPosition);
  float fleck=surfaceFleck(worldBlock,wNormal);
  float classID=floor(surfaceClass+.5);
  vec3 raw=diffuseColor.rgb;
  vec3 lit=outgoingLight*(.516+.484*exposureAbove(worldBlock));
  vec3 offset=worldBlock-vec3(-2376.,2.,-954.);
  vec3 local=vec3(dot(offset.xz,vec2(.410322,-.911941)),offset.y,dot(offset.xz,vec2(.911941,.410322)));
  if(classID==1.||classID==8.||classID==10.){
    lit=roomGlass(eyeWS,wNormal,lit,raw,radius,incidence,classID==8.?1.:0.);
  }else if(classID==2.){
    float f=pow(1.-incidence,2.97);
    vec3 ray=reflect(-eyeWS,wNormal);
    vec3 high=mix(vec3(.143,.173,.187),vec3(.625,.724,.789),smoothstep(-.18,.31,ray.y));
    float flash=pow(max(dot(ray,sgLightDir),0.),92.);
    lit=mix(lit,high*sqrt(raw),.076+.291*f)+.35*sgDirect*flash;
    lit*=mix(1.,fleck,.135);
  }else if(classID==3.){
    lit=timberFinish(local,wNormal,lit);
  }else if(classID==4.){
    lit=poolFinish(local,eyeWS);
  }else if(classID==9.){
    lit=rainOculus(local,eyeWS);
  }else if(classID==11.){
    lit=mix(lit,vec3(.086,.143,.168),smoothstep(107.,466.,radius)*.87);
  }else if(classID==12.||classID==13.){
    lit=stoneFinish(local,lit,classID==13.?.174:.573);
  }else if(classID==15.){
    vec3 ray=reflect(-eyeWS,wNormal);
    vec3 sky=reflectedGlazing(ray,worldBlock,radius,.31);
    float luma=dot(sky,vec3(.2126,.7152,.0722));
    vec3 clouds=mix(vec3(luma),sky,.296);
    float band=smoothstep(.26,.803,abs(wNormal.y));
    float edge=pow(1.-incidence,3.147);
    vec3 shade=mix(vec3(.079,.113,.119),vec3(.347,.381,.384),band);
    lit=mix(lit*vec3(.891,.881,.861),shade,.61);
    lit=mix(lit,clouds*vec3(.72,.761,.762),.164+.21*edge);
    lit*=.952+.178*raw.r;
  }else if(classID==16.){
    vec3 ray=reflect(-eyeWS,wNormal);
    vec3 sky=reflectedGlazing(ray,worldBlock,radius,.82);
    float lum=dot(sky,vec3(.261,.651,.088));
    float u=dot(local.xz,vec2(-.983,.214));
    float fac=dot(eyeWS,wNormal);
    float q=u+1.28*dot(eyeWS,vec3(-.853,0.,-.522))/max(.287,abs(fac));
    vec2 uv=vec2(q*.423,local.y*.244);
    vec2 bay=fract(uv);
    float blinds=lot(floor(uv));
    float frame=smoothstep(.021,.082,min(min(bay.x,1.-bay.x),min(bay.y,1.-bay.y)));
    float warm=step(.586,blinds)*smoothstep(.127,.44,bay.y);
    vec3 inner=mix(vec3(.021,.028,.029),vec3(.161,.111,.066),warm);
    float spot=smoothstep(.919,.989,cos(q*3.7+blinds))*(1.-smoothstep(.0,.076,abs(bay.y-.744)));
    inner+=spot*vec3(.461,.286,.073);
    float nearGlass=1.-smoothstep(42.,218.,radius);
    lit=mix(lit*.538,inner*(.374+frame*.626),.627*nearGlass);
    lit+=mix(sky,vec3(lum),.36)*(.123+.216*pow(1.-incidence,2.74));
  }else if(classID==14.){
    vec3 viewRay=reflect(-eyeWS,wNormal);
    vec2 uv=vec2(dot(local.xz,vec2(.618,.754)),local.y);
    vec3 grain=texture2D(sgGrain,uv*vec2(.027,6.38)).rgb-.502;
    vec3 shine=mix(vec3(.046,.051,.056),vec3(.61,.644,.661),smoothstep(-.44,.58,viewRay.y));
    float lobe=pow(abs(dot(viewRay,normalize(vec3(.153,.162,.93)))),11.);
    lit=mix(lit,raw*shine,.269)+raw*(grain.g*.641+lobe*.92);
  }else if(classID==17.){
    vec3 p=worldBlock-vec3(-2540.76,2.,-1226.89);
    float a=atan(p.z,p.x)-.0925;
    float ridge=abs(fract(a*1.59154943+.5)-.5)*2.;
    float crease=smoothstep(.732,.997,ridge)*(1.-smoothstep(21.,39.,p.y));
    float diffuse=.716+.284*smoothstep(7.6,24.,p.y);
    float fresnel=pow(1.-incidence,3.2);
    float gloss=.5+.5*max(wNormal.y,.0);
    vec3 veil=raw*(vec3(.213,.245,.281)+vec3(.656,.611,.548)*max(.0,dot(wNormal,sgLightDir)));
    lit=mix(lit,veil,.264)*diffuse*(1.-.168*crease)*mix(1.,fleck,.061);
    lit+=gloss*fresnel*vec3(.083,.121,.15);
    lit+=vec3(.064,.067,.069)*smoothstep(17.,37.,p.y);
  }else if(classID==18.){
    vec2 q=worldBlock.xz+vec2(2540.76,1226.89);
    float t=resortTime;
    vec2 ripple=texture2D(sgGrain,q*vec2(.23,.36)+t*vec2(.044,-.013)).rg-.5;
    ripple+=vec2(sin(q.x*8.+q.y*2.09+t*.94),sin(q.y*11.1-q.x*1.32-t*1.42))*.043;
    ripple+=.37*(texture2D(sgGrain,q*.156+t*vec2(-.018,.009)).gr-.5);
    vec3 ray=reflect(-eyeWS,normalize(vec3(ripple.x*.233,1.,ripple.y*.237)));
    vec3 sky=reflectedGlazing(ray,worldBlock,radius,.7);
    // Intersect the reflected ray with the splayed lower gallery and its
    // paired white struts. The upper gallery is visible above its roofline
    // and the dark lobby is visible between the feet of the diagrid.
    float a=dot(ray.xz,ray.xz)-.061*ray.y*ray.y;
    float b=dot(q,ray.xz)-3.292*ray.y;
    float det=b*b-a*(dot(q,q)-180.2);
    float dist=(-b-sqrt(max(det,0.)))/max(a,.001);
    float f=ray.y*dist;
    vec2 hit=q+ray.xz*dist;
    float phase=abs(fract((atan(hit.y,hit.x)-.0925)*1.591549+.5)-.5);
    float strut=1.-smoothstep(.017,.052,abs(phase-f*.0417));
    float lobby=smoothstep(.12,.28,phase)*.56+.41;
    vec3 reflection=mix(vec3(.016,.044,.063)*lobby,vec3(.361,.362,.331),strut);
    float inRing=step(.0,dist)*smoothstep(-.8,1.,det)*(1.-smoothstep(8.3,9.7,f));
    float petal=length(q+ray.xz*(11.5/max(ray.y,.036)));
    reflection=mix(mix(sky*.823,vec3(.176,.192,.214),1.-smoothstep(22.,31.,petal)),reflection,inRing);
    float light=.17+.662*pow(1.-incidence,2.66);
    lit=mix(vec3(.018,.055,.046),reflection,light)*(.969+.42*ripple.x);
  }else if(classID==19.){
    vec3 reflected=reflect(-eyeWS,wNormal);
    vec3 sky=reflectedGlazing(reflected,worldBlock,radius,.5);
    lit=mix(lit,sky*vec3(.413,.517,.59),.129+.311*pow(1.-incidence,3.));
  }else if(classID==20.){
    // Low-emissivity double glazing over the garden. The canopy line
    // sits several metres behind the glass, moving with the viewing ray.
    vec3 reflected=reflect(-eyeWS,wNormal);
    reflected.y+=.14*(raw.r-.064);
    vec3 sky=reflectedGlazing(reflected,worldBlock,radius,.5);
    float luma=dot(sky,vec3(.258,.644,.098));
    float angle=pow(1.-incidence,2.76);
    vec3 pane=worldBlock-3.06*eyeWS/max(.42,incidence);
    vec2 choice=vec2(dot(pane.xz,vec2(.348,.937)),pane.y);
    float leaves=texture2D(sgGrain,choice*vec2(.077,.061)).g;
    float hedge=texture2D(sgGrain,pane.xz*.017).b;
    float green=1.-smoothstep(8.07,15.12,worldBlock.y+2.86*leaves-14.8*hedge);
    float shade=.133+.128*abs(wNormal.y);
    vec3 interior=mix(vec3(.048,.083,.076),vec3(.046,.071,.042),green);
    float value=.824+1.76*raw.r;
    interior*=value*(.386+.821*leaves+.348*hedge);
    lit=mix(interior,mix(vec3(luma),sky,.364),shade+.277*angle);
    lit*=.804+.296*value;
  }else if(classID==21.){
    // Powder coating varies between the Grove, Silver Garden and the
    // Golden Garden, with the shared strut geometry retained as instances.
    float tone=dot(lit,vec3(.37,.431,.199));
    vec3 metal=worldBlock.z< -952.?vec3(2.894,3.138,3.22):
               worldBlock.x> -1883.?vec3(3.113,1.804,.69):vec3(0.);
    if(metal.x>0.)lit=metal*tone;
    lit+=pow(1.-incidence,2.23)*vec3(.044,.058,.064);
    lit*=.892+.108*fleck;
  }else if(classID==22.){
    vec2 spot=vec2(dot(worldBlock.xz,vec2(.796,.663)),worldBlock.y);
    float clump=texture2D(sgGrain,spot*.126).b;
    float moss=texture2D(sgGrain,spot*.852).r;
    float glazing=.43+.79*clump+.334*moss;
    lit*=glazing*vec3(.871,.923,.877);
    lit+=vec3(.009,.022,.006)*clump;
  }else if(classID==23.){
    vec2 p=worldBlock.xz+vec2(2011.,768.);
    vec2 grid=vec2(dot(p,vec2(.83,.557)),dot(p,vec2(-.557,.83)))*vec2(12.7,17.4);
    vec2 seam=abs(fract(grid)-.5);
    float fade=1.-smoothstep(.09,.69,max(fwidth(grid.x),fwidth(grid.y)));
    float gap=smoothstep(.02,.122,min(seam.x,seam.y));
    lit*=.703+.39*fade*(.61-gap);
  }else if(classID==24.){
    vec3 ray=reflect(-eyeWS,wNormal);
    vec3 sky=reflectedGlazing(ray,worldBlock,radius,.63);
    vec3 lining=mix(vec3(.021,.048,.064),vec3(.145,.201,.223),smoothstep(-.8,.7,ray.y));
    lit=mix(lining,sky*vec3(.62,.733,.793),.226+.571*pow(1.-incidence,2.4));
  }else if(classID==25.){
    vec2 spot=vec2(dot(worldBlock.xz,vec2(.78811,-.61553)),dot(worldBlock.xz,vec2(.61553,.78811)));
    vec2 cells=spot*vec2(27.83,22.43);
    float groove=abs(fract(cells.x)-.5);
    float nearFloor=1.-smoothstep(.07,.55,max(fwidth(cells.x),fwidth(cells.y)));
    lit*=.923+nearFloor*(.171*smoothstep(.041,.143,groove)-.107)+.283*(fleck-1.);
  }else if(classID==26.){
    vec2 grain=texture2D(sgGrain,worldBlock.xz*vec2(.171,.183)).rg;
    float pores=texture2D(sgGrain,local.xz*.483).r;
    float stain=texture2D(sgGrain,local.xz*vec2(.021,.036)).g;
    lit*=.983+.206*(grain.r-.5)+.107*(grain.g-.5)+.243*(pores-.5)+.216*(stain-.5);
  }else if(classID==7.){
    lit+=raw*.286;
  }else{
    lit*=mix(1.,fleck,classID==0.?.376:.654);
    if(classID==6.)lit*=.69;
  }
  if(classID!=4.&&classID!=9.){
    float weight=0.;
    if(local.y>206.94&&local.y<207.74){
      float exposure=texture2D(deckField,(local.xz-deckScale.xy)*deckScale.zw).r;
      weight=(1.-smoothstep(207.219,207.72,local.y))*(1.-exposure);
    }else if(local.y>24.775&&local.y<25.39){
      float exposure=texture2D(roofField,(local.xz-roofScale.xy)*roofScale.zw).r;
      weight=(1.-smoothstep(24.962,25.39,local.y))*(1.-exposure);
    }else if(local.y<1.13&&local.z<-66.){
      float exposure=texture2D(walkField,(local.xz-walkScale.xy)*walkScale.zw).r;
      weight=(1.-smoothstep(.271,1.13,local.y))*(1.-exposure);
    }
    lit*=1.-min(.676,weight);
  }
  ${nightResort}
  if(classID==27.){
    // Recessed SkyPark basin. The transparent sheet above and the swimmer
    // are separate drawables; this is only the submerged ceramic lining.
    vec2 UV=abs(wNormal.y)>.65?local.xz:
      vec2(dot(worldBlock.xz,vec2(wNormal.z,-wNormal.x)),worldBlock.y);
    vec2 glazed=UV/.097;
    float footprint=max(fwidth(glazed.x),fwidth(glazed.y));
    float visible=1.-smoothstep(.258,1.09,footprint);
    vec2 joint=.5-abs(fract(glazed)-.5);
    float glaze=smoothstep(.009,.027+.31*min(footprint,.33),min(joint.x,joint.y));
    float chip=lot(floor(glazed));
    float depth=clamp((209.184-worldBlock.y)/1.23,.0,1.);
    vec2 waterUV=local.xz+.66*depth*sgLightDir.xz;
    float phase=resortTime*.394;
    vec2 ripple=texture2D(sgGrain,waterUV*.045+vec2(.021,-.036)*phase).rg-.5;
    vec2 w=waterUV*6.32+2.283*ripple;
    vec2 bends=vec2(sin(w.y*.468-phase),cos(w.x*.636+.647*phase));
    float caustic=abs(sin(w.x+1.123*bends.x+phase)+cos(w.y+1.113*bends.y-phase*.411));
    float focus=(1.-smoothstep(.01,.178,caustic))*(1.-smoothstep(8.,65.,radius));
    vec3 poolTint=mix(vec3(.061,.298,.314),raw,.57);
    vec3 ceramic=outgoingLight*.72+poolTint*(.38+focus*.47*sgDirect);
    float lampDistance=abs(fract((local.x+92.388)/6.288+.5)-.5)*6.288;
    float lampGlow=1.-smoothstep(.02,2.717,lampDistance);
    ceramic+=poolTint*sgNight*(.476+lampGlow*.36+.219*focus);
    ceramic*=1.+visible*(.189*(chip-.5)-.247*(1.-glaze));
    lit=ceramic*mix(vec3(1.),vec3(.714,.941,.992),depth);
  }
  outgoingLight=lit;
`
const finishes=new WeakMap()
export function resortFinish(sg,shading=[]){
 if(finishes.has(sg))return finishes.get(sg)
 const fields={}
 for(const [key,w,h,x,z,u,v,packed] of shading){
   const tex=new T.DataTexture(unzlibSync(buffer(packed)),w,h,T.RedFormat)
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.generateMipmaps=true;tex.needsUpdate=true
   fields[key+'Field']={value:tex}
   fields[key+'Scale']={value:new T.Vector4(x,z,1/u,1/v)}
 }
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:44,specular:0x0f0f0f})
 m.customProgramCacheKey=()=> 'Singapore.MarinaBay.Sands.v1'
 m.onBeforeCompile=s=>{
   blockUniforms(s,sg);s.uniforms.resortTime=landmarkTime
   Object.assign(s.uniforms,fields)
   s.vertexShader=blockVertex+'attribute float surface;\nvarying float surfaceClass;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     ${blockWorld}
     surfaceClass=surface;
   `)
   s.fragmentShader=blockFragment+finish+s.fragmentShader.replace('#include <opaque_fragment>',lighting+'\n#include <opaque_fragment>')
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=surfaceClass==26.?.262:surfaceClass==25.?.214:surfaceClass==12.?.196:.981;')
 }
 finishes.set(sg,m)
 return m
}

const decoded=new WeakMap()
const parapet=new T.MeshPhongMaterial({color:0xb9d6dc,shininess:92,specular:0x85939a,
 side:T.DoubleSide,transparent:true,opacity:.157,depthWrite:false})
parapet.forceSinglePass=true
export function sections(root,sg,source,palette,shading,assembly){
 const m=resortFinish(sg,shading),result=[]
 for(const item of source){
   let piece=decoded.get(item)
   if(!piece){
     piece=restore(item,palette);decoded.set(item,piece)
     if(item[7] instanceof Uint8Array)item[7]=null
   }
   const {g,name,cast,span}=piece
   const set=assembly?.get(name.split(' / ')[0])
   const mesh=set?new T.InstancedMesh(g,m,set.length):new T.Mesh(g,name.endsWith('guard glass')?parapet:m)
   if(set)for(let i=0;i<set.length;i++)mesh.setMatrixAt(i,set[i])
   mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true
   root.add(mesh)
   if(span)result.push({mesh,span})
 }
 return result
}
