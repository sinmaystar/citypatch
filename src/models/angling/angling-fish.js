import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {restorePlanes} from '../../engine/mesh-planes.js'
import specimens from '../../../art/sg-fish/specimens.js'
import {fishes} from './species.js'
import {aquatic,waterUniforms} from './fish-water.js'

// One canonical skeleton starts at the anterior lip. All six bodies, the
// cranial bones, pectorals and median fins use individual Blender meshes.
const cache=[]
function specimen(id){
 if(cache[id])return cache[id]
 const [count,encoded,format]=specimens[id]
 const bytes=Uint8Array.from(atob(encoded),q=>q.charCodeAt(0))
 const raw=format==='cpmp'?new Uint8Array(restorePlanes(gunzipSync(bytes).buffer)):bytes
 const pos=new Float32Array(count*3),norm=new Int8Array(count*3),pigment=new Uint8Array(count*3),chart=new Uint8Array(count*4)
 const signed=new Int16Array(raw.buffer,0,count*8)
 for(let i=0;i<count;i++){
   for(let j=0;j<3;j++){
     pos[3*i+j]=signed[i*8+j]/31000
     norm[3*i+j]=raw[i*16+6+j]
     pigment[3*i+j]=raw[i*16+9+j]
   }
   for(let j=0;j<4;j++)chart[4*i+j]=raw[i*16+12+j]
 }
 const indices=new Uint16Array(raw.buffer,count*16),solid=[],fins=[]
 for(let j=0;j<indices.length;j+=3){
   const part=chart[4*indices[j]]
   const array=part>=3&&part<=6||part===11?fins:solid
   array.push(indices[j],indices[j+1],indices[j+2])
 }
 const attributes={position:new T.BufferAttribute(pos,3),normal:new T.BufferAttribute(norm,3,true),
   pigment:new T.BufferAttribute(pigment,3,true),chart:new T.BufferAttribute(chart,4,false)}
 return cache[id]=[solid,fins].map(index=>{
   const mesh=new T.BufferGeometry()
   for(const [key,attribute] of Object.entries(attributes))mesh.setAttribute(key,attribute)
   mesh.setIndex(index)
   mesh.boundingSphere=new T.Sphere(new T.Vector3(-.495,0,0),.61)
   return mesh
 })
}
const vertex=`
 attribute vec3 pigment;
 attribute vec4 chart;
 varying vec3 vRest,vWorld,vNormal,vColor,vSpine;
 varying vec4 vPart;
 uniform float motion,power,bite,fishId;
 uniform mat4 supportNet;
 uniform vec3 netLoad;
 varying float vNet;
 void main(){
    vec3 p=position;
    vec3 n=normal;
    vRest=p;
    vPart=vec4(chart.x==2.&&p.x<-.199?0.:chart.x,chart.yzw/255.);
    vColor=pow((pigment+.055)/1.055,vec3(2.4));
    float part=chart.x,u=-p.x;
    float tip=vPart.z;
    float s=sign(p.z);
    float breath=.5+.5*sin(.503*motion-.291);
    if(part==2.||part==10.||part==13.){
      float joint=fishId==1.||fishId==5.?.071:fishId==0.?.083:.162;
      float hinge=1.-smoothstep(.002,joint,u);
      float gape=(bite+.094*breath)*(.022+fishId*.003);
      float jaw=part==10.?vPart.z:1.;
      p.y-=gape*hinge*jaw;
      p.x-=.0025*bite*hinge*jaw;
    }
    if(part==1.){
      p.z+=s*(.00042+.003*breath+.0034*bite)*tip;
    }
    if(part==3.||part==11.){
      float sweep=sin(motion*.683+tip*1.22+.84*s);
      float flex=tip*tip*(part==3.?.028:.013);
      p.z+=s*flex*sweep;
      p.y+=flex*sin(motion*.621+.27*s)*.68;
      n.x+=.26*tip*sweep;
    }
    if(part==4.||part==5.){
      float fold=(.004+.012*power+.006*cos(motion*.53-u*4.))*tip;
      p.x-=fold;p.y-=fold*.39*sign(p.y);
      p.z+=.009*tip*sin(motion*.93-u*7.);
    }
    float q=clamp((u-.173)/.825,0.,1.);
    float amp=power*.235*pow(q,1.71);
    float cycle=motion-u*6.76;
    float turn=sin(cycle);
    float bend=amp*turn;
    float slope=.45*power*pow(q,.71)*turn-6.76*amp*cos(cycle);
    p.x+=slope*p.z+q*amp*power*.22;
    p.z+=bend;
    p.y+=.011*power*q*q*cos(motion*.82-u*5.);
    if(part==6.)p.z+=tip*tip*.015*power*sin(motion-u*8.6+p.y*11.);
    n.x+=n.z*slope;
    vNet=0.;
    if(netLoad.y>0.){
      vec3 bed=(supportNet*vec4(p,1.)).xyz;
      float r=min(1.,dot(bed.xz,bed.xz)/.976144);
      float depth=.126*r+.191*r*r*r+.055*r*r+.0081-bed.y;
      vec3 up=normalize(vec3(supportNet[0].y,supportNet[1].y,supportNet[2].y));
      float flex=netLoad.y*(1.-smoothstep(.94,1.,r));
      p+=up*(max(.0,depth)*netLoad.x*flex);
      n=normalize(mix(n,sign(dot(n,up))*up,.53*flex*smoothstep(-.003,.031,depth)));
      vNet=smoothstep(-.119,.028,depth)*flex;
    }
    vWorld=(modelMatrix*vec4(p,1.)).xyz;
    vNormal=normalize(mat3(modelMatrix)*n);
    vSpine=normalize(mat3(modelMatrix)*vec3(1.,-.86*slope,0.));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const fragment=`
 ${aquatic}
 varying vec3 vRest,vWorld,vNormal,vColor,vSpine;
 varying vec4 vPart;
 uniform float fishId,motion,underwater,web,transmission;
 uniform vec3 netLoad;
 varying float vNet;
 float value2(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float ellipse(vec2 delta,vec2 axes){
   return length(delta/axes);
 }
 vec2 spot(vec2 p){
   vec2 cell=floor(p);
   vec2 r=vec2(value2(cell),value2(cell-37.84));
   return vec2(length(fract(p)-.5-(r-.5)*.448),r.x);
 }
 void main(){
    vec3 V=normalize(cameraPosition-vWorld);
    vec3 N=normalize(vNormal);
    if(dot(N,V)<0.)N=-N;
    vec3 L=normalize(vec3(sunLine.x,1.,sunLine.y));
    vec3 rimL=normalize(vec3(.54,.29,-.89));
    vec3 sideL=normalize(vec3(.686,.46,.54));
    float part=floor(vPart.x+.44);
    vec3 c=vColor;
    float u=-vRest.x;
    vec2 face=vec2(u,vRest.y);
    float scaleCount=fishId==1.?131.:fishId==3.?158.:fishId==4.?53.:fishId==5.?87.:fishId==2.?68.:47.;
    float plate=0.,scatter=.0,metal=.0,rough=.0,wick=0.;
    float alpha=1.;
    float cap=step(6.66,part)*(1.-step(9.82,part));
    vec2 fishXY=vec2(u,vRest.y+abs(vRest.z)*.08);
    vec3 micro=texture2D(waves,fishXY*3.1).rgb;
    float pores=texture2D(waves,vec2(u,vRest.y)*1.12).b;
    if(part<2.9){
      float gill=step(.48,part)*(1.-step(1.74,part))*step(u,.316);
      float scales=smoothstep(.18,.28,u)*(1.-gill);
      float ordinate=vRest.y+.116*abs(vRest.z)-.024*sin(u*6.2);
      vec2 s=vec2(u-.17*ordinate,ordinate*1.237)*scaleCount;
      s.y+=.027*sin(s.x*.46)+.048*(micro.g-.47);
      s.x+=.062*sin(s.y*.731+u*9.);
      float gradient=length(fwidth(s));
      float visible=1.-smoothstep(.34,1.38,length(fwidth(s)));
      s.x+=.5*mod(floor(s.y),2.);
      vec2 cell=floor(s);
      vec2 uv=fract(s)-.5;
      // The embossed margin catches the light, not the bounding box
      // of the scale. Modulate the central lobe on every course.
      float edgeFade=1.-smoothstep(.245,.504,max(abs(uv.x),abs(uv.y)));
      float lobe=(1.-smoothstep(.143,.503,length(uv)))*edgeFade;
      float jitter=.5+(value2(cell)-.5)*lobe;
      float h=uv.x+.291-1.71*uv.y*uv.y;
      float line=.047+min(.17,.58*gradient);
      float score=(1.-smoothstep(.024,line,abs(h)))*(1.-smoothstep(.389,.5,abs(uv.y)));
      float ridge=(1.-smoothstep(.002,line,abs(h+.08)))*(1.-smoothstep(.389,.5,abs(uv.y)));
      float scatterScale=scales*visible*(.45+.55*smoothstep(-.128,.012,vRest.y));
      scatterScale*=fishId==1.?.452:fishId==3.?.336:fishId==5.?.596:.738;
      float belly=smoothstep(-.11,.018,vRest.y);
      float light=.51+.49*jitter;
      c*=1.+scatterScale*((jitter-.48)*.291-.288*score+.176*ridge)*(.72+.28*belly);
      float mottling=texture2D(waves,fishXY*.82).g;
      float vein=texture2D(waves,fishXY*1.89).a;
      c*=.87+.144*mottling+.067*vein+.056*micro.r+.054*pores;
      float gillRim=smoothstep(.55,.96,vPart.z)*gill;
      c*=1.-.189*gillRim;
      // A scale course crossing the operculum is interrupted by cheek
      // tissue. Here the pigment forms broader, irregular metallic flecks.
      float shell=1.-smoothstep(.145,.288,u);
      float pore=smoothstep(.137,.842,vein+micro.g*.13);
      c*=1.+shell*(.102*micro.g+.143*pores-.127*pore-.058);
      c+=vec3(.052,.083,.064)*shell*pow(pore,5.);
      float glimmer=smoothstep(.487,.991,jitter)*scatterScale;
      float flashAngle=dot(N,normalize(V+vec3(.055,.18,.22)));
      c+=glimmer*vec3(.128,.192,.193)*pow(max(.0,flashAngle),19.);
      c+=vec3(.027,.057,.078)*scatterScale*glimmer;
      float relief=(jitter-.5)*.074+.148*uv.x*edgeFade-.146*score;
      vec3 dN=vSpine*relief+cross(vSpine,N)*(.128*uv.y*edgeFade-.061*ridge);
      N=normalize(N+dN*scatterScale);
      plate=scatterScale*light*light;
      c*=.967+.055*pores+.062*(micro.g-.51);
      if(fishId==1.){
        // A dark opercular spot and the single yellow lateral band.
        float r=ellipse(face-vec2(.218,.051),vec2(.021,.016));
        c=mix(c,vec3(.009,.018,.021),.867*(1.-smoothstep(.67,1.13,r)));
        float band=.021-.023*smoothstep(.38,.825,u)+.017*sin(4.8*u);
        c=mix(c,vec3(.956,.651,.054),.47*(1.-smoothstep(.002,.012,abs(vRest.y-band)))*smoothstep(.17,.22,u));
      }
      if(fishId==2.){
        for(int j=0;j<4;j++){
          float i=float(j);
          vec2 a=vec2(.34+.135*i+.025*step(2.5,i),.037-.0131*i);
          float r=length((face-a)*vec2(1.,.98))+.0047*(micro.g-.5)+.0015*(pores-.5);
          float k=mix(.044,.029,step(2.5,i));
          c=mix(c,vec3(.678,.541,.165),.93*(1.-smoothstep(k+.002,k+.009,r)));
          c=mix(c,vec3(.009,.018,.011),.964*(1.-smoothstep(k-.006,k,r)));
        }
      }
      if(fishId==4.){
        float stripe=.039+.015*sin(u*5.)-.019*u;
        c*=1.-.241*smoothstep(.212,.32,u)*(1.-smoothstep(.001,.004,abs(vRest.y-stripe)));
      }
      scatter=.023+.119*plate;
      metal=.215+.29*plate+.135*gill;
      rough=27.+39.*plate;
    }else if(web>.5){
      float count=part==6.?17.:part==3.?12.:part==11.?10.:part==5.?15.:fishId==3.?25.:fishId==2.?28.:fishId==4.?21.:fishId==1.?22.:fishId==5.?21.:30.;
      float uv=vPart.y*count;
      float ray=1.-smoothstep(.028,.135+min(.08,fwidth(uv)),abs(fract(uv+.5)-.5));
      float fold=sin(uv*6.28318)*(1.-smoothstep(.22,1.,fwidth(uv)));
      wick=smoothstep(.86,.991,vPart.z);
      N=normalize(N+vec3(.157,-.067,.0)*fold);
      float webbing=(.396+.311*ray+.183*wick)*(.794+.206*micro.g);
      alpha=clamp(webbing+.112+.21*(1.-vPart.z),.421,.937);
      c*=.816+.391*ray+.087*fold+.114*vPart.z;
      c+=vec3(.012,.015,.013)*wick;
      if(fishId==3.)c*=.7+.54*micro.g;
      if(fishId==0.||fishId==4.)c*=1.-.237*smoothstep(.225,.81,vPart.z)*(.5+.5*sin(vPart.z*63.+uv*.36));
      if(fishId==2.)c*=.59+.41*(1.-smoothstep(.18,.28,length(fract(vPart.yz*vec2(12.,6.))-.5)));
      rough=16.;metal=.063;
    }else if(cap>.5){
      if(part==8.){
        float theta=atan(N.y,N.x);
        float blade=sin(theta*41.+4.3*micro.y)+.51*cos(theta*71.+1.9*micro.x);
        c*=.639+.103*blade+.331*(pores-.5)+.166*(-N.y+.71*N.x);
      }
      if(part==9.)c*=.42;
      rough=136.;metal=.64;
    }else{rough=8.;metal=.018;}
    if(fishId==3.&&cap<.5&&(part<7.||part==11.)){
      // Orange-spotted grouper. Small rosettes also cross the operculum
      // and the actual caudal, pectoral, anal and dorsal membranes.
      vec2 st=vec2(u,vRest.y+.167*abs(vRest.z));
      st+=.025*vec2(cos(u*25.4+vRest.y*18.),sin(u*18.4-vRest.y*13.))*.451+.004*(micro.gb-.5);
      vec2 a=spot(st*47.+.079*micro.rg);
      vec2 b=spot(st*76.+vec2(25.8,4.176));
      float dotA=(1.-smoothstep(.087,.191,a.x))*smoothstep(.199,.411,a.y);
      float dotB=(1.-smoothstep(.076,.169,b.x))*smoothstep(.493,.744,b.y);
      float freckles=max(dotA,dotB);
      float darkBand=.5+.5*cos(42.*u-7.8*vRest.y+9.7*texture2D(waves,st*.63).g);
      c*=.594+.146*micro.g+.314*darkBand;
      c=mix(c,vec3(.176,.031,.006)*(.535+.65*a.y),freckles*mix(.755,.957,smoothstep(-.113,.0,vRest.y)));
      if(web>.5){alpha=min(.953,alpha*1.355);c*=.774;}
      scatter*=.313;metal*=.583;
    }
    float nl=max(0.,dot(L,N)),nr=max(0.,dot(N,rimL)),nz=max(0.,dot(N,V));
    float key=max(.0,dot(N,sideL));
    float graze=pow(1.-nz,3.);
    float s=pow(max(0.,dot(N,normalize(V+L))),max(1.,rough));
    float sparkle=pow(max(0.,dot(N,normalize(V+sideL))),max(1.,rough*.91));
    float edge=pow(max(0.,dot(N,normalize(V+rimL))),37.);
    vec3 body=c*(.31+.638*nl+.537*key+.249*nr)*vPart.w;
    float flash=.38+.62*smoothstep(-.027,.11,N.y+N.x*.47);
    body+=vec3(.42,.664,.736)*scatter*(.274+.726*flash);
    body+=vec3(.716,.954,1.)*metal*(s+sparkle*.673+edge*.824+graze*.371);
    if(part<2.9){
      // Elongated, broken reflection of the air/water interface in the
      // overlapping guanine layer of silvery scales and along the cheek.
      vec3 r=reflect(-V,N);
      float reflectance=fishId==1.?.553:fishId==4.?.397:fishId==5.?.193:.112;
      float stripe=exp(-16.*pow(abs(r.y+.31*r.x-.192),2.));
      float mask=mix(.451,1.,smoothstep(.029,.288,u))*(.547+.361*micro.g+.41*pores);
      vec3 silver=vec3(.728,.933,.959)*stripe*(.61+.39*plate)*mask;
      body+=silver*reflectance*(fishId==3.?.53:1.);
    }
    if(cap>.5){
      body+=vec3(.41,.59,.64)*smoothstep(.56,1.,N.y)*.157;
      float lens=pow(max(.0,dot(N,normalize(V+vec3(-.332,.494,.69)))),213.);
      body+=vec3(.9,.96,.92)*lens*.639;
    }
    if(underwater>.5){
      float net=lightNet(vWorld);
      vec3 attenuation=solar(vWorld);
      body*=mix(vec3(.71,.8,.93),attenuation,.84)*(.928+net*(.537+nl*.765));
      body+=vec3(.067,.112,.113)*net*(.021+.46*nl+.122*key);
      body+=vec3(.017,.036,.038)*graze;
      body=medium(body,vWorld);
    }else{
      vec3 exposed=mix(vec3(.271,.287,.302),vec3(.895,.849,.798),netLoad.z);
      float slick=dot(reflect(-V,N),normalize(vec3(-.39,.877,.24)));
      float spec=pow(max(.0,slick),88.)*(.297+.46*pores+.375*micro.r);
      body+=spec*vec3(.529,.59,.605);
      body=(body*exposed+vec3(.018,.039,.055)*graze)*(1.-.48*vNet);
    }
    gl_FragColor=vec4(finishWater(body),alpha*transmission);
    #include <colorspace_fragment>
 }`

export function swimmingFish(id,water=null,blend=false){
 const model=new T.Group()
 const supportNet=model.userData.supportNet=new T.Matrix4()
 const netLoad=model.userData.netLoad=new T.Vector3(1,0,1)
 const uniforms={...(water||waterUniforms()),supportNet:{value:supportNet},netLoad:{value:netLoad},fishId:{value:id},motion:{value:0},power:{value:.41},bite:{value:.07},underwater:{value:water?1:0},transmission:{value:1}}
 model.name=fishes[id][0]
 model.userData.fishId=id
 for(const [index,geometry] of specimen(id).entries()){
   const fin=index===1
   const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
    uniforms:{...uniforms,web:{value:index}},transparent:fin||blend,depthWrite:true,side:T.DoubleSide})
   mat.forceSinglePass=true
   const part=new T.Mesh(geometry,mat)
   part.name=fin?'Fin rays and membrane':'Scales, eye sockets, mouth and opercula'
   part.renderOrder=fin?2:0
   model.add(part)
 }
 model.userData.swim=(phase,strength,gape=.1,opacity=1)=>{
   uniforms.motion.value=phase
   uniforms.power.value=strength
   uniforms.bite.value=gape
   uniforms.transmission.value=opacity
 }
 return model
}
