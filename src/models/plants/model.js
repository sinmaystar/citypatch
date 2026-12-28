// Samanea, evergreen forest and foxtail palms. All distances are metres.
// The offline orthographic baker and close, wind-driven trees share these
// meshes. The farther ring therefore inherits the actual branching silhouette.
import {sedge,thalia,lilyPads,heliconia,willow,traveller} from './riparian.js'
import * as T from 'three'
import {textureSource} from '../materials/source.js'
import {plate} from '../materials/stone.js'
import {sculpt} from './sculpt.js'
import {rainTree,casuarina} from './bough.js'
import {crownBand,crownDither,meshBand} from './lod.js'
import {alocasia,licuala,lawn,avenue,spiderLily} from './floor.js'
import barkURL from '../../../art/sg-flora/bark.jpg?texture'
import palmURL from '../../../art/sg-flora/palm.webp?texture'
import leafURL from '../../../art/sg-flora/leaves.webp?texture'
import {random,tau,mix} from '../../engine/sampling.js'

const {sin,cos,hypot,PI,pow,max,min,abs,floor}=Math
const vec=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const at=(p,a,l,h)=>[p[0]+cos(a)*l,p[1]+h,p[2]+sin(a)*l]
const unit=(a,b,c)=>{const d=hypot(a,b,c)||1;return [a/d,b/d,c/d]}
// Render clients own time, weather and position uniforms. No city import.
export function leafMaterials(weather,wind={value:0},observer={value:new T.Vector3(0,1e4,0)},streetTrees=false){
 const pending=[]
 const get=(url,repeat=false)=>{
   let done,fail
   pending.push(new Promise((ok,err)=>{done=ok;fail=err}))
   const t=new T.TextureLoader().load(textureSource(url),done,undefined,fail)
   t.colorSpace=T.SRGBColorSpace
   if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=4
   return t
 }
 const bark=get(barkURL,true),palmMap=get(palmURL,true),map=get(leafURL),rock=plate('rock')||bark
 const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.28,alphaToCoverage:true})
 const depth=new T.MeshDepthMaterial({map,side:T.DoubleSide,alphaTest:.35,depthPacking:T.RGBADepthPacking})
 const flutter=street=>`
   #include <begin_vertex>
   movingBough=growth;leafWindow=1.;rindPoint=position;
   #ifdef USE_INSTANCING
     vec3 worldTree=(instanceMatrix*vec4(position,1.)).xyz;
     vec3 root=instanceMatrix[3].xyz;
     rindPoint=worldTree;
     ${street?`
       float range=distance(root,eye),end=abs(treeDetail.y);
       float split=abs(treeDetail.x);
       float mid=smoothstep(split-${meshBand},split+${meshBand},range);
       float far=smoothstep(end-${crownBand}.,end,range);
       treeMask=treeDetail.x>0.?vec2(mid,1.):vec2(far,mid);
       trunkHeight=position.y;
       // Let the roots follow the bank while the trunk remains upright.
       float ground=dot(treeDetail.zw,worldTree.xz-root.xz);
       float verticalScale=max(.1,instanceMatrix[1].y);
       transformed.y+=clamp(ground,-.46,.46)/verticalScale*(1.-smoothstep(-.06,1.32,position.y));
       if(treeDetail.y<0.&&position.y<2.85){
         float radius=length(worldTree.xz-root.xz);
         float base=mix(.61,.47,smoothstep(0.,1.8,position.y));
         float limit=base+.16*max(0.,radius-base);
         float flare=1.-smoothstep(.92,2.85,position.y);
         transformed.xz*=mix(1.,min(1.,limit/max(.01,radius)),flare);
         transformed.y-=.26*(1.-smoothstep(.19,1.21,position.y))
           *smoothstep(.53,1.06,radius)/verticalScale;
       }
     `:''}

     // Stay outside the player's camera boom. A whole small stand
     // dissolves when it is directly in the sight line. Distant trees and
     // the fronds over the lens keep their original size and shadows.
     if(fract(growth.y)>.011&&fract(growth.y)<.1&&abs(eye.y-root.y)<6.){
       vec2 boom=cameraPosition.xz-eye.xz,stem=root.xz-eye.xz;
       float range=dot(boom,boom);
       float t=clamp(dot(stem,boom)/max(.001,range),0.,1.);
       float crossTrack=length(stem-boom*t);
       float radius=.49+.63*smoothstep(1.3,5.,range)+.25*t;
       leafWindow=smoothstep(radius*.655,radius*1.414,crossTrack);
     }
     // Wind-sheared stems, with the displacement vanishing at soil level.
     // Vary both sides of the crown as well as the lean of the main stem.
     float treeId=mod(root.x*.492+root.z*1.025,6.28318);
     float rise=max(0.,position.y);
     float lean=smoothstep(.154,8.,rise)*(1.-step(2.7,growth.y));
     float palm=step(.181,fract(growth.y))*step(fract(growth.y),.254);
     bool compactStem=abs(fract(growth.y)-.172)<.0005;
     if(compactStem)lean*=.129;
     transformed.x+=lean*(.76*sin(treeId)+.266*cos(treeId+rise*(.72-.42*palm)))+(compactStem?.009:.048)*rise*sin(treeId*.97);
     transformed.z+=lean*.52*cos(treeId*2.+rise*.33);
     transformed.y+=.106*lean*(position.x*sin(treeId)+position.z*cos(treeId));
     float key=worldTree.x*.64+worldTree.z*.93;
     float breeze=.68*sin(clock*1.77+key*.244)+.27*cos(clock*2.91+key*.58)+.11*sin(clock*4.82+key);
     breeze*=1.+.946*rainWind;
     transformed.x+=breeze*growth.x;
     transformed.z+=breeze*growth.x*.52;
     transformed.y+=growth.x*.37*sin(clock*2.6+key);
     // Float each lily blade on the same sheltered-water spectrum as
     // sg-waves. Offset in object units so a small pad still rides a crest.
     if(abs(growth.y-2.36)<.001){
       vec2 wp=worldTree.xz;
       vec4 a=sin(vec4(dot(wp,vec2(-.847,.532))*.344,
                       dot(wp,vec2(-.942,-.336))*.582,
                       dot(wp,vec2(.167,.986))*.935,
                       dot(wp,vec2(-.773,.635))*1.714)
                       -clock*vec4(1.696,2.38,2.975,3.861)+vec4(1.267,.67,-1.21,2.94));
       float b=sin(dot(wp,vec2(-.996,.093))*2.32-clock*4.235+1.56);
       float swell=dot(a+.18*(a*a-.5),vec4(.115,.064,.053,.024))+.0154*(b+.18*(b*b-.5));
       transformed.y+=swell*.24*(1.-smoothstep(27.,96.,length(wp-cameraPosition.xz)))/max(.15,instanceMatrix[1].y);
     }
     if(vergePlane.z<-.1){
       // Negative values store the visibility limit of hand-planted beds.
       // Interpolate from the camera every render, also in the shadow pass.
       float radius=-vergePlane.z;
       float fade=1.-smoothstep(radius-min(16.,radius*.29),radius,distance(root,eye));
       transformed*=vec3(.29+.71*fade,fade,.29+.71*fade);
       leafWindow*=smoothstep(.0,.193,fade);
     }
     if(vergePlane.z>.1){
       float run=max(0.,dot(transformed.xz,vergePlane.xy));
       float trim=smoothstep(.765,2.97,rise)*run*run/(vergePlane.z+run);
       transformed.xz-=vergePlane.xy*trim;
       transformed.y+=trim*.283;
     }
   #endif`
 function adapt(s,shadow,street){
   if(street){
     s.vertexShader='attribute vec4 treeDetail; varying vec2 treeMask; varying float trunkHeight;\n'+s.vertexShader
     s.fragmentShader='varying vec2 treeMask; varying float trunkHeight;\n'+crownDither+s.fragmentShader
   }
   s.uniforms.clock=wind;s.uniforms.rainWind=weather.sgRain;s.uniforms.eye=observer;s.uniforms.bark={value:bark};s.uniforms.palmHide={value:palmMap};s.uniforms.stoneRind={value:rock}
   s.vertexShader='attribute vec2 growth; attribute vec3 vergePlane; varying vec2 movingBough; varying float leafWindow; varying vec3 rindPoint; uniform float clock,rainWind; uniform vec3 eye;\n'+s.vertexShader.replace('#include <begin_vertex>',flutter(street))
   s.fragmentShader='varying vec2 movingBough; varying float leafWindow; varying vec3 rindPoint; uniform sampler2D bark,stoneRind,palmHide;\n'+s.fragmentShader.replace('#include <map_fragment>',shadow?`
    if(abs(movingBough.y-1.)<.5)diffuseColor.a*=texture2D(map,vMapUv${street?',.13':''}).a;
    `:`
    float oakGrain=0.,veinShine=0.;
    if(movingBough.y<.5){
      vec3 scute=texture2D(bark,vMapUv).rgb;
      oakGrain=dot(scute,vec3(.38,.49,.13));
      scute=mix(scute,vec3(oakGrain),.293);
      if(movingBough.y>.213){
        // The scars of fallen coconut leaves encircle the bole unevenly.
        // The photographed cortex provides the cracks, rather than a ring
        // drawn at fixed intervals. Wrap the circumferential coordinate.
        vec2 uvPalm=vMapUv;
        uvPalm.x+=.141*sin(vMapUv.y*2.82)+.229*vMapUv.y;
        uvPalm.y+=.012*cos(vMapUv.x*6.283)+.009*sin(vMapUv.y*4.727);
        vec3 skin=texture2D(palmHide,uvPalm).rgb;
        oakGrain=dot(skin,vec3(.31,.55,.14));
        scute=mix(skin,vec3(oakGrain),.293)*(.791+.219*scute.g);
        float root=1.-smoothstep(.083,.461,vMapUv.y);
        scute*=mix(vec3(1.),vec3(.409,.31,.226),root);
        scute=mix(scute,vec3(.101,.154,.036),smoothstep(4.106,4.711,vMapUv.y));
        scute*=1.-.347*sgWet;
      }else if(movingBough.y>.181){
        scute=mix(scute,vec3(.187,.206,.058),.631);
      }else if(movingBough.y>.083&&abs(movingBough.y-.172)>.001){
        float freckle=smoothstep(.071,.17,scute.g);
        scute=mix(vec3(.083,.031,.026),vec3(.147,.204,.051),freckle);
      }else{
        // Growth aligned, two-scale lichen patches. A wet crevice darkens
        // before the exposed bark. Coral islands use the stone albedo for
        // their irregular outline rather than a periodic procedural band.
        vec3 oxide=texture2D(stoneRind,vMapUv*vec2(.71,.513)).rgb;
        vec3 detail=texture2D(bark,vMapUv*vec2(2.813,1.916)).rgb;
        float speck=oxide.g+detail.r*.526-.26*oakGrain;
        float mint=smoothstep(.603,.714,speck);
        float moss=smoothstep(.424,.572,speck-.33*detail.g);
        float gain=clamp(.846+detail.g*1.528,.732,1.39);
        scute*=gain;
        scute=mix(scute,vec3(.077,.106,.035)*gain,.639*moss);
        scute=mix(scute,vec3(.304,.321,.241)*gain,.68*mint);
        scute*=1.-sgWet*(.476-.361*oakGrain);
        oakGrain=oakGrain+.516*detail.g+.038*mint;
      }
      ${street?`
        if(movingBough.y<.083){
          float exposed=smoothstep(.02,1.05,trunkHeight);
          scute*=mix(vec3(.825,.77,.72),vec3(.85,.9,.99),exposed);
        }
      `:''}
      diffuseColor.rgb*=scute;
    }else if(movingBough.y<1.5){
      vec4 tileColor=texture2D(map,vMapUv,${street?'.13':'-.493'});
      // Mips average the bright leaves against transparent black. Recover
      // their chroma before coverage testing, retaining small lacework gaps.
      float scale=clamp(1./(.31+.69*tileColor.a),1.,2.35);
      vec3 leaf=tileColor.rgb*scale;
      leaf=mix(leaf,vec3(dot(leaf,vec3(.35,.48,.17))),.207);
      float foliage=step(.652,vMapUv.y);
      diffuseColor.rgb*=leaf*mix(vec3(.889,.935,.923),vec3(.816,.818,.703),foliage);
      ${street?`
        // The crown edge stays translucent above cooler inner foliage.
        float outer=smoothstep(7.1,15.3,trunkHeight);
        vec3 interior=mix(vec3(.72,.841,.898),vec3(.84,.911,.947),sgOvercast);
        diffuseColor.rgb*=mix(interior,vec3(.969,1.011,.992),outer);
      `:''}
      diffuseColor.rgb*=1.-.245*sgWet;
      veinShine=.414*tileColor.a;
      if(abs(movingBough.y-1.172)<.001){
        diffuseColor.rgb*=vec3(.84,.923,1.183);
        veinShine*=1.628;
      }
      float mask=tileColor.a;
      if( (vMapUv.y>.667&&vMapUv.x<.5)||(vMapUv.y<.333&&vMapUv.x>.75)) mask=min(1.,mask*1.347);
      diffuseColor.a*=mask;
    }else if(movingBough.y>2.05&&movingBough.y<2.084){
      float x=abs(vMapUv.x-.5)*2.,v=vMapUv.y;
      float w=max(.001,fwidth(x));
      if(movingBough.y<2.067){
        // The thickened pale veins of Alocasia branch into finer lines.
        // A magenta underside catches the low reflected forest light.
        vec2 stamp=vec2((1.012+.976*vMapUv.x)*.25,(.982-v*.961)/3.);
        vec3 dye=texture2D(map,stamp).rgb;
        float q=v*6.771-x*(.392+.886*v)-.254*x*x+.067*sin(12.*v+3.*x);
        float width=max(.002,fwidth(q));
        float rib=(1.-smoothstep(.011,.032+w,x))*(1.-v*.533);
        float edge=abs(fract(q)-.5);
        float veins=(1.-smoothstep(.004,.026+width*.541,edge))*(1.-smoothstep(.008,.419,width));
        float fine=(.5+.5*cos(q*43.9823))*(1.-smoothstep(.006,.111,width));
        float detail=clamp(.287+dye.g*11.643+dye.r*3.147,.37,1.873);
        diffuseColor.rgb*=vec3(.994,.929,.861)*detail*(.957+.13*fine);
        float back=1.-smoothstep(-.417,.075,dot(normalize(vNormal),normalize(vViewPosition)));
        float vein=max(.789*rib,.631*veins*(1.-.473*x));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(6.746,2.19,3.719),vein);
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.221,.711,.917),back);
      }else{
        float rib=abs(fract(vMapUv.x*6.)-.5);
        float line=(1.-smoothstep(.043,.104+w*3.,rib))*(1.-smoothstep(.013,.132,w));
        diffuseColor.rgb*=.93+.324*line;
      }
      diffuseColor.rgb*=1.-.222*sgWet;
      veinShine=1.32;
    }else if(movingBough.y>2.084&&movingBough.y<2.169){
      // Bird's nest ferns carry an uninterrupted dark centre rib and
      // fine, parallel side veins. Filter to pixel size under the canopy.
      vec2 f=vec2(abs(vMapUv.x-.5)*2.,vMapUv.y);
      float x=f.x*(.579+.421*f.y),rib=1.-smoothstep(.009,.026+fwidth(x),x);
      float sideVein=(f.y-.236*x-.036*x*x)*321.;
      float fine=(.5+.5*cos(sideVein))*(1.-smoothstep(.61,3.181,fwidth(sideVein)));
      diffuseColor.rgb*=mix(vec3(.904+.168*fine),vec3(.331,.282,.223),rib);
      diffuseColor.rgb*=1.-.233*sgWet;
      veinShine=1.-rib;
    }else if(movingBough.y>2.252&&movingBough.y<2.258){
      float x=abs(vMapUv.x-.5)*2.,w=fwidth(x);
      float rib=(1.-smoothstep(.032,.127+w,x))*(1.-smoothstep(.036,.643,w));
      float borders=smoothstep(.904,1. +w,x)*(1.-smoothstep(.116,.477,w));
      float ridges=cos(29.8*x+1.37*vMapUv.y)*(1.-smoothstep(.002,.08,w));
      diffuseColor.rgb*=(.978+.071*ridges)*(1.-.277*sgWet);
      diffuseColor.rgb*=1.+vec3(.229,.153,.107)*rib+vec3(.221,.116,.061)*borders;
      veinShine=1.197;
    }else if(movingBough.y>2.355&&movingBough.y<2.365){
      vec2 uv=vMapUv*2.-1.;
      float q=length(uv);
      float angle=atan(uv.y,uv.x+.000001);
      float vein=fract(angle*2.069+.034*sin(4.*angle+q*3.9)+.5);
      float rib=abs(vein-.5)*q;
      float aa=fwidth(rib)+.001;
      float ray=(1.-smoothstep(.001,.009+aa,rib))*(1.-smoothstep(.018,.106,aa));
      float branch=fract(q*9.2-abs(vein-.5)*2.43+.227*cos(7.*q+angle));
      float side=(1.-smoothstep(.007,.059+3.*aa,abs(branch-.5)))*(1.-smoothstep(.009,.055,aa));
      // Old copper patches, a thin rolled rim and the waxy surface.
      vec3 pigment=texture2D(stoneRind,rindPoint.xz*.721+uv*.509).rgb;
      float speck=texture2D(stoneRind,rindPoint.zx*2.783).b;
      float brown=smoothstep(.617,.735,pigment.b+speck*.196);
      float hollow=1.-smoothstep(.017,.096,q);
      float rim=smoothstep(.899,.997,q);
      diffuseColor.rgb*=vec3(.661+pigment.g*.496+.226*speck)+ray*vec3(.35,.199,.103)+side*.092;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.87,.572,.554),.468*brown);
      diffuseColor.rgb*=1.-.168*sgWet-.287*hollow;
      diffuseColor.rgb+=rim*vec3(.027,.023,.007);
      veinShine=1.861-ray*.529+speck*.413;
    }else if(movingBough.y>2.74){
      vec3 rockP=rindPoint*.764;
      vec3 rw=abs(inverseTransformDirection(vNormal,viewMatrix));
      rw*=rw;rw*=rw;rw/=max(.01,dot(rw,vec3(1.)));
      vec3 grit=vec3(texture2D(stoneRind,rockP.yz).b,texture2D(stoneRind,rockP.xz).b,texture2D(stoneRind,rockP.xy).b);
      float relief=dot(grit,rw)-.5;
      float stain=smoothstep(-.041,.152,relief+.123*sin(rockP.x*2.7+rockP.z*3.7));
      diffuseColor.rgb*=mix(vec3(1.041,1.,.982),vec3(.529,.812,.438),stain);
      diffuseColor.rgb*=clamp(1.+relief*3.6,.29,1.66);
      if(movingBough.y>3.08){
        float level=rindPoint.y+relief*.114+.032*sin(rockP.x*1.19-rockP.z*2.44);
        float wet=1.-smoothstep(.093,.325,level);
        float green=1.-smoothstep(.043,.166,level);
        float edge=smoothstep(.104,.169,level)*(1.-smoothstep(.177,.201,level));
        diffuseColor.rgb*=mix(vec3(1.08,1.04,1.12),vec3(.394,.417,.456),wet);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.566,.861,.471),green);
        diffuseColor.rgb+=edge*max(0.,relief)*vec3(.081,.064,.057);
      }
    }
   `)
 }
 const grade='uniform float sgDay,sgWet,sgDirect; uniform vec3 sgLightDir;\n'
 const mask=`
   if(treeMask.x>0.||treeMask.y<1.){
     float sampleTree=treePixel();
     if(sampleTree<treeMask.x||sampleTree>=treeMask.y)discard;
   }
 `
 function configure(target,targetDepth,street){
  target.customProgramCacheKey=()=>street?'street-tree-color':'plant-color'
  targetDepth.customProgramCacheKey=()=>street?'street-tree-depth':'plant-depth'
  target.onBeforeCompile=s=>{
    adapt(s,false,street)
    Object.assign(s.uniforms,weather)
    s.fragmentShader=(street?'uniform float sgOvercast;\n':'')+grade+s.fragmentShader.replace('#include <alphatest_fragment>',`
      ${street?mask:''}
      #include <alphatest_fragment>
      if(leafWindow<.05)discard;
      diffuseColor.a*=leafWindow;
    `).replace('#include <normal_fragment_begin>', `
      #include <normal_fragment_begin>
      // Leaf normals point out of a volume, independent of card winding.
      // Transmitted light softens the view up into the crown.
      if(movingBough.y>.5)normal=normalize(vNormal);
      else{
        vec3 tx=dFdx(-vViewPosition),ty=dFdy(-vViewPosition);
        vec3 u=cross(ty,normal),v=cross(normal,tx);
        float det=dot(tx,u);
        vec3 grad=(dFdx(oakGrain)*u+dFdy(oakGrain)*v);
        // Metric relief fades as texels subside beneath one pixel.
        float gain=(movingBough.y>.1?.0128:.0213)*(1.-smoothstep(.011,.139,length(tx)+length(ty)));
        grad*=gain*sign(det)/max(1.e-9,abs(det));
        normal=normalize(normal-grad*min(1.,.611/max(.001,length(grad))));
      }
    `).replace('#include <opaque_fragment>',`
      if(movingBough.y>.5&&movingBough.y<2.5){
        vec3 sun=mat3(viewMatrix)*sgLightDir;
        float trans=clamp(-dot(normal,sun),0.,1.);
        float edge=max(.0,-dot(normalize(vViewPosition),sun));
        float dew=pow(max(.0,dot(normal,normalize(sun+normalize(vViewPosition)))),19.);
        outgoingLight+=(.005+.056*sgDay)*diffuseColor.rgb;
        outgoingLight+=sgDirect*sgDay*(diffuseColor.rgb*vec3(1.04,.946,.41)*(.257*trans+.237*pow(edge,8.))
          +veinShine*(.016+.063*sgWet)*dew*vec3(.987,1.,.901));
      }
      #include <opaque_fragment>
   `)
  }
  targetDepth.onBeforeCompile=s=>{
    adapt(s,true,street)
    if(street)s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',mask+'#include <alphatest_fragment>')
  }
 }
 const street=streetTrees?{material:material.clone(),depth:depth.clone()}:null
 configure(material,depth,false)
 if(street)configure(street.material,street.depth,true)
 return {material,depth,street,wind,observer,ready:Promise.all(pending)}
}
class Plant{
 p=[];c=[];n=[];uv=[];growth=[];ix=[]
 put(p,n,c,u,v,wind=0,leaf=0){
   this.p.push(...p);this.n.push(...n);this.c.push(...c);this.uv.push(u,v);this.growth.push(wind,leaf+(this.tag||0))
 }
 solid(p,n,c,t,wind){
   this.put(p,n,[c[0]*t,c[1]*t,c[2]*t],.37,.22,wind,2)
 }
 // Connected rings share normals and longitudinal bark coordinates.
 limb(path,radii,sides,tone=.72,flared=false){
   const start=this.p.length/3
   // Mature lateral leaders soften around the joint without moving the
   // fork where a secondary limb is grafted. The two small contact rings
   // overlap the parent and the next joint, concealing a pipe-like edge.
   if(this.smooth&&radii[0]>.092&&path.length>2&&sides>=5&&!flared){
     const Q=[],R=[],last=path.length-1
     const behind=vec(path[0],path[1],-.061)
     Q.push(behind);R.push(radii[0]*.677)
     for(let i=0;i<last;i++){
       const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(last,i+2)]
       Q.push(b,b.map((v,k)=>(v+c[k])*.561-(a[k]+d[k])*.061))
       R.push(radii[i],.489*(radii[i]+radii[i+1]))
     }
     Q.push(path[last]);R.push(radii[last])
     path=Q;radii=R
   }
   const run=radii[0]>.473?2:1
   let dist=0,b1=[1,0,0]
   for(let j=0;j<path.length;j++){
     const p=path[j],a=path[max(0,j-1)],b=path[min(path.length-1,j+1)]
     if(j)dist+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
     const [x,y,z]=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2])
     if(abs(x)>.95&&j===0)b1=[0,0,1]
     const dot=b1[0]*x+b1[1]*y+b1[2]*z
     b1=unit(b1[0]-dot*x,b1[1]-dot*y,b1[2]-dot*z)
     const [u,v,w]=b1,dx=y*w-z*v,dy=z*u-x*w,dz=x*v-y*u
     const gain=tone*(.66+.44*min(1,max(0,p[1]*.46)))
     for(let k=0;k<=sides;k++){
       const t=k*tau/sides,ct=cos(t),st=sin(t)
       const nx=ct*u+st*dx,ny=ct*v+st*dy,nz=ct*w+st*dz
       const flare=flared?pow(max(0,1-max(0,p[1])/2.93),2)*pow(.5+.5*cos(7*t+.55*sin(t*3+.91)),2.1):0
       const r=radii[j]*(1+flare*1.047+.045*sin(3*t+dist*1.7)+.029*cos(5*t-dist*.8))
       this.put([p[0]+nx*r,p[1]+ny*r,p[2]+nz*r],[nx,ny,nz],[gain*.94,gain,gain*.97],k*run/sides,dist*.43)
       if(j&&k){
         const q=start+j*(sides+1)+k
         this.ix.push(q-sides-2,q-sides-1,q,q-sides-2,q,q-1)
       }
     }
   }
 }
 patch(tile,steps,fn){
   const k=this.p.length/3
   for(let j=0;j<=steps;j++)for(let i=0;i<=1;i++){
     const s=j/steps
     const [p,n,c,flutter]=fn(i,s)
     this.put(p,n,c,(tile%4+.004+.992*i)/4,(2-floor(tile/4)+.004+.992*s)/3,flutter,1)
     if(i&&j){
      const q=k+j*2+i
      this.ix.push(q-3,q-2,q,q-3,q,q-1)
     }
   }
 }
 // Roll each branch around its petiole and bend outward. The near/lower
 // leaves absorb indirect light while the tops receive warmer sunlight.
 spray(tile,p,a,l,h,w,roll,tone,steps=2,sway=.094,arch=.33){
   const dx=cos(a),dz=sin(a),co=cos(roll),si=sin(roll)
   this.patch(tile,steps,(u,v)=>{
      const lateral=(u-.5)*w,reach=v*l+arch*(u-.5)*sin(PI*v)*.87
      const P=[p[0]+dx*reach-dz*lateral*co,p[1]+v*h+lateral*si+arch*sin(PI*v)*(1.294-u*.583),p[2]+dz*reach+dx*lateral*co]
      const normal=unit(dx*.711-dz*(u-.5)*(1.08+.7*si),.187+.891*v+.221*co+.317*(u-.5)*si,dz*.711+dx*(u-.5)*(1.08-.7*si))
      const lum=tone*(.413+.633*v+.166*(u-.5)*si)
      return [P,normal,[.96*lum,lum,.97*lum],sway*v]
   })
 }
 geometry(){
   const g=new T.BufferGeometry()
   for(const [id,data,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2],['growth',this.growth,2]])
     g.setAttribute(id,new T.Float32BufferAttribute(data,n))
   g.setIndex(this.ix);g.computeBoundingSphere()
   return g
 }
}

function nest(m,p,a,s,young=false){
 const t=young?.81*s:s
 // Bed of fibrous root litter, cradled where the branch meets the trunk.
 const below=at(p,a,-.061*t,-.171*t)
 m.limb([below,at(p,a,0,-.031*t),at(p,a,0,.048*t)],[.063*t,.181*t,.094*t],7,.716)
 sculpt(m,young?'young':'nest',p,a,t)
}

function tree(m,species,near){
 const forest=species===2,r=random([5568,3137,88513][species]),fronds=random(26451+species*329)
 const lift=forest?5.6:0,spread=species===1?.84:forest?.67:1
 const trunk=[[-.01,-.65,.07],[0,.19,0],[.033,.71,-.09],[-.048,1.86,.06],[-.35,3.22+lift*.22,-.16],[-.48,4.65+lift,-.04],[-.37,5.55+lift,.28]]
 const radius=[.884,.759,.694,.582,.541,.621,.438].map(v=>v*(forest?.709:species===1?.811:1))
 if(near)sculpt(m,forest?'meranti':'saman',undefined,0,species===1?.811:1,1)
 else m.limb(trunk,radius,8,.814,true)
 if(near&&forest){
   nest(m,at(trunk[4],2.837,.338,-.289),2.837,1.05)
   // Aerial roots descend along the larger buttresses. Give only the
   // mature broadleaf forest form these twisting, moss-darkened strands.
   for(let i=0;i<4;i++){
      const path=[],w=[]
      for(let j=0;j<=13;j++){
        const t=j/13,h=t*10.4-.38
        const center=vec(trunk[3],trunk[5],min(1,max(0,(h-1.86)/8.79)))
        const q=at(center,i*2.399+1.31*sin(t*2.61)+t*3.77,.437+pow(1.-t,8)*1.11+.106*cos(t*16.+i),0)
        path.push([q[0],h,q[2]]);w.push(.078-.046*t)
      }
      m.limb(path,w,4,.61)
   }
 }
 for(let i=0;i<10;i++){
   const arm=i*2.399+r()*.319,inner=i>=7
   const reach=spread*(inner?2.28+r()*.92:6.45+r()*2.19)
   const p=vec(trunk[4],trunk[6],.257+i*.074+.083*sin(i*5.813+species*4.1))
   const height=lift+8.71+r()*2.14+(inner?3.52:0)+1.41*max(0,1-.13*reach)
   const end=at(p,arm,reach,height-p[1])
   const elbow=vec(p,end,.56)
   elbow[1]+=.177+r()*1.036+.918*sin(4.281*i+species*.931)
   const mid=at(elbow,arm+PI*.5,(r()-.5)*1.42,0)
   const knee=at(vec(p,mid,.49),arm+PI*.5,(r()-.5)*.78,.26+r()*.46)
   const crux=at(vec(mid,end,.49),arm+PI*.5,(r()-.5)*.89,-.37)
   const b1=at(vec(p,knee,.41),arm+PI*.5,.139,-.06)
   const b2=at(vec(knee,mid,.54),arm+PI*.5,-.129,.073)
   const trunkGain=inner?.70:1
   m.limb(near?[p,b1,knee,b2,mid,crux,end]:[p,knee,mid,crux,end],(near?[.443,.372,.316,.293,.247,.134,.045]:[.443,.316,.247,.134,.045]).map(n=>n*trunkGain),near?8:4,.72)
   for(let n=0;n<3;n++){
     m.spray(forest?2:1,crux,arm+(n-1)*.69,reach*.23+.82,1.67+.43*sin(i+n),2.37,.72*sin(i*5+n),.742,near?2:1,.12)
   }
   if(near&&(i===species||i===6-species)){
     const where=i===species?knee:mid
     nest(m,at(where,arm+.914,.073,i===species?.269:.137),arm,1.11+.236*fronds(),i!==species)
   }
   for(let j=0;j<4;j++){
     const side=j%2?-1:1,p1=j<2?mid:crux
     const a=arm+side*(j===3?.26:.73+r()*.49),dist=spread*(1.36+1.74*r())
     const node=at(p1,a,dist,1.19+r()*1.92)
     const bent=at(vec(p1,node,.49),a+PI*.5,(r()-.5)*.62,(r()-.44)*.69)
     const where=at(vec(bent,node,.66),a+PI*.5,.096,-.12)
     if(near){
       m.limb([p1,bent,where,node],[.146,.095,.066,.043],5,.729)
     }else m.limb([p1,node],[.131,.03],3,.77)
     if(near&&forest&&j===0&&i%3===2){
       for(let strand=0;strand<5;strand++){
         const hanging=[],width=[],start=vec(p1,bent,.16+.14*strand)
         const long=1.75+3.8*fronds()
         for(let n=0;n<8;n++){
            const q=n/7
            hanging.push([start[0]+.15*q*sin(q*5+strand),start[1]-long*q,start[2]+.13*q*cos(q*6+strand)])
            width.push(.024-.017*q)
         }
         m.limb(hanging,width,3,.62)
       }
     }
     // The secondary fans curve away from the primary trunk before leafing.
     for(let k=0;k<3;k++){
       const turn=a+(k-1)*1.331+(r()-.5)*.47
       const gain=(k===0?.78:1)*(inner?.8:1)
       const leaf=at(node,turn,gain*(.88+1.15*r()),(.07+r()*.98)*gain)
       const joint=at(vec(node,leaf,.61),turn+1.57,.17,r()*.33)
       if(near)m.limb([node,joint,leaf],[.063,.036,.015],3,.86)
       const seed=r()
       const tone=(.53+.52*seed)*(.87+(leaf[1]-lift-8)*.047)
       const total=near?5:2
       for(let n=0;n<total;n++){
         const angle=turn+n*2.4+.3*fronds(),reach=(.86+1.07*fronds())*gain
         const tile=forest?2:(n%3?1:0)
         const rise=(.36+1.19*fronds())*gain-(n===2?.55:0)
         const base=near?(n===3?joint:leaf):node
         m.spray(tile,base,near?angle:turn+(n===1?-.44:.394),near?reach:3.52*gain,near?rise:1.92*gain,near?(2.55+1.03*fronds())*gain:3.79*gain,fronds()*1.64-.82,tone*(near?.73+.54*fronds():.87),near?2:1,.12,.43*gain)
       }
     }
   }
 }
 return m
}

// A straight emergent crown carries competing lianas and tall, buttressed
// roots. The lower, spreading canopy instead breaks into four irregular
// leaders. Neither repeats the ten-way fork of the normal avenue form.
function veteran(m,high,near){
 const r=random(high?7312574:19608),frond=random(41881)
 const path=high?
  [[.21,-.82,.15],[0,.16,0],[.03,.786,.102],[.012,2.043,.03],[-.182,5.144,.082],[.27,8.863,-.206],[.52,12.35,-.663],[.307,15.281,-.411],[-.52,17.32,-.02],[-.741,19.026,.419]]:
  [[.228,-.723,-.046],[0,.126,0],[.07,.74,.108],[.213,1.427,.119],[.588,2.814,.378],[.75,3.513,.456],[1.346,4.471,.436]]
 const widths=high?[.817,.665,.54,.49,.42,.405,.359,.278,.189,.077]:[.997,.934,.837,.75,.77,.818,.639]
 if(!near)m.limb(path,widths,9,high?.894:.761,true)
 else{
   sculpt(m,high?'seraya':'veteran')
   if(high){
     nest(m,at(path[4],1.174,.396,.061),1.174,1.327)
     nest(m,at(path[3],3.87,.427,.281),3.87,.792,true)
   }else{
     nest(m,at(path[5],4.15,.655,.05),4.15,1.164)
   }
   if(high){
     // One heavy woody vine loops back into the canopy. Suspend smaller
     // stems between its high points, with little fronds along the bend.
     for(let stem=0;stem<3;stem++){
       const points=[],radii=[]
       for(let i=0;i<=18;i++){
         const t=i/18,phase=stem*1.441+1.71*t+t*t*2.873
         const reach=.362+(1.247+stem*.634)*sin(PI*t)**2+.448*sin(t*11+stem)
         const where=at(vec(path[1],path[7],t),phase,reach,1.113*sin(2*PI*t+stem*.298)-.249)
         points.push(where);radii.push((.084-.048*t)*(1-.172*stem))
         if(i>1&&i<17&&i%3===1)for(let q=0;q<3;q++)
          m.spray(2,where,q*2.4,.387,.288,.781,.34,.777,2,.037,.025)
       }
       m.limb(points,radii,4,.641)
     }
   }
 }
 const tuft=(p,a,d,y,tone)=>{
   const V=at(p,a,d,y),W=at(vec(p,V,.611),a+1.719,d*.14,-.061)
   if(near)m.limb([p,W,V],[.063,.038,.011],3,.911)
   else m.limb([p,V],[.052,.015],3,.91)
   const count=near?8:3
   for(let i=0;i<count;i++){
     const l=near?1.276+.997*frond():2.627+.694*frond()
     const w=near?2.364+.931*frond():3.979
     const t=high?(i%4===2?1:2):i%3===1?0:1
     const leaf=near&&i%4===1?W:V
     m.spray(t,leaf,a+2.4*i+.731*frond(),l,(i%5===1?-.611:.233)+frond()*(near?1.371:2.44),w,
         1.861*frond()-.931,tone*(.711+.616*frond()),near?2:1,.108,.578)
   }
 }
 const count=high?12:7
 for(let i=0;i<count;i++){
   const a=i*2.4+.621*r(),q=i/count
   const t=high?5.138+3.615*q:3.498+2.111*q
   const p=vec(path[floor(t)],path[floor(t)+1],t-floor(t))
   const d=high?5.738-2.872*q+1.543*r():9.349-4.928*q+1.793*r()
   const h=high?3.276+r()*1.815:3.274+3.855*q+1.572*r()
   const k=at(p,a+.329,d*.211,h*.514)
   const Q=at(p,a-.168,d*.439,h*.722)
   const C=at(p,a-.119,d*.657,h*.669)
   const D=at(p,a+.038,d,h*.971)
   const bend=at(vec(Q,C,.526),a+2.498,.344,.091)
   const R=high?.242:.417
   m.limb(near?[p,k,Q,bend,C,D]:[p,k,Q,C,D],
     (near?[1,.88,.738,.651,.491,.097]:[1,.88,.738,.491,.097]).map(z=>R*z),near?8:4,.794)
   if(near&&i%3===0){
     const p=high?Q:k
     nest(m,at(p,a+.84,.107,high?.136:.26),a,.796+.274*frond(),true)
   }
   const forks=high?3:5
   for(let j=0;j<forks;j++){
     const where=[Q,C,D,C,k][j],angle=a+(.21+.913*r())*(j%2===1?-1:1),turn=r()-.5
     const H=at(where,angle,1.433+.82*r(),.73+1.199*r())
     const mid=at(vec(where,H,.409),angle+1.571,turn,.389)
     if(near)m.limb([where,mid,H],[.127,.083,.039],5,.76)
     else m.limb([where,H],[.118,.024],3,.81)
     for(let t=0;t<3;t++)tuft(H,a+turn+(t-1)*1.421,.786+r()*1.281,r()*.937,.664+r()*.347)
   }
 }
}

function palm(m,near,shore=false){
 m.tag=.227
 const r=random(5511),shred=random(66175)
 const stem=(t)=>shore?[2.772*(t*1.54-.54*t*t)+.031*sin(t*9.73),t*9.843,.416*sin(t*3.56)+.152*t]:[.46*(t*t-.36*t),t*10.6,.137*sin(t*4.77)]
 const points=[],radii=[]
 const count=near?31:7
 for(let j=0;j<=count;j++){
   const t=j/count
   points.push(stem(j===0?-.042:t))
   radii.push(.222-.077*t+.126*Math.exp(-t*19)+.066*Math.pow(t,9)+.012*sin(j*1.66))
 }
 m.limb(points,radii,near?14:7,1.013)
 m.tag=.194
 const top=points[points.length-1]
 for(let i=0;i<23;i++){
   const a=i*2.4+.43*r(),t=i/22,dx=cos(a),dz=sin(a)
   const reach=(3.02+.871*r())*(1-.75*t**4)*(shore?1.24:1)
   const rise=5.8*t-2.13+.514*r()-(shore?1.14*(1-t):0)
   const arch=1.17+r()*.49-.61*t*t,bend=r()*.754-.377,gain=.62+.47*r()+t*.18
   const width=.64+.51*r()-.28*t*t+(shore?.14:0)
   const frond=(v,u)=>{
     const roll=u*width
     const run=v*reach,side=bend*v*v+roll
     const y=v*rise+sin(PI*v)*arch-.571*abs(roll)+roll*.19*cos(v*6.1)-.14
     return [top[0]+dx*run-dz*side,top[1]+y,top[2]+dz*run+dx*side]
   }
   if(near){
     const line=[],thin=[]
     for(let j=0;j<=7;j++){line.push(frond(j/7,0));thin.push(.056-.051*j/7)}
     m.limb(line,thin,4,1.126)
     // Real, partly split and curled leaflets catch a low sun edge-on.
     // The other leaflets are shared between the folded halves below.
     for(let j=0;j<11;j++){
       const w=(j%2?.016:-.016),side=j%2?1:-1,u=.127+(j+shred())*.061
       const v=u+.052+.091*shred(),L=.69+.428*shred()
       const mid=frond(u+.066,side*L*.563),tip=frond(v,side*L)
       mid[1]+=.093-.177*shred();tip[1]-=.193+.254*shred()
       const n=m.p.length/3,normal=unit(dx-dz*side,.41,dz+dx*side)
       const color=i===0&&shore?[.217,.128,.046]:[.099,.163,.044]
       m.solid(frond(u,.023*side),normal,color,.43,0)
       m.solid(frond(u+w,.017*side),normal,color,.39,0)
       m.solid(mid,normal,color,.667,.046)
       m.solid(at(mid,a,w*2.571,.008),normal,color,.781,.049)
       m.solid(tip,normal,color,.997,.081)
       m.ix.push(n,n+1,n+3,n,n+3,n+2,n+2,n+3,n+4)
     }
     if(i<10){
       m.limb([stem(.907+.042*t),stem(.948+.054*t),frond(.064,0)],[.117,.106,.038],5,.943)
     }
   }
   for(const sign of [-1,1]){
     m.patch(sign>0?4:5,near?7:3,(u,v)=>{
       const point=frond(v,sign*u)
       const normal=unit(.36*dx-.32*dz*sign,.72-.25*v+.42*t,.36*dz+.32*dx*sign)
       const shade=gain*(.408+.091*v)
       return [point,normal,shore&&i<2?[shade*1.237,shade*.784,shade*.591]:[shade*.91,shade,shade*.86],.057*v+.06*u]
     })
   }
 }
 if(near&&shore){
   m.tag=.227
   for(let i=0;i<9;i++){
     const a=tau*i/9
     m.limb([stem(.037),at(stem(.019),a,.298,0),at(stem(0),a,.486,-.178)],[.077,.056,.012],5,.661)
   }
   for(let i=0;i<18;i++){
     const a=i*2.399,A=at(top,a,.262+.245*r(),-.26-.358*r())
     const color=i%3?[.258,.333,.071]:[.312,.201,.089]
     const j=m.p.length/3
     for(let v=0;v<=4;v++)for(let u=0;u<=6;u++){
       const h=(v/4-.5)*PI,b=u*tau/6,n=[cos(h)*cos(b),sin(h),cos(h)*sin(b)]
       m.solid([A[0]+.132*n[0],A[1]+.168*n[1],A[2]+.132*n[2]],n,color,.66+.247*sin(h),0)
       if(v&&u){const b=j+7*v+u;m.ix.push(b-8,b-7,b,b-8,b,b-1)}
     }
   }
 }
 return m
}
// Individual tapered blades remain readable through a waist-height camera.
// Each clump fades into the turf with dark bases and a feathered silhouette.
function meadow(m){
 const r=random(2153)
 for(let i=0;i<31;i++){
   const a=i*2.399+.27*r(),d=.33*Math.sqrt(r()),h=.128+.348*r()-.134*d
   const root=[d*cos(a),-.044,d*sin(a)]
   const yaw=a+(r()-.5)*3.5,curve=.074+.18*r(),width=.009+.019*r()
   const dx=cos(yaw),dz=sin(yaw),nx=-dz*width,nz=dx*width
   const tip=at(root,yaw,curve,h),mid=at(root,yaw,curve*.23,h*.67)
   const lit=unit(dx,.65,dz)
   const tint=[.106+.082*r(),.142+.113*r(),.039+.061*r()]
   const v=.44+r()*.52,k=m.p.length/3
   for(const s of [-1,1])m.solid([root[0]+s*nx,root[1],root[2]+s*nz],lit,tint,v*.29,0)
   for(const s of [-1,1])m.solid([mid[0]+s*nx*.68,mid[1],mid[2]+s*nz*.68],lit,tint,v*.87,.021)
   m.solid(tip,lit,tint,v*1.55,.056)
   m.ix.push(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+4)
 }
}
// Each folded rachis uses one of three measured frond outlines. The centre
// rib stays attached to the stalk when the two sides flex in the breeze.
function fern(m){
 const r=random(94681)
 for(let i=0;i<18;i++){
   const a=i*2.399+.52*r(),dx=cos(a),dz=sin(a),t=i/18
   const l=.67+.61*r()-.69*t*t,h=-.018+.966*t*t+.153*r()
   const breadth=.112+r()*.106,curve=.63*r()-.314,tip=.45+.18*r()-.29*t*t
   const k=m.p.length/3,gain=.627+r()*.497,variant=i%3
   const bend=r()*.71-.35
   for(let j=0;j<=8;j++){
     const v=j/8,reach=l*v,mid=-.099+h*v+sin(PI*v)*tip
     for(let w=-1;w<=1;w++){
       const d=w*breadth+curve*v*v
       const H=mid-abs(w)*.044+w*(bend*.114+.046*sin(v*7.+i))
       const p=[reach*dx-d*dz,H,reach*dz+d*dx]
       const normal=unit(dx*(v-.34)-dz*w*.66,.84,dz*(v-.34)+dx*w*.66)
       const lum=gain*(.47+.73*v)
       m.put(p,normal,[.94*lum,lum,.96*lum],(2+(variant+.5+w*.48)/3)/4,(1+.016+.968*v)/3,.047*v,1)
       if(!j||w===-1)continue
       const n=k+j*3+w+1
       m.ix.push(n-4,n-3,n,n-4,n,n-1)
     }
   }
 }
}

function bramble(m,kind){
 const r=random(841+kind*117)
 const high=kind===8,len=high?3.81:1.19
 const stem=[[0,-.28,0],[-.06,.182*len,-.048],[-.174,.497*len,.124],[.061,.76*len,.112],[.267,len,-.179]]
 m.limb(stem,high?[.122,.086,.071,.047,.024]:[.051,.026,.018,.012,.007],high?6:4,.956)
 for(let k=0;k<(high?14:7);k++){
   const a=k*2.399+.818*r(),q=r()*2.78
   const base=vec(stem[1+floor(q)],stem[2+floor(q)],q-floor(q))
   const node=at(base,a,(high?.355:.127)+(high?.782:.416)*r(),.163+.55*r())
   m.limb([base,node],high?[.056,.013]:[.017,.006],3,.71)
   for(let j=0;j<(high?4:3);j++){
     const L=(.534+.52*r())*(high?1:.81),t=k%7===4?10:2
     m.spray(t,j%2?node:vec(base,node,.71),a+j*1.72,L,-.363+.892*r(),1.465*L,1.46*r()-.73,.662+.571*r(),2,.058,.191)
   }
 }
}

function treefall(m){
 const r=random(361117),stem=[
   [-1.968,-.189,.013],[-1.527,.068,.076],[-.893,.153,-.13],[-.297,.109,-.141],
   [.066,.09,-.057],[.484,.17,.141],[1.316,.148,.231],[1.667,.032,.124],[2.349,-.134,.181]
 ]
 m.limb(stem,[.254,.253,.243,.236,.222,.196,.174,.146,.069],9,.715)
 for(let i=0;i<7;i++){
   const p=stem[i+1],a=(i%2?1:-1)*(.687+1.18*r())
   const mid=at(p,a,.398,.124+r()*.297),tip=at(mid,a+.52*r(),.27+.64*r(),r()*.26-.426)
   m.limb([p,mid,tip],[.106,.073,.021],6,.642)
   if(i%3===0)m.spray(10,p,a,.423,.634,.625,.157,.742)
   for(let j=0;j<3;j++){
     const u=vec(p,mid,r())
     m.spray(7,u,a+.84*j,.188,.171+r()*.199,.312,.316,.43+.34*r(),2,.017,.054)
   }
 }
}
function granite(m,shore=false,near=true){
 if(shore)m.tag=.117
 const r=random(527664)
 const rock=(x,z,w,h)=>{
   const g=new T.IcosahedronGeometry(1,near?1:0),pts=g.getAttribute('position')
   const point=i=>{
     const u=pts.getX(i),v=pts.getY(i),q=pts.getZ(i)
     const irregular=1+.079*sin(7.317*u+3.385*q)+.072*cos(4.3*q+2.8*v)
     const X=min(u*irregular,.799-.196*v+.164*q)
     const Y=min(v*irregular,.748+.201*u-.121*q)
     const Z=max(q*irregular,-.772+.258*u-.244*v)
     return [x+w*(X+.237*Y),h*(Y+.228+.125*X),z+w*.814*(Z+.196*Y)]
   }
   for(let i=0;i<pts.count;i+=3){
     const p=point(i),q=point(i+1),s=point(i+2)
     const R=new T.Triangle(new T.Vector3(...p),new T.Vector3(...q),new T.Vector3(...s))
     const n=R.getNormal(new T.Vector3())
     const start=m.p.length/3
     for(const v of [p,q,s]){
       const N=unit(n.x*.657+.343*(v[0]-x)/w,n.y*.657+.343*v[1]/h,n.z*.657+.343*(v[2]-z)/w)
       const lum=.224+.491*min(1,max(0,v[1]/h+.217))
       m.put(v,N,[.272*lum,.271*lum,.244*lum],v[0],v[2],0,3)
     }
     m.ix.push(start,start+1,start+2)
   }
   g.dispose()
 }
 rock(0,0,.683,.491);rock(.39,-.513,.508,.297);rock(-.441,.491,.408,.209)
 if(shore)return
 for(let i=0;i<5;i++){
   const a=i*2.4
   m.spray(10,[.594*cos(a),.114,.57*sin(a)],a,.497,.13+r()*.173,.37+r()*.32,.52*r(),.604,2,.023,.164)
 }
}
function detritus(m){
 const r=random(5982)
 for(let i=0;i<13;i++){
   const a=tau*r(),L=.105+.143*r(),w=.023+.037*r()
   const x=.915*(r()-.5),z=1.06*(r()-.5),dx=sin(a),dz=cos(a)
   const lit=.47+r()*.58,n=unit(dx*.183,.96,dz*.163)
   const tint=[.131+r()*.202,.092+r()*.103,.036+r()*.059]
   const p=(d,u,h)=>[x+dx*d*L-dz*u*w,h,z+dz*d*L+dx*u*w]
   const j=m.p.length/3
   m.solid(p(0,0,.009),n,tint,.433*lit,0)
   for(const s of [-1,1])m.solid(p(.471,s,.023+r()*.036),n,tint,.81*lit,0)
   m.solid(p(.536,0,.016),n,tint,.617*lit,0)
   m.solid(p(1,.22,.012+r()*.047),n,tint,1.172*lit,0)
   m.ix.push(j,j+1,j+3,j,j+3,j+2,j+1,j+4,j+3,j+3,j+4,j+2)
 }
}

function shrub(m,kind){
 const r=random(1443+41*kind)
 if(kind===4)return fern(m)
 if(kind===6)return meadow(m)
 if(kind===7)return alocasia(m)
 if(kind===20)return licuala(m)
 if(kind===21)return lawn(m)
 if(kind===22)return avenue(m)
 if(kind===23)return spiderLily(m)
 if(kind===8||kind===9)return bramble(m,kind)
 if(kind===10)return treefall(m)
 if(kind===11)return granite(m)
 if(kind===12)return detritus(m)
 for(let i=0;i<12;i++){
  const a=2.4*i+r()*.64,b=.086+r()*.34
  const p=at([0,-.141,0],a,b,0)
  const h=.68+.73*r()-b*.69
  const tile=i%4===2?8:3
  m.spray(tile,p,a,.27+.54*r(),h,1.18+r()*.57,r()*.75-.37,.63+.59*r(),2,.043,.21)
 }
}
export function plant(kind,near=true){
 const m=new Plant()
 m.smooth=near&&(kind===2||kind===13||kind===14||kind===16)
 if([4,5,7,8,9,20].includes(kind))m.tag=.044
 if(kind<2)rainTree(m,kind,near,nest)
 else if(kind===2)tree(m,kind,near)
 else if(kind===3)palm(m,near)
 else if(kind===13||kind===14)veteran(m,kind===13,near)
 else if(kind===15)palm(m,near,true)
 else if(kind===16)ketapang(m,near)
 else if(kind===17)pandanus(m,near)
 else if(kind===18)granite(m,true,near)
 else if(kind===19)casuarina(m,near)
 else if(kind===24)sedge(m,near)
 else if(kind===25)thalia(m,near)
 else if(kind===26||kind===27)lilyPads(m,near,kind===27)
 else if(kind===28)willow(m,near)
 else if(kind===29)heliconia(m,near)
 else if(kind===30)traveller(m,near)
 else shrub(m,kind)
 return m.geometry()
}

// Terminalia catappa. The horizontal whorls sit on the same bent leader in
// both LODs. Each twig carries its own fan of broad leaves, with occasional
// senescent copper foliage below the light-catching outer crown.
function ketapang(m,near){
 const r=random(81764),leaves=random(74751)
 const stem=[[-.117,-.68,-.068],[0,.172,0],[.36,1.496,-.118],[.514,3.94,-.241],[.446,6.17,.183],[.879,8.611,.472],[1.115,11.337,.259],[1.649,13.61,-.103],[1.429,15.631,-.614]]
 m.limb(stem,[.591,.53,.417,.371,.327,.26,.191,.123,.042],near?15:6,.935,true)
 if(near)for(let i=0;i<5;i++){
   const a=i*2.4
   m.limb([stem[2],at(stem[1],a,.64,.135),at(stem[0],a+.1,1.582,.225)],[.196,.18,.053],6,.816)
 }
 for(let j=0;j<6;j++){
   const count=[4,5,5,5,4,3][j]
   const L=[6.678,7.556,8.092,6.478,4.703,2.237][j]
   for(let i=0;i<count;i++){
     const a=i*tau/count+.539*r()+j*1.877
     const length=L*(.762+.418*r()),p=vec(stem[3+j],stem[2+j],r()*.231)
     const elbow=at(p,a+.157,length*.25,.836)
     const middle=at(elbow,a-.193,length*.338,.128+r()*.403)
     const tip=at(middle,a+.077,length*.411,-.131+r()*.729)
     const R=.183-j*.018
     m.limb([p,elbow,middle,tip],[R,.873*R,.512*R,.023],near?7:3,.884)
     for(let k=0;k<4;k++){
       const B=k===0?tip:k===3?elbow:middle
       const b=a+[0,-.759,.938,i%2===0?-1.158:1.213][k]
       const C=at(B,b,k===0?.61:1.194+r()*1.352,.261+r()*.81)
       if(near)m.limb([B,vec(B,at(C,b+.411,.3,.338),.61),C],[.069,.043,.014],4,.771)
       const number=near?6:2
       for(let l=0;l<number;l++){
         const s=l*2.394+b+.38*leaves()
         const g=leaves(),t=leaves(),V=near&&l===5?B:C
         const pitch=(near?.638:1.294)+t-.877
         const H=near?1.31+g*.872:2.52+.79*g
         const width=near?2.063+1.51*t:3.729+.967*g
         const start=m.c.length
         m.spray(l%3===1?8:3,V,s,H,pitch,width,(g-.5)*1.331,.814+leaves()*.474+(j-3)*.043,near?2:1,.133,.603)
         if(near&&l===1&&g<.211)for(let q=start;q<m.c.length;q+=3){
           m.c[q]*=2.043;m.c[q+1]*=.755;m.c[q+2]*=.565
         }
       }
     }
   }
 }
}

// Pandanus tectorius. Prop roots fork above the sand, with several rosettes
// supported by one branching trunk. Keep each curved strap leaf continuous
// through its midrib so the spiky silhouette survives in profile.
function pandanus(m,near){
 m.tag=.044
 const r=random(95591),L=random(46795)
 const stem=[[0,-.391,0],[.147,.413,-.143],[.166,.973,-.274],[.303,1.431,-.289],[.716,2.016,-.491]]
 m.limb(stem,[.143,.152,.129,.124,.091],near?8:4,.987)
 const roots=near?13:6
 for(let i=0;i<roots;i++){
   const a=i*2.399+.1,top=i%2===0?stem[2]:stem[3]
   const knee=at(top,a,.267+.227*r(),-.331)
   const toe=at(knee,a,.313+.529*r(),-knee[1]-.312)
   m.limb([top,knee,toe],[.064,.051,.028],near?5:3,.908)
 }
 for(let n=0;n<3;n++){
   const a=n*2.397
   const p=n===0?stem[4]:at(stem[n+1],a,1.063,.162)
   if(n)m.limb([stem[n+1],at(stem[n+1],a,.588,-.085),p],[.133,.116,.073],near?7:3,.916)
   const count=near?46:n===0?22:14,steps=near?6:3
   for(let i=0;i<count;i++){
     const b=a+i*2.399+.172*L(),t=i/count,dx=cos(b),dz=sin(b)
     const h=2.684*t-1.102+.262*L(),d=(1.042+.639*L())*(1-.84*t**4)
     const arch=.749-.467*t+.18*L(),bend=.714*(L()-.5)
     const w=(near?.051:.113)+L()*.034,k=m.p.length/3
     const gain=.645+L()*.648
     const tint=t<.106?[.233,.158,.063]:t<.617?[.061,.156,.045]:[.119,.231,.047]
     for(let j=0;j<=steps;j++){
       const v=j/steps,s=v*(.346+.654*v),y=p[1]+h*v+sin(v*PI)*arch
       for(let u=-1;u<=1;u+=near?1:2){
         const q=bend*v*v+w*(1-v**2.86)*u,tilt=u*abs(u)*.391
         const V=[p[0]+d*s*dx-q*dz,y+.036*abs(u)*(1-v),p[2]+d*s*dz+q*dx]
         const normal=unit(dx*(v-.344)+dz*tilt,.477,dz*(v-.344)-dx*tilt)
         m.solid(V,normal,tint,(.387+.915*v+.127*t)*gain,.069*v*v)
         if(j&&u!==-1){
           const d=m.p.length/3-1,I=near?3:2
           m.ix.push(d-I-1,d-I,d,d-I-1,d,d-1)
         }
       }
     }
   }
 }
}

