import * as T from 'three'
import {plate} from '../materials/stone.js'
import {wristDetail,closeShadows} from './gear-dermis.js'
import {twill} from './gear-weave.js'
import {paint,pi,v} from './actors-model.js'

// A single merged draw per bone still supports fabrics, metal, enamel,
// smoked lenses and luminous strips. The material identifier is constant
// over each triangle. All of the grain is anchored in object space.
export const canvas=c=>[c,1], enamel=c=>[c,2], alloy=c=>[c,3], leather=c=>[c,4], lens=c=>[c,5], lit=c=>[c,6], skin=c=>[c,7]
export function flightMaterial(silk=false){
 const mat=paint()
 mat.userData.pilotFinish=true
 const consoleLight={
   instrumentPower:{value:0},instrumentRange:{value:new T.Vector2()},
   instrumentDirection:{value:v()},instrumentFill:{value:v()},instrumentReflection:{value:v()}
 }
 mat.userData.instrumentLight=consoleLight
 if(silk)mat.defines={...mat.defines,PILOT_SILK:1}
 const sky=plate('sky')
 mat.onBeforeCompile=shader=>{
  const vary='varying vec3 objectP,objectN; varying float surface,nail;\n'
  shader.uniforms.weaveTile={value:twill()}
  Object.assign(shader.uniforms,consoleLight)
  if(sky)shader.uniforms.pilotSky={value:sky}
  shader.vertexShader='attribute float finish;\n#ifdef USE_SKINNING\nattribute float keratin;\n#endif\n'+(silk?'attribute vec3 clothPoint;\n':'')+vary+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n surface=finish;\n#ifdef USE_SKINNING\n nail=keratin/255.;\n#else\n nail=0.;\n#endif\n'+
      (silk?'objectP=clothPoint; objectN=vec3(0.,0.,1.);':'objectP=position; objectN=normal;'))
  shader.fragmentShader=(shader.skinning?'#define ACTIVE_GARMENT 1\n':'')+vary+'uniform float instrumentPower; uniform vec2 instrumentRange; uniform vec3 instrumentDirection,instrumentFill,instrumentReflection; uniform sampler2D weaveTile;\n'+(sky?'uniform sampler2D pilotSky;\n':'')+shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>',()=>closeShadows(T.ShaderChunk.shadowmap_pars_fragment))
    .replace('#include <lights_phong_fragment>',`
      float fabric=1.-step(.4,abs(surface-1.));
      float enamel=1.-step(.4,abs(surface-2.));
      float metal=1.-step(.4,abs(surface-3.));
      float hide=1.-step(.4,abs(surface-4.));
      float lens=1.-step(.4,abs(surface-5.));
      float indicator=1.-step(.4,abs(surface-6.));
      float skin=1.-step(.4,abs(surface-7.));
      vec3 eyeDir=normalize(vViewPosition);
      float glancing=max(0.,1.-abs(dot(eyeDir,normal)));
      float fresnel=glancing*glancing*glancing;
      // Three projections in local bone space. Normal-map slopes are
      // converted via screen derivatives, including stretched arm bones.
      vec3 q=objectP*7.8125;
      vec3 w=objectN*objectN;w*=w;
      w/=max(.0001,dot(w,vec3(1.)));
      vec4 x=texture2D(weaveTile,q.zy)-.502;
      vec4 y=texture2D(weaveTile,q.xz)-.502;
      vec4 z=texture2D(weaveTile,q.xy)-.502;
      vec3 slope=vec3(0.,x.g,x.r)*w.x+vec3(y.r,0.,y.g)*w.y+vec3(z.r,z.g,0.)*w.z;
      vec2 yarn=x.ba*w.x+y.ba*w.y+z.ba*w.z;
      // Skin uses the aperiodic channel for both colour and pores.
      slope=mix(slope,vec3(y.a-z.a,z.a-x.a,x.a-y.a),skin);
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 u=cross(dy,normal),v=cross(normal,dx);
      float det=dot(dx,u);
      vec3 delta=dot(dFdx(objectP),slope)*u+dot(dFdy(objectP),slope)*v;
      float bump=.43*fabric+.235*hide+.042*enamel+.105*metal+.164*skin*(1.-.78*nail);
      normal=normalize(normal+sign(det)*delta*bump/max(1.e-10,abs(det)));
      diffuseColor.rgb*=1.+fabric*(yarn.x*.57+yarn.y*.33)+
                yarn.y*(hide*.68+enamel*.133+metal*.32+skin*.182);
      float cuticle=smoothstep(.23,.84,nail);
      if(skin>.5){
        // Stable variations in capillary colour and sun exposure. Use
        // the aperiodic dye channel instead of regular woven fibres.
        vec2 patchPt=objectP.xy+objectP.z*vec2(-.586,.726);
        float tint=texture2D(weaveTile,patchPt*1.217).a-.501;
        diffuseColor.rgb*=1.+vec3(.063,.139,.157)*tint;
        // Sample a small 3-D cell around this point. A planar skin
        // projection stretches a circular freckle into a scratch on
        // the back of a hand as the wrist rotates through ninety degrees.
        vec3 cell=objectP*346.;
        vec3 footprint=fwidth(cell);
        float amount=1.-smoothstep(.198,.85,max(footprint.x,max(footprint.y,footprint.z)));
        vec3 f=fract(floor(cell)*vec3(.1247,.1139,.19213));
        f+=dot(f,f.yzx+27.491);
        vec3 scatter=fract((f.xxy+f.yzz)*f.zyx);
        float mole=1.-smoothstep(.031,.198,length(fract(cell)-.5+.503*(scatter-.5)));
        float grain=texture2D(weaveTile,patchPt*21.664).a-.5;
        diffuseColor.rgb*=1.+vec3(.135,.163,.199)*grain*(.86-.55*cuticle)
                            -vec3(.36,.421,.47)*mole*smoothstep(.716,.934,scatter.x)*amount;
        #ifdef ACTIVE_GARMENT
          ${wristDetail}
        #endif
      }
      #include <lights_phong_fragment>
      material.specularShininess=21.+52.*cuticle+enamel*101.+metal*81.+lens*231.-fabric*14.+hide*12.+yarn.y*(26.*metal+17.*hide);
      material.specularColor=vec3(.015+.032*cuticle+.041*enamel+.132*metal+.165*lens+.017*hide-.008*fabric);
    `)
    .replace('#include <opaque_fragment>',`
      vec3 r=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
      float altitude=asin(clamp(r.y,0.,1.))*.63661977;
      vec2 uv=vec2(atan(r.x,-r.z)*.159154943+.95216,altitude-.0293*sin(altitude*3.14159));
      vec3 sky=${sky?'texture2D(pilotSky,uv,1.7-1.5*lens).rgb':'vec3(.38,.66,.92)'};
      vec3 water=mix(vec3(.033,.05,.071),vec3(.042,.188,.208),smoothstep(-.45,.0,r.y));
      vec3 horizon=mix(water,sky,smoothstep(-.05,.08,r.y));
      horizon+=vec3(.34,.29,.236)*(1.-smoothstep(.006,.075,abs(r.y)));
      float clearCoat=(.038+.39*fresnel)*enamel+(.145+.37*fresnel)*metal;
      outgoingLight+=horizon*clearCoat;
      vec3 tint=mix(vec3(.126,.30,.485),vec3(.59,.818,.91),fresnel);
      outgoingLight=mix(outgoingLight,outgoingLight*.33+horizon*tint,lens);
      outgoingLight+=diffuseColor.rgb*indicator*.85;
      // Local light falling on the skin controls grazing scatter. Keeping
      // a constant warm rim here made unlit fingers glow in night driving.
      float exposure=dot(outgoingLight,vec3(.27,.58,.15));
      float scatter=.435+.565*smoothstep(.007,.133,exposure);
      outgoingLight+=fresnel*(vec3(.068,.086,.106)*fabric+vec3(.089,.047,.027)*skin*scatter+.053*hide);
      if(skin>.5 && instrumentPower>0.){
         // The instrument cluster sits forward and below the hands.
         // Restrict its cool fill to the inside of the unarmoured wrist.
         float wrist=1.-smoothstep(-.081,.229,objectP.y);
         float range=1.-smoothstep(instrumentRange.x,instrumentRange.y,length(vViewPosition));
         float wash=instrumentPower*wrist*range*(1.-smoothstep(.021,.118,exposure));
         vec3 towardDial=normalize(instrumentDirection*vec3(sign(vViewPosition.x),1.,1.));
         float cosine=.12+.88*max(0.,dot(normal,towardDial));
         outgoingLight+=(instrumentFill+diffuseColor.rgb*instrumentReflection)*wash*cosine;
      }
      #include <opaque_fragment>
    `)
 }
 return mat
}

// Cross sections run top to bottom. Darkening at seam roots and a varying
// radius around the circumference give the fabric folds weight in shade.
// Row format [height, halfWidth, halfDepth, centreZ, occlusion, wrinkle, centreX]
export function loft(rows,count=20,round=1,phase=0){
 const vertices=[],ao=[],indices=[]
 const curve=a=>Math.sign(a)*Math.pow(Math.abs(a),round)
 for(let i=0;i<rows.length;i++){
  const [y,rx,rz=rx,z=0,shade=1,fold=0,x=0]=rows[i]
  for(let j=0;j<count;j++){
   const a=2*pi*j/count,s=Math.sin(a),c=Math.cos(a)
   const wrinkle=Math.sin(a*3+phase+y*29)*.53+Math.sin(a*5-phase+y*18)*.34+.13*Math.cos(7*a-y*15)
   const depth=fold*wrinkle
   vertices.push(x+(rx+depth)*curve(s),y+fold*(.68*s+.56*Math.sin(2*a+phase+y*17)),z+(rz+depth*.87)*curve(c))
   ao.push(shade*(1+depth*9))
   const idx=i*count+j,nxt=i*count+(j+1)%count
   if(i)indices.push(idx-count,idx,nxt,nxt,nxt-count,idx-count)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return geometry
}

export function pipe(add,c,points,r,n=12,b=7,tip=1){
 const curve=new T.CatmullRomCurve3(points.map(a=>v(...a)))
 const geo=new T.TubeGeometry(curve,n,r,b)
 if(tip!==1){
  const p=geo.attributes.position,q=v(),start=v()
  for(let i=0;i<=n;i++){
   curve.getPointAt(i/n,start)
   for(let j=0;j<=b;j++){
    const k=i*(b+1)+j
    q.fromBufferAttribute(p,k).lerp(start,(1-tip)*(i/n)**1.68)
    p.setXYZ(k,q.x,q.y,q.z)
   }
  }
 }
 add(geo,c)
}
