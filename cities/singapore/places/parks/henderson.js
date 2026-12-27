// Parametric Blender bays re-swept in metres, in exactly the same frame
// used for collision, pedestrian lanes, pause points and camera placement.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {parts,bytes} from '../../art/sg-street-henderson/parts.js'
import {bays,frame,piers,support} from './henderson-grid.js'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
import {canopyShade} from '../plants/flora-shade.js'
import {mesh} from '../../streets/kit.js'
import {approachTile} from './henderson-park.js'
const {sin,PI}=Math
const scans=new WeakMap()
function decode(array,name){
  const [base,count,size]=parts[name]
  const data=new DataView(array.buffer,array.byteOffset+base)
  const local=new Float32Array(count*5)
  let p=0
  for(let k=0;k<4;k++){
    const scale=[1000,3000,name.startsWith('Pier')?1000:3000,1400][k]
    let v=0
    for(let i=0;i<count;i++){
      v=(v+data.getUint16(p,true))&65535;p+=2
      local[i*5+k]=k===0?v*.001-2:((v<<16)>>16)/scale
    }
  }
  for(let i=0;i<count;i++)local[i*5+4]=data.getUint8(p++)
  const indices=new Uint32Array(size)
  let prev=0
  for(let i=0;i<size;i++){
    let symbol=0,shift=0,b
    do{
      b=data.getUint8(p++)
      symbol|=(b&127)<<shift;shift+=7
    }while(b&128)
    prev+=(symbol>>1)^-(symbol&1)
    indices[i]=prev
  }
  return {local,indices}
}
export function ridgeMesh(sg,close){
  let scan=scans.get(sg)
  if(!scan){scan={};scans.set(sg,scan)}
  if(scan[+close])return scan[+close]
  const blocks=[...bays,...piers.map(s=>['Pier',s,0,0])]
  const nameOf=name=>name+(close?'':'Lo')
  let count=0,size=0
  for(const [kind] of blocks){
    const [,v,i]=parts[nameOf(kind)]
    count+=v;size+=i
  }
  const pos=new Float32Array(3*count),center=new Float32Array(4*count),
    side=new Float32Array(4*count),index=new Uint32Array(size)
  const packed=gunzipSync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))),copies={}
  let offset=0,next=0
  const f={}
  for(const [kind,at,lift,rise] of blocks){
    const key=nameOf(kind)
    const {local,indices}=copies[key]??=decode(packed,key)
    const pier=kind==='Pier'?support(at,sg):null
    let last=-1,profile=0
    for(let i=0;i<local.length;i+=5){
      const s=at+local[i],v=local[i+1],h=local[i+2],k=offset+i/5
      if(s!==last){
        frame(s,f)
        const arc=lift?sin(PI*local[i]/lift):0
        profile=rise*arc*(rise===6?1+.39*(1-arc)**2:1)
        last=s
      }
      pos[3*k]=f.x+f.dz*v
      pos[3*k+1]=pier?(h< -28?pier.under+h+30:pier.y+h):f.y+h
      pos[3*k+2]=f.z-f.dx*v
      center[4*k]=s;center[4*k+1]=v
      center[4*k+2]=h;center[4*k+3]=local[i+4]
      side[4*k]=local[i+3];side[4*k+1]=f.dx
      side[4*k+2]=f.dz;side[4*k+3]=profile
    }
    for(let i=0;i<indices.length;i++)index[next++]=indices[i]+offset
    offset+=local.length/5
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('station',new T.BufferAttribute(center,4))
  g.setAttribute('section',new T.BufferAttribute(side,4))
  // Put the fine wire in a second draw. Fractional coverage survives
  // when a mesh cell is smaller than a pixel and never casts a solid wall.
  let steel=0
  const wire=[]
  for(let i=0;i<index.length;i+=3){
    if(center[index[i]*4+3]===6)wire.push(index[i],index[i+1],index[i+2])
    else{
      index[steel++]=index[i];index[steel++]=index[i+1];index[steel++]=index[i+2]
    }
  }
  index.set(wire,steel)
  g.setIndex(new T.BufferAttribute(index,1))
  g.addGroup(0,steel,0);g.addGroup(steel,wire.length,1)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  g.userData.keep=true
  return scan[+close]=g
}
const shaderCode=`
uniform sampler2D hwBalau,hwRock;
uniform vec3 hwSolar,hwAir;
uniform float hwNight,hwDirect,hwRain;
float hwHash(vec2 p){
   vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   h+=dot(h,h.yzx+33.33);
   return fract((h.x+h.y)*h.z);
}
float seamHW(float phase,float width,float d){
   float edge=abs(fract(phase+.5)-.5);
   return (1.-smoothstep(width-d,width+d,edge))*(1.-smoothstep(.17,.63,d));
}
`
const coating=`
 #include <color_fragment>
 float stationHW=hwS.x;
 float breadth=hwS.y,deckH=hwS.z,kindHW=floor(hwS.w+.5);
 vec2 dirHW=hwQ.yz;
 float heatHW=hwNight;
 float gripHW=.611,metalHW=.017;
 vec3 tintHW=vec3(.774,.762,.68);
 vec3 emitHW=vec3(0.);
 vec3 amberHW=vec3(1.,.628,.301);
 float rangeHW=distance(hwP,cameraPosition);
 float spreadHW=max(.0001,fwidth(stationHW));
 float wearHW=0.;
 vec2 bumpHW=vec2(0.);
 if(kindHW==0.||kindHW==1.||kindHW==8.){
    // Boards run along the bridge. Millimetre seams receive an area filter
    // before the planks become subpixel, including the longitudinal mitres.
    bool chair=breadth>.895&&deckH>.401&&deckH<.52;
    float arcHW=hwQ.x;
    if(kindHW==8.)arcHW=deckH;
    float j=arcHW*(chair?11.32:10.675);
    float row=floor(j);
    float joint=(stationHW+.58*floor(row*.313))/2.06;
    if(arcHW>5.3)joint=stationHW/1.012;
    float id=hwHash(vec2(row,floor(joint)));
    float resHW=clamp(max(fwidth(j),.002)*.587,.002,1.);
    float join=seamHW(j,.027,resHW);
    float crossJoin=seamHW(joint,.0029,max(.00051,fwidth(joint)*.57));
    float period=seamHW(stationHW*.2,.00089,.102*spreadHW);
    vec2 uvHW=vec2(stationHW*.162,arcHW*.681);
    vec3 ash=texture2D(hwBalau,uvHW).rgb-.5;
    float ash2=texture2D(hwBalau,uvHW*vec2(.268,.51)).b-.5;
    float ageHW=.27+.34*hwHash(vec2(3.,row))+.19*id;
    float temp=(id-.51)*(1.-smoothstep(.22,.85,resHW));
    vec3 balau=mix(vec3(.248,.136,.073),vec3(.292,.231,.178),ageHW);
    if(chair||kindHW==8.)balau*=vec3(1.06,.94,.84);
    vec3 freckle=vec3(.071,.055,.039)*ash2;
    tintHW=max(vec3(.022),balau+freckle)*clamp(1.+.29*temp+1.39*ash.b,.59,1.47);
    float cracks=max(join,max(crossJoin,period));
    tintHW*=1.-cracks*.616;
    float bevel=seamHW(j-.051,.022,resHW)-seamHW(j+.051,.022,resHW);
    tintHW*=1.+.099*bevel;
    float scoop=smoothstep(.76,3.49,breadth);
    float occHW=1.-.21*scoop-.19*smoothstep(2.98,3.89,-breadth);
    occHW-=.16*exp(-7.*abs(breadth-.898))*smoothstep(2.4,3.1,hwQ.w);
    if(kindHW==1.)occHW*=.78;
    tintHW*=occHW*(1.-.31*hwRain);
    gripHW=clamp(.479+.34*ash.b+.109*id-.255*hwRain,.164,.817);
    bumpHW=vec2(ash.r,ash.g)*.57+vec2(.0,.107*bevel);
    // Warm pools below the southern handrail, with longer, dimmer falloff
    // on the flat walking surface and a narrow lip of light under each seat.
    float bayU=stationHW,bayL=41.;
    if(stationHW>=242.){bayU-=242.;bayL=32.;}
    else if(stationHW>=194.){bayU=mod(bayU-194.,24.);bayL=24.;}
    else if(stationHW>=137.){bayU-=137.;bayL=57.;}
    else if(stationHW>=41.){bayU=mod(bayU-41.,24.);bayL=24.;}
    float pitchHW=(bayL-.621)/ceil((bayL-.621)/1.956);
    float cyc=fract((bayU-.301)/pitchHW+.5)-.5;
    float blockedHW=smoothstep(35.37,36.09,stationHW)*(1.-smoothstep(38.69,39.11,stationHW));
    float cone=exp(-2.12*abs(breadth+3.673)-2.72*abs(deckH-.47));
    float edgeHW=smoothstep(1.42,3.38,-breadth);
    float pulse=(.102+1.04*exp(-21.*cyc*cyc))*(.011+.623*cone+.099*edgeHW)*(1.-blockedHW);
    float bLight=(.069+.063*scoop)*smoothstep(.06,2.7,hwQ.w)*smoothstep(-1.18,1.31,breadth);
    vec3 amberCast=amberHW*(.066+pulse*3.77+bLight*1.62);
    emitHW+=heatHW*tintHW*amberCast;
    emitHW+=heatHW*amberHW*(cone*.284+.014*edgeHW);
    wearHW=1.;
 }else if(kindHW==12.){
    vec2 q=vec2(dot(hwP.xz,vec2(.73,.972)),hwP.y);
    vec3 pores=texture2D(hwRock,q*.355).rgb-.5;
    float lift=q.y*.335;
    float form=seamHW(lift,.0028,max(.0005,.5*fwidth(lift)));
    float screw=length((fract(q/vec2(1.415,1.492))-.5)*vec2(1.415,1.492));
    float stipple=1.-smoothstep(.018,.039+fwidth(screw),screw);
    float fogHW=smoothstep(.84,1.93,-deckH);
    tintHW=vec3(.489,.454,.408)*(.971+.739*pores.b-.252*form-.237*stipple);
    tintHW*=.96+.069*hwHash(vec2(1.,floor(lift)));
    tintHW*=.555+.445*fogHW;
    gripHW=.876;bumpHW=pores.rg*.49;wearHW=.39;
    emitHW+=vec3(.209,.115,.057)*heatHW*exp(-.323*max(.0,-deckH-2.55));
 }else{
    if(kindHW==3.)tintHW=vec3(.36,.344,.301);
    if(kindHW==4.){tintHW=vec3(.439,.49,.512);metalHW=.638;gripHW=.214;}
    if(kindHW==5.){tintHW=vec3(.044,.048,.053);metalHW=.256;}
    if(kindHW==7.){tintHW=vec3(.81,.761,.558);emitHW+=heatHW*amberHW*4.77;}
    if(kindHW==9.)tintHW=vec3(.531,.519,.463);
    if(kindHW==10.)tintHW=vec3(.364,.039,.013);
    if(kindHW==11.){tintHW=vec3(.386,.218,.097);metalHW=.492;}
    float waveHW=smoothstep(.057,1.222,abs(hwQ.w));
    float distanceHW=abs(hwQ.w-deckH);
    float wash=exp(-.407*distanceHW);
    float axial=abs(fract(stationHW*2.)-.5);
    float rib=1.-smoothstep(.051,.41,axial);
    float lumHW=.039+.304*waveHW*(.174+.826*rib)+.113*wash;
    // Light catches the undersides of the lower waves and the rib edges.
    // Leave the deep longitudinal girders comparatively dark.
    if(kindHW==9.)lumHW+=.34*waveHW*wash;
    emitHW+=amberHW*heatHW*tintHW*lumHW;
    if(kindHW==4.)emitHW+=heatHW*vec3(.041,.044,.046);
    if(kindHW==2.||kindHW==3.||kindHW==9.){
       float narrow=1.-smoothstep(.18,1.531,abs(deckH-hwQ.w));
       emitHW+=amberHW*heatHW*narrow*(.089+.212*waveHW)*(.281+.72*rib);
       tintHW*=.924+.097*hwHash(vec2(0.,floor(stationHW*2.)));
    }
 }
 diffuseColor.rgb=tintHW;
`
function paint(sg){
  const scan=scans.get(sg)
  if(scan.material)return scan.material
  const u=weatherUniforms(sg)
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.692,metalness:.02})
  const wire=netting()
  const tile=plate('wood'),stone=plate('rock')
  if(!tile||!stone)return [m,wire]
  m.customProgramCacheKey=()=> 'Henderson Waves · Balau and powder coat'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{hwBalau:{value:tile},hwRock:{value:stone},hwNight:u.sgNight,hwDirect:u.sgDirect,hwRain:u.sgWet,hwAir:u.sgAir,hwSolar:u.sgLightDir})
    const fields='varying vec3 hwP; varying vec4 hwS,hwQ;\n'
    s.vertexShader=fields+'attribute vec4 station,section;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        hwP=position;hwS=station;hwQ=section;
    `)
    s.fragmentShader=fields+shaderCode+s.fragmentShader.replace('#include <color_fragment>',coating)
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=metalHW;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=gripHW;')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 tangentHW=mat3(viewMatrix)*vec3(dirHW.x,-.038,dirHW.y);
        vec3 crossHW=normalize(cross(tangentHW,normal)+vec3(.000021));
        normal=normalize(normal+(tangentHW*bumpHW.x+crossHW*bumpHW.y)*wearHW);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 normHW=inverseTransformDirection(normal,viewMatrix);
        vec3 viewHW=normalize(cameraPosition-hwP);
        float rimHW=pow(1.-abs(clamp(dot(viewHW,normHW),-1.,1.)),3.);
        float sheen=metalHW+.119*wearHW;
        vec3 reflection=reflect(-viewHW,normHW);
        vec3 sceneHW=mix(vec3(.086,.121,.079),hwAir,smoothstep(-.11,.24,reflection.y));
        outgoingLight+=sceneHW*sheen*(.251+.561*rimHW)*(1.-.811*hwNight);
        outgoingLight+=emitHW;
        #include <opaque_fragment>
      `)
  }
  canopyShade(m,'hwP')
  return scan.material=[m,wire]
}
export function hendersonTile(root,sg,tile,level){
  if(tile.id!==sg.henderson?.tile)return
  const g=ridgeMesh(sg,level===2)
  mesh(root,'Henderson Waves · Yellow Balau / IJP & RSP',g,paint(sg),level===2,true)
  approachTile(root,sg,level)
}


// Integrate each strand over a one-pixel footprint. The period integral
// includes full intermediate cells, reducing crawling when passing on foot.
function netting(){
  const m=new T.MeshLambertMaterial({
    color:0x92908a,side:T.DoubleSide,transparent:true,depthWrite:false
  })
  m.forceSinglePass=true
  m.customProgramCacheKey=()=> 'Henderson Waves · stainless mesh'
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 station; varying vec2 hwNet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 p=station.xz*vec2(27.,17.6);
      hwNet=vec2(p.x+p.y,p.x-p.y);
    `)
    s.fragmentShader=`
      varying vec2 hwNet;
      vec2 hwIntegral(vec2 t){
        return floor(t)*.087+clamp(fract(t)-.4565,0.,.087);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 w=max(vec2(.003),fwidth(hwNet));
       vec2 fg=(hwIntegral(hwNet+.5*w)-hwIntegral(hwNet-.5*w))/w;
       diffuseColor.a=1.-(1.-fg.x)*(1.-fg.y);
    `)
  }
  return m
}
