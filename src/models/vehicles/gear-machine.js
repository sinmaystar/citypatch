// Shared physical response for small road vehicles and the tracked carrier.
// One draw per moving subassembly. No per-vehicle texture fetch or canvas.
import * as T from 'three'
import {plate} from '../materials/stone.js'
import {twill} from '../actors/gear-weave.js'
import {garment} from '../actors/gear-tailor.js'
import {pi,v} from '../actors/actors-model.js'

export const part=garment
export const tyre=c=>[c,1],coat=c=>[c,2],metal=c=>[c,3],hide=c=>[c,4],mirror=c=>[c,5],lamp=c=>[c,6],field=c=>[c,7],cloth=c=>[c,8],tail=c=>[c,9]

export function coach(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.12})
 const sky=plate('sky')
 const brake={value:0}
 m.userData.brake=brake
 m.userData.pilotFinish=true
 m.onBeforeCompile=s=>{
   const vary='varying vec3 stockP, stockN; varying float satin;\n'
   s.vertexShader='attribute float finish;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n stockP=position;stockN=normal;satin=finish;')
   if(sky)s.uniforms.shopSky={value:sky}
   s.uniforms.roadTile={value:twill()}
   s.uniforms.stopLamp=brake
   s.fragmentShader=vary+(sky?'uniform sampler2D shopSky;\n':'')+`
      uniform sampler2D roadTile;
      uniform float stopLamp;
      float finishID(float x){return 1.-step(.42,abs(x-satin));}
      float cell(vec3 p){
         p=fract(p*.1031);
         p+=dot(p,p.yzx+33.33);
         return fract((p.x+p.y)*p.z);
      }
      float cloud(vec3 p){
         vec3 b=floor(p),r=fract(p);r=r*r*(3.-2.*r);
         vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
         float f=mix(mix(cell(b),cell(b+x),r.x),mix(cell(b+y),cell(b+y+x),r.x),r.y);
         return mix(f,mix(mix(cell(b+z),cell(b+x+z),r.x),mix(cell(b+y+z),cell(b+x+y+z),r.x),r.y),r.z);
      }
   `+s.fragmentShader
   s.fragmentShader=s.fragmentShader
    .replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      float shoe=finishID(1.),coat=finishID(2.),steel=finishID(3.);
      float leather=finishID(4.),mirror=finishID(5.),lens=finishID(6.);
      float armour=finishID(7.),weave=finishID(8.),stop=finishID(9.);
      float grain=cloud(stockP*vec3(23.,67.,29.))-.5;
      float coarse=cloud(stockP*vec3(3.24,5.57,3.15))-.5;
      float grit=grain*.64+coarse;
      float spec=1.-smoothstep(.005,.019,length(fwidth(stockP)));
      vec3 w=stockN*stockN;w*=w;w/=max(.0001,w.x+w.y+w.z);
      vec3 coord=stockP*(2.53+5.27*weave);
      vec4 x=texture2D(roadTile,coord.zy)-.502;
      vec4 y=texture2D(roadTile,coord.xz)-.502;
      vec4 z=texture2D(roadTile,coord.xy)-.502;
      vec3 grainSlope=vec3(0.,x.g,x.r)*w.x+vec3(y.r,0.,y.g)*w.y+vec3(z.r,z.g,0.)*w.z;
      vec2 fibre=x.ba*w.x+y.ba*w.y+z.ba*w.z;
      diffuseColor.rgb*=1.+grit*(.106+.131*shoe+.124*leather+.195*armour+.169*weave)
                     +fibre.y*(.087+.38*shoe+.118*steel+.36*leather+.517*weave+.245*armour)
                     +fibre.x*weave*.46;
      // Matte paint with three low-contrast dyes, baked in each moving
      // part's coordinates so the patina turns with the turret and wheels.
      if(armour>.5){
         float fieldMix=cloud(stockP*vec3(1.31,2.13,1.63)+2.43)+grit*.125;
         vec3 dye=mix(vec3(.68,.704,.676),vec3(1.),smoothstep(.358,.415,fieldMix));
         dye=mix(dye,vec3(1.21,1.10,.88),smoothstep(.638,.693,fieldMix));
         diffuseColor.rgb*=dye;
         float stain=cloud(stockP*vec3(18.,2.47,14.));
         diffuseColor.rgb*=1.-.23*smoothstep(.51,.913,stain)*abs(stockN.z);
      }
      float dust=(shoe*.114+steel*.016+armour*.081)*(.39+grit*.59);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.166,.121,.079),max(0.,dust));
      roughnessFactor=clamp(.54+.273*shoe-.311*coat-.238*steel+.127*leather
                 -.417*mirror-.298*(lens+stop)+.228*armour+.343*weave+.123*grain+.16*fibre.y,.123,.959);
      metalnessFactor=.104-.091*shoe+.176*coat+.675*steel-.083*leather+.679*mirror-.058*weave;
    `)
    .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 dxG=dFdx(-vViewPosition),dyG=dFdy(-vViewPosition);
      vec3 uG=cross(dyG,normal),vG=cross(normal,dxG);
      float detG=dot(dxG,uG);
      vec3 deltaG=dot(dFdx(stockP),grainSlope)*uG+dot(dFdy(stockP),grainSlope)*vG;
      float relief=.047*coat+.089*steel+.33*weave+.24*leather+.308*shoe+.27*armour;
      normal=normalize(normal+sign(detG)*deltaG*relief/max(1.e-10,abs(detG)));
    `)
    .replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float fresnel=pow(1.-clamp(dot(eye,normal),0.,1.),4.);
      float h=asin(clamp(r.y,0.,1.))*.6366198;
      vec2 panorama=vec2(atan(r.x,-r.z)*.159154943+.95216,h-.0293*sin(h*3.14159));
      vec3 sky=${sky?'texture2D(shopSky,panorama,1.8-1.76*mirror).rgb':'vec3(.41,.58,.75)'};
      vec3 floorLight=mix(vec3(.041,.037,.033),vec3(.125,.137,.142),smoothstep(-.51,-.061,r.y));
      vec3 env=mix(floorLight,sky,smoothstep(-.06,.075,r.y));
      env+=vec3(.36,.329,.28)*(1.-smoothstep(.009,.091,abs(r.y)));
      outgoingLight+=env*((.053+.246*fresnel)*coat+steel*(.178+.217*fresnel)+.762*mirror);
      outgoingLight+=fresnel*(shoe*.012+leather*.026+.042*weave);
      float prismatic=1.+spec*(.107*cos(stockP.x*921.)+.135*sin(stockP.y*764.));
      outgoingLight+=diffuseColor.rgb*(lens*.409+stop*(.196+stopLamp*2.17))*prismatic;
      #include <opaque_fragment>
    `)
 }
 return m
}

// Tube, flattened in the lateral direction, following the radius of a
// wheel. The inner and outer return lips hold a highlight under rotation.
export function mudguard(add,color,z,y,r,width,start,end,n=28){
 const positions=[],ambient=[],indices=[]
 const profile=[[-1,-.41,.53],[-1,-.19,.91],[-.88,-.077,1],[-.62,0,1],[0,.049,1],[.62,0,1],[.88,-.077,1],[1,-.19,.9],[1,-.41,.5],[.91,-.37,.27],[.87,-.18,.33],[0,-.057,.42],[-.87,-.18,.33],[-.91,-.37,.27]]
 const count=profile.length
 for(let i=0;i<=n;i++){
   const a=T.MathUtils.lerp(start,end,i/n),round=1-.095*(i===0||i===n)
   for(let j=0;j<count;j++){
     const [x,h,ao]=profile[j],d=r+width*.5*h
     positions.push(x*width*.5*round,y+Math.cos(a)*d,z+Math.sin(a)*d)
     ambient.push(ao)
     const k=count*i+j,b=count*i+(j+1)%count
     if(i)indices.push(k-count,k,b,b,b-count,k-count)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(ambient,1))
 g.setIndex(indices);g.computeVertexNormals()
 add(g,color)
}

// Coil spring with a circular wire cross section coaxial with the damper.
export function spring(add,c,a,b,r,wire,turns=9){
 const start=v(...a),end=v(...b),axis=end.clone().sub(start)
 const dir=axis.clone().normalize(),r0=v(1,0,0),r1=dir.clone().cross(r0).normalize(),path=[]
 r0.crossVectors(r1,dir)
 for(let j=0;j<=turns*9;j++){
   const t=j/(turns*9),theta=t*2*turns*pi
   path.push(start.clone().addScaledVector(axis,t).addScaledVector(r0,r*Math.cos(theta)).addScaledVector(r1,r*Math.sin(theta)))
 }
 add(new T.TubeGeometry(new T.CatmullRomCurve3(path),turns*9,wire,5),c)
}
