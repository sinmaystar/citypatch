// Linked architecture from the same Blender solids as Duxton.blend.
// Matrix axes are fitted to each of the 28 surveyed facade planes.
import * as T from 'three'
import {download} from '../map/model-load.js'
import {paintSheet} from '../../../src/models/materials/source.js'
import {inflate} from '../../../src/engine/archive.js'
import {plate} from '../../../src/models/materials/stone.js'
import {weatherUniforms} from '../render/weather.js'
import obstructions from '../art/sg-street-pinnacle/skyfield.gz'
import library from '../art/sg-street-pinnacle/duxton.gz'
import dyes from '../art/sg-street-pinnacle/materials.json' with {type:'json'}
import data from '../art/sg-street-pinnacle/details.json' with {type:'json'}
import {installPinnacle} from './pinnacle-data.js'
const {abs,floor,ceil,min,max,hypot}=Math
const inks=dyes.map(([,hex])=>new T.Color(parseInt(hex,16)))
function readModels(raw){
 const size=new DataView(raw).getUint32(0,true)
 const groups=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,size)))
 const models={}
 let cursor=size+4
 for(const [name,n,ni] of groups){
   const pos=new Int32Array(raw,cursor,n*3),p=new Float32Array(n*3)
   cursor+=n*12
   const normals=new Int8Array(raw,cursor,n*4)
   cursor+=n*4
   const uv=new Int16Array(raw,cursor,n*2)
   cursor+=n*4
   const g=new T.BufferGeometry(),c=new Uint8Array(n*3),a=new Float32Array(n*3),b=new Int8Array(n*3)
   for(let i=0;i<n;i++){
     const k=normals[4*i+3],d=inks[k]
     c[i*3]=Math.round(255*d.r);c[i*3+1]=Math.round(255*d.g);c[i*3+2]=Math.round(255*d.b)
     for(let j=0;j<3;j++){
       p[i*3+j]=pos[i*3+j]*.001;b[i*3+j]=normals[4*i+j]
     }
     a[i*3]=uv[2*i]/238;a[i*3+1]=uv[2*i+1]/238;a[i*3+2]=k
   }
   g.setAttribute('position',new T.BufferAttribute(p,3))
   g.setAttribute('color',new T.BufferAttribute(c,3,true))
   g.setAttribute('normal',new T.BufferAttribute(b,3,true))
   g.setAttribute('duxton',new T.BufferAttribute(a,3))
   const Index=n<65536?Uint16Array:Uint32Array
   g.setIndex(new T.BufferAttribute(new Index(raw,cursor,ni),1))
   cursor+=ni*Index.BYTES_PER_ELEMENT
   cursor=(cursor+3)&~3
   g.computeBoundingSphere()
   models[name]=g
 }
 return models
}
function finish(sg,deckField){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'duxton-concrete-rain-05'
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,weatherUniforms(sg),{deckField:{value:deckField},grain:{value:plate('wood')},stone:{value:plate('basalt')}})
   s.vertexShader='attribute vec3 duxton; varying vec3 dxPoint,dxInfo,dxNormal,dxID;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    dxInfo=duxton;
    dxPoint=position;
    dxNormal=normal;
    dxID=vec3(0.);
    #ifdef USE_INSTANCING
      dxPoint=(instanceMatrix*vec4(position,1.)).xyz;
      dxNormal=normalize(mat3(instanceMatrix)*normal);
      dxID=instanceMatrix[3].xyz;
    #endif
   `)
   s.fragmentShader=`
   varying vec3 dxPoint,dxInfo,dxNormal,dxID;
   uniform float sgDay,sgNight,sgWet,sgDirect;
   uniform vec3 sgLightDir,sgAir,sgZenith;
   uniform sampler2D grain,stone,deckField;
   float dxRand(vec2 p){
     vec3 seed=fract(vec3(p.xyx)*vec3(.10313,.10373,.09857));
     seed+=dot(seed,seed.yzx+33.33);
     return fract((seed.x+seed.y)*seed.z);
   }
   float dxSeam(float x,float width,float pixel){
     float d=abs(fract(x+.5)-.5);
     float a=clamp(pixel*.61,.0001,.65);
     return (1.-smoothstep(max(.0,width-a),width+a,d))*min(1.,width/max(a,.0001));
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=dxPoint,N=normalize(dxNormal);
    vec3 eye=normalize(cameraPosition-p);
    float id=dxInfo.z;
    vec2 q=dxInfo.xy;
    float d=length(cameraPosition-p);
    vec2 aa=max(vec2(.0001),fwidth(q));
    float metallic=0.;
    vec3 dye=diffuseColor.rgb;
    vec2 bed=abs(N.y)>.6?p.xz:(abs(N.z)>.5?p.xy:p.zy);
    vec2 dd=fwidth(bed);
    if(abs(id-21.)<.45||abs(id-26.)<.45||abs(id-32.)<.45){
      float a=dxSeam(8.45*q.x,.096,aa.x*8.45);
      // These are solid vertical steel fins. Use real geometric handrails
      // above, and remove only the subpixel infill when far from the eye.
      if(a<.319)discard;
      dye*=.82+.19*cos(53.093*q.x);
      metallic=.91;
    }else if(abs(id-30.)<.45&&N.y>.7){
      vec2 plank=q/vec2(.238,.117);
      vec2 width=aa/vec2(.238,.117);
      plank.x+=.5*mod(floor(plank.y),2.);
      float joint=max(dxSeam(plank.x,.012,width.x),dxSeam(plank.y,.025,width.y));
      float clay=dxRand(floor(plank));
      dye*=1.-.31*joint+.155*(clay-.5)*(1.-smoothstep(.19,.73,max(width.x,width.y)));
      dye*=1.-.25*sgWet;
    }else if(abs(id-31.)<.45){
      float grit=texture2D(stone,bed*3.48).r-.5;
      dye*=1.+.321*grit-.19*sgWet;
    }else if(abs(id-9.)<.45&&N.y>.7){
      // Keep the short grass readable near the shoes, then let the
      // filtered grain fall away before it turns into crawling pixels.
      float turf=texture2D(stone,bed*.77).g-.5;
      float blade=texture2D(grain,bed*vec2(18.,26.)).g-.5;
      float close=1.-smoothstep(.01,.075,max(dd.x,dd.y));
      dye*=1.+.48*turf+.71*close*blade;
      dye=mix(dye,dye*vec3(.91,1.08,.9),smoothstep(-.11,.22,turf));
    }else if(abs(id-20.)<.45){
      float line=dxSeam(q.y*15.,.346,aa.y*15.);
      dye*=.499+.546*line+.143*cos(q.y*94.248)*min(1.,.03/aa.y);
      dye*=1.-.467*dxSeam(q.x,.024,aa.x);
      metallic=.67;
    }else if(abs(id-12.)<.45||abs(id-22.)<.45||abs(id-23.)<.45){
      bool farWindow=id>22.5;
      vec2 apartment=farWindow?floor(q):dxID.xz+dxID.y*vec2(.67,.83);
      float seed=dxRand(apartment+(farWindow?floor(p.xz*.010)*1.376:vec2(0.)));
      float lease=dxRand(apartment.yx+67.67);
      vec2 g=farWindow?vec2(q.x*4.,q.y):q;
      vec2 fw=aa*vec2(farWindow?4.:1.,1.);
      vec2 f=fract(g);
      float frame=max(dxSeam(g.x,.031,fw.x),max(dxSeam(g.y-.26,.0127,fw.y),dxSeam(g.y-.811,.013,fw.y)));
      frame=max(frame,dxSeam(g.y,.018,fw.y));
      float pane=dxRand(apartment+vec2(floor(g.x)*.702,.919));
      float blind=smoothstep(.38,.62,lease)*(.718+.267*pane);
      vec3 reflected=reflect(-eye,N);
      float altitude=clamp(.43+reflected.y*.751,.0,1.);
      vec3 sky=mix(vec3(.102,.124,.118),mix(sgAir,sgZenith,altitude),smoothstep(.23,.62,altitude));
      vec3 room=mix(vec3(.017,.052,.047),vec3(.197,.235,.212),blind);
      room*=.641+.611*seed;
      room*=.922+.198*pane-.226*smoothstep(.723,.841,f.y);
      float curtain=1.-smoothstep(.211,.267,abs(f.x-.54));
      room*=1.-.254*curtain*blind*min(1.,.13/fw.x);
      float fres=pow(1.-abs(dot(eye,N)),3.);
      float lintel=farWindow?max(dxSeam(q.y,.124,aa.y),dxSeam(q.x,.032,aa.x)):0.;
      vec3 glazing=mix(room,vec3(.067,.076,.076),frame);
      dye=mix(glazing,mix(vec3(.163,.181,.182),vec3(.347,.353,.332),seed),lintel);
      totalEmissiveRadiance+=sky*(.061+.239*fres)*(.969-.859*frame)*(1.-lintel)*sgDay;
      vec3 light=mix(vec3(.958,.643,.346),vec3(.718,.778,.81),smoothstep(.56,.71,lease));
      totalEmissiveRadiance+=light*sgNight*smoothstep(.393,.583,seed)*(.222+.521*lease)*(.32+.798*pane)*(1.-.976*frame)*(1.-lintel)*(.69+.28*blind)*(1.-.328*curtain*blind);
    }else if(abs(id-15.)<.45||abs(id-27.)<.45){
      totalEmissiveRadiance+=dye*(.247+3.2*sgNight);
    }else if(abs(id-7.)<.45){
      vec3 fiber=texture2D(grain,bed*vec2(.38,1.638)).rgb;
      dye*=.672+.687*fiber;
    }else if(id<1.5||abs(id-16.)<.44||abs(id-28.)<.44||abs(id-6.)<.44){
      metallic=.823;
    }else{
      if(d<134.){
        vec3 s=texture2D(stone,bed*.439).rgb;
        dye*=1.+(s.r-.519)*.241;
      }
      if(abs(id-25.)<.45){
        dye*=1.-.525*dxSeam(q.x,.009,aa.x)-.132*dxSeam(q.y,.071,aa.y);
      }
      if(abs(id-10.5)<.55&&N.y>.71){
        vec2 mosaic=mat2(.986,.166,-.166,.986)*p.xz*vec2(1.111,2.222);
        mosaic.x+=.5*mod(floor(mosaic.y),2.);
        vec2 dw=dd*vec2(1.112,2.22);
        float joint=max(dxSeam(mosaic.x,.004,dw.x),dxSeam(mosaic.y,.008,dw.y));
        float pore=dxRand(floor(mosaic));
        dye*=1.-.526*joint+.085*(pore-.5)*(1.-smoothstep(.17,1.,dw.x));
        dye*=1.-.216*sgWet;
        metallic=sgWet*.487;
      }
    }
    if(metallic>.001){
      float spec=pow(max(.0,dot(N,normalize(eye+sgLightDir))),68.);
      float fres=pow(1.-abs(dot(eye,N)),3.);
      totalEmissiveRadiance+=metallic*(vec3(.926,.829,.695)*spec*sgDirect*1.19+sgAir*(.035+fres*.231)*sgDay+vec3(.021,.027,.032)*sgNight);
    }
    float shade=1.;
    float level=p.y<8.36?2.09:p.y<76.?8.44:p.y<153.88?81.06:158.06;
    float height=p.y-level;
    if(height>-.101&&height<6.998&&d<646.){
      vec2 texel=vec2(.00300480769,.00150240385);
      vec2 ddx=(p.xz+vec2(4612.,363.)+.235*N.xz)*texel+vec2(level==8.44||level>154.?.5:.0,level>15.?.5:.0);
      float direct=clamp(sgDirect,0.,1.);
      vec4 occupancy=textureLod(deckField,ddx,0.);
      vec2 ray=texel*sgLightDir.xz/max(.218,sgLightDir.y);
      float shadow=0.;
      for(int i=0;i<6;i++){
        float span=.29+.198*float(i*i);
        float caster=textureLod(deckField,ddx+ray*span,min(1.941,span*.361)).r*7.969;
        shadow=max(shadow,smoothstep(height+span-.018,height+span+.285,caster));
      }
      // Piloti, canopies and lawn crowns cast independently. Ambient
      // occlusion remains on cloudy evenings even with no direct sun.
      vec4 roof=textureLod(deckField,ddx+ray*max(.0,3.194-height),.554);
      vec4 leaf=textureLod(deckField,ddx+ray*max(.0,(level==8.44?6.413:3.49)-height),.471);
      float branch=leaf.a*(.627+.351*dxRand(floor(p.xz*3.53)));
      float over=max(max(shadow,roof.b),branch);
      float occlusion=mix(occupancy.g,textureLod(deckField,ddx,2.).g,.204);
      float cap=mix(occupancy.b,textureLod(deckField,ddx,3.).b,.618);
      float low=(1.-smoothstep(.0,1.851,height));
      shade=(1.-.537*over*direct)*(1.-.609*occlusion*low)*(1.-.218*cap);
      shade=mix(shade,1.,(1.-smoothstep(.471,.837,N.y))*.491);
      if(level<3.)shade*=.858;
      if(abs(id-11.)<.45&&N.y>.718&&height<.04){
        float grainy=(texture2D(stone,p.xz*.171).g-.563);
        dye*=1.+.213*grainy;
        float edge=dxSeam(dot(vec2(.9861,-.166),p.xz)*.1875,.011,dd.x*.1875);
        dye*=1.-.343*edge;
      }
    }
    diffuseColor.rgb=dye*shade;
    if(d<226.)totalEmissiveRadiance+=dye*sgNight*.051;
   `)
 }
 return m
}
function wayfinding(){
 const signs=data.signs,labels=new Map(),w=2048,h=2048
 const canvas=paintSheet(w,h)
 const paper=canvas.getContext('2d')
 const vertices=[],index=[],uv=[]
 let x=0,y=0,band=0
 for(const [xa,za,xb,zb,cy,dy,msg,fg,bg,accent] of signs){
   const key=[msg,fg,bg,accent].join('/')
   if(!labels.has(key)){
      const dh=64,dw=min(824,max(128,ceil(dh*hypot(xb-xa,zb-za)/dy)))
      if(x+dw>w){x=0;y+=band;band=0}
      if(y+dh>h)break
      paper.fillStyle='#'+bg;paper.fillRect(x,y,dw,dh)
      if(accent){paper.fillStyle='#'+accent;paper.fillRect(x+6,y+6,6,dh-12)}
      paper.fillStyle='#'+fg;paper.textBaseline='middle';paper.textAlign='center'
      paper.font='600 41px Helvetica, Arial, sans-serif'
      paper.fillText(msg,x+dw*.5,y+dh*.52,dw-(accent?38:24))
      labels.set(key,[(x+2)/w,(x+dw-2)/w,1-(y+2)/h,1-(y+dh-2)/h])
      x+=dw;band=max(band,dh)
   }
   const [l,r,t,b]=labels.get(key)
   const i=vertices.length/3
   vertices.push(xa,cy-dy*.5,za,xb,cy-dy*.5,zb,xb,cy+dy*.5,zb,xa,cy+dy*.5,za)
   index.push(i,i+1,i+2,i,i+2,i+3);uv.push(l,b,r,b,r,t,l,t)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x777777})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return new T.Mesh(g,mat)
}

function rows(){
 const sets=Array.from({length:10},()=>[])
 for(const [x,z,ux,uz,off,y,w,h,n,seed] of data.fronts){
   for(let j=0;j<22;j++)for(let i=0;i<n;i++){
      const v=(((i*157+j*67+seed)%193)+193)%193
      const kind=(i===2||i===7)&&v%5!==2?(j%3?3:6):[2,0,1,5,8,6,7,1,2,9,4,0,8][(v*v+7*j)%13]
      const u=(i+.5-n/2)*w
      const X=x+ux*u-uz*off,Y=y+j*h,Z=z+uz*u+ux*off
      sets[kind].push(new T.Matrix4().set(
        ux*w/3.8,0,-uz,X,
        0,h/3,0,Y,
        uz*w/3.8,0,ux,Z,
        0,0,0,1))
   }
 }
 return sets
}
export function buildPinnacle(sg,scene){
 const landmark=installPinnacle(sg)
 const root=new T.Group()
 root.name='The Pinnacle @ Duxton'
 const pieces={},bays=[],joiners=[]
 scene.add(root)
 let forms,current
 const last=new T.Vector3(-3000,-2000,-2800)
 function update(p){
   current=p
   const dx=p.x+4530,dz=p.z+190,d=dx*dx+dz*dz
   root.visible=d<4400**2
   if(!root.visible||!forms)return
   const detailed=d<773**2
   pieces.distance.visible=!detailed
   for(const mesh of bays)mesh.visible=detailed
   for(const key of ['landing1','landing3','landing26','landing50','gardens3','gardens26','gardens50','promenade','guards3','guards26','guards50','signs']){
      pieces[key].visible=d<(key==='signs'?294:key.startsWith('landing')?1240:722)**2
   }
   if(!detailed||p.distanceToSquared(last)<7.34){
      if(!detailed)for(const mesh of joiners)mesh.visible=false
      return
   }
   last.copy(p)
   for(let i=0;i<10;i++){
     const arr=forms[i],mesh=joiners[i]
     mesh.count=0
     for(const m of arr){
       const a=m.elements
       if((p.y-a[13])**2+(p.x-a[12])**2+(p.z-a[14])**2<51**2)mesh.setMatrixAt(mesh.count++,m)
     }
     mesh.visible=mesh.count>0
     if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null}
   }
 }
 update.ready=Promise.all([library,obstructions].map(src=>download(()=>inflate(src),sg.waitForRetry))).then(([raw,field])=>{
   const skyfield=new T.DataTexture(new Uint8Array(field),1280,2560,T.RGBAFormat,T.UnsignedByteType)
   skyfield.minFilter=T.LinearMipmapLinearFilter;skyfield.magFilter=T.LinearFilter
   skyfield.generateMipmaps=true;skyfield.needsUpdate=true
   const mat=finish(sg,skyfield)
   const models=readModels(raw)
   for(const [name,model] of Object.entries(models)){
     if(/^(bay|join)/.test(name))continue
     const mesh=new T.Mesh(model,mat)
     mesh.name='Duxton '+name
     root.add(mesh);pieces[name]=mesh
   }
   pieces.signs=wayfinding();root.add(pieces.signs)
   forms=rows()
   for(let i=0;i<10;i++){
     const arr=forms[i],mesh=new T.InstancedMesh(models['bay0'+i],mat,arr.length)
     for(let j=0;j<arr.length;j++)mesh.setMatrixAt(j,arr[j])
     mesh.instanceMatrix.needsUpdate=true;mesh.name='Duxton | apartment family '+i
     const close=new T.InstancedMesh(models['join0'+i],mat,arr.length)
     close.count=0;close.instanceMatrix.setUsage(T.DynamicDrawUsage)
     close.name='Duxton | sunshades + sash '+i
     bays.push(mesh);joiners.push(close)
     root.add(mesh,close)
   }
   landmark.root=root
   if(current)update(current)
 })
 return update
}
