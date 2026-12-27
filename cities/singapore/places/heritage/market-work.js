import * as T from 'three'
import {CityKit,tau} from '../../streets/kit.js'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
import {M} from './market-plan.js'
const {sin,cos,min,max,round,abs,hypot}=Math
// Tags 0..25 coincide with the architectural export. Other values are
// used only on the counters and the four textile/paper surface treatments.
const pigment=(s,n)=>s+n*16777216
export const grain=c=>pigment(c,3),brass=pigment(0xc39753,24),cane=pigment(0xac8058,3),teak=pigment(0x745038,3),mahogany=pigment(0x553b29,3)
export const bronze=pigment(0x66503a,2),metal=pigment(0xbdbbb1,2),muted=0x372c22,paint=0xe9dbbb
export const opal=pigment(0xffedcc,4),china=c=>pigment(c,28),stone=c=>pigment(c,8),porch=pigment(0xd0c7a6,27),inlay=pigment(0xe9dbbe,26)
export const woven=c=>pigment(c,29),leaf=c=>pigment(c,30),screen=c=>pigment(c,31)
export class Fit extends CityKit{
 marks=[]
 face(c,a,b,e,d,shade=1){
    super.face(c&0xffffff,a,b,e,d,shade)
    const n=c>>>24
    this.marks.push(n,n,n)
    if(d)this.marks.push(n)
 }
 lathe(c,x,h,z,p,n=10,seal=true){
    let prev
    for(const [y,r] of p){
       const cur=[]
       for(let i=0;i<n;i++)cur.push([x+cos(tau*i/n)*r,h+y,z+sin(tau*i/n)*r])
       for(let i=0;i<n;i++){
          const j=(i+1)%n
          if(prev)this.face(c,prev[i],cur[i],cur[j],prev[j])
          else if(seal)this.face(c,cur[i],cur[j],[x,h+y,z],null,.79)
       }
       prev=cur
    }
    if(seal)for(let i=0;i<n;i++)this.face(c,prev[(i+1)%n],prev[i],[x,prev[0][1],z])
 }
 // Extruded quarter arcs. The surface follows the actual cabinet corner,
 // including the front edge, so grazing-angle shots retain the highlight.
 wrap(c,x,h,z,w,d,t,r=.052,count=4){
   let a,b
   const top=[x,h+t*.5,z],low=[x,h-t*.5,z]
   for(let i=0;i<=4*(count+1);i++){
     const q=Math.floor(i/(count+1))%4,u=i%(count+1),angle=(q+u/count)*tau/4
     const px=x+(w*.5-r)*([1,-1,-1,1][q])+r*cos(angle)
     const pz=z+(d*.5-r)*([1,1,-1,-1][q])+r*sin(angle)
     const A=[px,top[1],pz],B=[px,low[1],pz]
     if(a){
       this.face(c,b,a,A,B,.938)
       this.face(c,A,a,top)
       this.face(c,b,B,low,null,.71)
     }
     a=A;b=B
   }
 }
 pipe(c,pts,r,n=6){
   for(let i=1;i<pts.length;i++)this.rod(c,pts[i-1],pts[i],r,r,n)
 }
 build(root,mat,name,cast=false){
   const m=this.put(root,name,cast,mat)
   if(m)m.geometry.setAttribute('finish',new T.Uint8BufferAttribute(this.marks,1))
   return m
 }
}
// Contact shading at the foot of the pilasters, furniture and display cases.
// Reuse the obstruction drawings rather than painting the same shape twice.
function contact(shop){
 const w=512,h=336,array=new Uint8Array(w*h)
 array.fill(255)
 const add=(x,z,a,b,s=.179,weight=.63)=>{
   const ix=x*20+86,iz=z*20+22
   const A=a*10,B=b*10,R=s*20
   for(let i=max(0,Math.floor(iz-B-R));i<=min(h-1,Math.ceil(iz+B+R));i++)
   for(let j=max(0,Math.floor(ix-A-R));j<=min(w-1,Math.ceil(ix+A+R));j++){
     const d=hypot(max(0,abs(j-ix)-A),max(0,abs(i-iz)-B))
     if(d>=R)continue
     const k=i*w+j
     array[k]=min(array[k],round(255*(1-weight*(1-d/R)**1.73)))
   }
 }
 for(const p of shop.props){
   if(p.platform||p.bot>2)continue
   const coords=[]
   for(let k=0;k<p.pts.length;k+=2)coords.push(M.at(p.pts[k],p.pts[k+1]))
   const x=coords.map(q=>q[0]),z=coords.map(q=>q[1])
   const X=max(...x),Y=min(...x),Z=max(...z),W=min(...z)
   const edge=p.h<.945?.296:.413
   add((X+Y)/2,(Z+W)/2,X-Y,Z-W,edge,p.h<.92?.34:.613)
 }
 const map=new T.DataTexture(array,w,h,T.RedFormat)
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const localUniforms=`
 uniform vec2 pgCorner,pgAxis;
 varying vec3 pgPoint;
 varying float pgTag;
`
const pgProjection=`
 vec4 shopTransformed=vec4(transformed,1.);
 #ifdef USE_INSTANCING
   shopTransformed=instanceMatrix*shopTransformed;
 #endif
 vec3 room=(modelMatrix*shopTransformed).xyz;
 vec2 xz=room.xz-pgCorner;
 pgPoint=vec3(dot(xz,pgAxis),room.y-2.148,dot(xz,vec2(-pgAxis.y,pgAxis.x)));
`
function common(sg){
 return {...weatherUniforms(sg),pgCorner:{value:new T.Vector2(M.x,M.z)},pgAxis:{value:new T.Vector2(cos(M.angle),sin(M.angle))}}
}
const bricks=`
 float rule(float u,float r) {
   float f=max(.000001,fwidth(u))*.594;
   return (1.-smoothstep(r-f,r+f,abs(fract(u+.5)-.5)))*min(1.,r/f);
 }
 vec3 ceramic(vec2 st) {
   vec2 p=st*4.199;
   vec2 q=abs(fract(p)-.5)*2.;
   float d=q.x+q.y;
   float motif=length(q-vec2(.414,.415));
   float f=max(.005,length(fwidth(p))*.558);
   float heart=1.-smoothstep(.182-f,.182+f,length(q));
   float r=length(q-1.);
   float dark=(1.-smoothstep(.163-f,.163+f,r))*.8+heart*.68;
   float star=1.-smoothstep(.231-f,.231+f,motif);
   float band=1.-smoothstep(.068-f,.068+f,abs(d-.984));
   vec3 body=mix(vec3(.699,.516,.317),vec3(.293,.119,.058),smoothstep(.671-f,.691+f,d));
   body=mix(body,vec3(.584,.39,.232),max(star,band));
   body=mix(body,vec3(.139,.088,.055),dark);
   float groove=max(rule(p.x,.01),rule(p.y,.01));
   return mix(body,vec3(.351,.191,.107),smoothstep(.18,.584,f))*(1.-groove*.57);
 }
 float pgDawn(float hour){
   return smoothstep(8.3,9.,hour)*(1.-smoothstep(22.46,23.29,hour));
 }
`
export function finishShop(sg,shop){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.727})
 const lead={value:contact(shop)}
 const local=common(sg)
 m.customProgramCacheKey=()=> 'sg-pagoda-tea-v1'
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,local,{pgSoil:lead,pgTimber:{value:plate('wood')},pgRock:{value:plate('rock')}})
   s.vertexShader=localUniforms+'\nattribute float finish;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      pgTag=finish;`+pgProjection)
   s.fragmentShader=localUniforms+`
      uniform sampler2D pgTimber,pgRock,pgSoil;
      uniform float sgNight,sgTime,sgHour,sgWet;
   `+bricks+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      float pgKind=pgTag;
      vec3 pgN=inverseTransformDirection(normalize(vNormal),viewMatrix);
      vec3 pgLocalN=vec3(dot(pgN.xz,pgAxis),pgN.y,dot(pgN.xz,vec2(-pgAxis.y,pgAxis.x)));
      vec3 na=abs(pgLocalN);
      vec2 board=na.y>.74?pgPoint.xz:na.z>.694?pgPoint.xy:pgPoint.zy;
      vec3 fibre=texture2D(pgTimber,board*vec2(.497,.784)).rgb;
      float rough=texture2D(pgRock,board*.641).b-.488;
      float stain=texture2D(pgRock,board*.168).g-.494;
      bool brass=abs(pgKind-24.)<.25;
      bool steel=abs(pgKind-2.)<.25;
      bool glass=abs(pgKind-1.)<.25;
      bool emissive=abs(pgKind-4.)<.25;
      bool timber=abs(pgKind-3.)<.25;
      bool leaf=abs(pgKind-30.)<.25;
      bool chip=abs(pgKind-28.)<.25;
      float pgInside=(1.-smoothstep(3.432,3.61,pgPoint.y))*smoothstep(-.41,.166,pgPoint.x)*smoothstep(-.2,.879,pgPoint.z);
      float pgApron=(1.-smoothstep(3.09,3.46,pgPoint.y))*smoothstep(-3.54,-3.08,pgPoint.x)*smoothstep(-.42,.154,pgPoint.z);
      if(timber){
         diffuseColor.rgb*=max(.494,.947+.747*(fibre.r-.464)+.184*rough);
         roughnessFactor=.521;
      }else if(abs(pgKind-26.)<.25){
         vec3 pattern=ceramic(board);
         vec2 direction=abs(pgPoint.xz-vec2(10.24,7.291));
         vec2 edges=vec2(9.96,5.352)-direction;
         float rim=max(0.,min(edges.x,edges.y));
         if(rim<.219)pattern=mix(vec3(.151,.064,.028),vec3(.62,.39,.167),step(.188,rim)+step(.051,rim)*step(rim,.069));
         diffuseColor.rgb=pattern*(1.+rough*.505+stain*.36);
         roughnessFactor=.504;
      }else if(abs(pgKind-27.)<.25){
         vec2 grain=board*vec2(1.953,3.957);
         vec2 p=vec2(grain.x+mod(floor(grain.y),2.)*.5,grain.y);
         float course=max(rule(p.x,.008),rule(p.y,.012));
         float weather=clamp(.267+1.66*rough+.761*stain+.48*sgWet,0.,1.);
         diffuseColor.rgb*=max(.149,.863-.421*course+rough*.81+stain*.289-.273*weather);
         roughnessFactor=mix(.811,.345,weather);
      }else if(abs(pgKind-7.)<.25){
         float gap=rule(board.y*3.69,.076);
         diffuseColor.rgb*=.791+.426*rough-.389*gap;
      }else if(abs(pgKind-8.)<.25){
         diffuseColor.rgb*=1.+.811*rough+.538*stain;
         roughnessFactor=.452;
      }else if(abs(pgKind-29.)<.25){
         float cane=rule((board.x+board.y)*117.,.173)+rule((board.x-board.y)*119.,.163);
         diffuseColor.rgb*=1.-.236*cane+.628*rough;
      }else if(leaf){
         float line=sin(dot(board,vec2(317.65,229.634)))*.043;
         diffuseColor.rgb*=1.+rough*.572+stain*.572+line;
         roughnessFactor=.383;
      }else if(chip||glass||brass||steel){
         roughnessFactor=glass?.17:chip?.236:brass?.287:.336;
         diffuseColor.rgb*=1.+rough*.182;
      }else diffuseColor.rgb*=1.+rough*.339+stain*.353;
      float pgSpot=texture2D(pgSoil,(pgPoint.xz*20.+vec2(86.5,22.5))/vec2(512.,336.)).r;
      float foot=mix(pgSpot,1.,smoothstep(.05,.6,pgPoint.y));
      diffuseColor.rgb*=foot;
   `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      if(brass||steel)metalnessFactor=brass?.573:.672;
      if(chip||glass)metalnessFactor=.116;
   `).replace('#include <opaque_fragment>',`
      float pgOn=pgDawn(sgHour);
      float business=.224+.776*pgOn;
      // Overhead task lights and diffused lanterns. A few pools on the
      // actual tables prevent the entire room from glowing uniformly.
      vec2 q=mod(pgPoint.xz-vec2(1.044,1.22),vec2(4.698,3.79))-vec2(2.349,1.895);
      float cone=1.-smoothstep(.297,2.929,length(q));
      vec3 base=diffuseColor.rgb;
      // The neighbouring kitchens share this material, but are on the
      // opposite side of Trengganu Street. Their fixtures follow their
      // own fascia instead of the reflected grid of the tea room.
      float pgKitchen=(1.-smoothstep(-9.15,-8.1,pgPoint.x))*smoothstep(5.28,8.81,pgPoint.z);
      float pgShelf=(1.-smoothstep(1.9,3.31,abs(pgPoint.x+11.2)))*pgKitchen;
      float pgLamp=1.-smoothstep(.127,.851,abs(mod(pgPoint.z-.544,1.559)-.7795));
      vec3 roomLight=vec3(1.,.746,.459)*(.457+.421*cone)*(.658+.342*pgLocalN.y);
      outgoingLight=mix(outgoingLight,min(outgoingLight,(base+.009)*1.28),.451*pgInside);
      outgoingLight+=base*roomLight*(.36+.696*sgNight)*(.618*pgApron+.627*pgInside)*business;
      outgoingLight+=base*vec3(.082,.061,.043)*sgNight*pgApron;
      outgoingLight+=base*vec3(1.,.75,.483)*pgShelf*(.312+.253*sgNight)*(.511+pgLamp*.46)*(1.+pgLocalN.y*.33);
      float pgCounter=pgInside*smoothstep(.74,.849,pgPoint.y)*(1.-smoothstep(1.22,1.7,pgPoint.y));
      outgoingLight*=1.-pgCounter*sgNight*(.121+.266*max(0.,pgLocalN.y));
      if(pgShelf>.18){
          float n=1.-smoothstep(.1,.86,abs(pgPoint.y-1.062));
          float edge=1.-smoothstep(.017,.748,abs(pgPoint.x+10.004));
          outgoingLight+=base*vec3(.537,.39,.217)*pgShelf*edge*n*max(.21,pgLocalN.y);
      }
      if(brass||steel||glass||chip){
          vec3 V=normalize(vViewPosition);
          vec3 r=inverseTransformDirection(reflect(-V,normal),viewMatrix);
          vec3 highlight=vec3(.537,.812,1.)*(.12+.615*max(0.,r.y))*(1.-.942*sgNight);
          highlight=mix(highlight,vec3(.354,.212,.127)*business,pgInside);
          float horizontal=1.-smoothstep(.011,.061,abs(r.y-.484));
          highlight+=vec3(1.,.89,.63)*business*horizontal*.641;
          vec3 pigment=brass?vec3(1.,.58,.174):vec3(1.);
          outgoingLight+=pigment*highlight*(glass?.4:brass||steel?.529:.123)*(.581+.672*pow(1.-max(0.,dot(V,normal)),3.));
      }
      if(emissive){
         float raised=smoothstep(3.169,3.621,pgPoint.y);
         outgoingLight=mix(outgoingLight,min(outgoingLight,base*.496),raised*.84);
         outgoingLight+=base*mix(.432+1.167*sgNight,.151+.539*sgNight,raised)*business;
      }
      if(pgTag>30.7)outgoingLight+=base*.882;
      #include <opaque_fragment>`)
 }
 return m
}
export function clearPanel(sg){
 const m=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false})
 m.forceSinglePass=true
 const uniforms=common(sg)
 m.customProgramCacheKey=()=> 'sg-pagoda-sill-glazing'
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    const shared='varying vec3 shopEye,shopNormal;\n'
    s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 fixedPoint=vec4(position,1.);
      vec3 fixedNormal=normal;
      #ifdef USE_INSTANCING
        fixedPoint=instanceMatrix*fixedPoint;
        fixedNormal=mat3(instanceMatrix)*fixedNormal;
      #endif
      shopEye=(modelMatrix*fixedPoint).xyz-cameraPosition;
      shopNormal=mat3(modelMatrix)*fixedNormal;`)
    s.fragmentShader=shared+'uniform float sgNight;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 v=normalize(shopEye);
      vec3 n=normalize(shopNormal);
      vec3 r=reflect(v,n);
      float edge=pow(1.-abs(dot(v,n)),3.);
      float rim=1.-smoothstep(.051,.132,abs(r.y-.117));
      float glint=(1.-smoothstep(.01,.044,abs(r.y+.163)))*.21;
      diffuseColor.rgb=mix(vec3(.22,.31,.297),vec3(.61,.723,.811),smoothstep(.06,.441,r.y))*(1.-sgNight*.924);
      diffuseColor.rgb+=vec3(.283,.174,.088)*sgNight*(.544+rim*.567);
      diffuseColor.rgb+=glint;
      diffuseColor.a=.076+.173*edge+.064*rim;
    `)
 }
 return m
}

