// Packed Blender meshes. Positions are local signed millimetres. Paint
// comes from the Blender face slots and sliding panels have two channels
// so only doors on the actual platform side open.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'

export function railKit({parts,bytes},label){
 const shapes=new Map()
 let raw
 function shape(name){
  let g=shapes.get(name)
  if(g)return g
  raw??=gunzipSync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)))
  const [at,count,size]=parts[name],view=new DataView(raw.buffer,raw.byteOffset+at)
  const positions=new Float32Array(count*3),colors=new Float32Array(count*3),info=new Float32Array(count*3)
  const c=new T.Color()
  for(let i=0;i<count;i++){
    const p=i*12,j=i*3
    for(let k=0;k<3;k++){
      positions[j+k]=view.getInt16(p+k*2,true)*.001
      info[j+k]=view.getInt8(p+9+k)
    }
    c.setRGB(view.getUint8(p+6)/255,view.getUint8(p+7)/255,view.getUint8(p+8)/255,T.SRGBColorSpace)
    c.toArray(colors,j)
  }
  // Duplicate vertices at crease boundaries only. Facets on the rolled roof
  // are deliberate. The broad aluminium panels retain straight reflections.
  g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.setAttribute('railInfo',new T.BufferAttribute(info,3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(raw.buffer,raw.byteOffset+at+count*12,size),1))
  g.computeVertexNormals();g.computeBoundingSphere();g.userData.keep=true
  shapes.set(name,g)
  return g
 }
 let metal,glazing
 const flight={value:0},day={value:1}
 function light(t,shade){
  flight.value=t
  day.value=1-.95*shade
 }
 function material(window=false){
  if(window&&glazing)return glazing
  if(!window&&metal)return metal
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,
    specular:0x101316,shininess:31,transparent:window,depthWrite:!window})
  m.customProgramCacheKey=()=>window?'mrt-window-11':'mrt-coach-11'
  m.onBeforeCompile=s=>{
    s.uniforms.railClock=flight;s.uniforms.railDay=day
    s.vertexShader=`attribute vec3 railInfo; varying vec3 carLocal; varying vec3 carWorld;
      varying float finishRail; varying vec3 train;
 `+s.vertexShader
     .replace('#include <color_vertex>','vColor=vec4(color,1.);')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
        finishRail=railInfo.x;train=instanceColor;
        if(abs(railInfo.z)>.5){
          float slide=railInfo.z>0.?train.r:train.g;
          transformed.z+=railInfo.y*slide;
          transformed.x+=railInfo.z*min(slide*1.3,.047);
        }
        carLocal=transformed;
        carWorld=(instanceMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader=`varying vec3 carLocal; varying vec3 carWorld; varying vec3 train;
      varying float finishRail; uniform float railClock,railDay;
      float micro(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 `+s.fragmentShader
     .replace('#include <opaque_fragment>',`
        float m=floor(finishRail+.5);
        vec3 V=normalize(vViewPosition);
        vec3 W=normalize(carWorld-cameraPosition);
        vec3 N=inverseTransformDirection(normal,viewMatrix);
        vec3 R=reflect(W,N);
        float glint=pow(1.-clamp(abs(dot(normal,V)),0.,1.),3.);
        float near=1.-smoothstep(12.,47.,length(vViewPosition));
        vec3 sky=mix(vec3(.101,.129,.119),vec3(.57,.727,.95),smoothstep(-.258,.214,R.y))*railDay;
        float lamp=pow(max(0.,dot(R,normalize(vec3(.52,.6,-.61)))),27.);
        vec3 printColour=diffuseColor.rgb;
        outgoingLight=mix(outgoingLight,printColour*.418,(1.-railDay)*.72);
        if(m==1.){
          float brush=(micro(floor(carLocal.xy*vec2(997.,370.))+floor(carLocal.z*.716))-.5)*.054*near;
          outgoingLight=mix(outgoingLight,sky,.117+.204*glint)+(.114*lamp+brush)*printColour;
        }else if(m==2.){
          float sweep=smoothstep(.785,1.,abs(carLocal.x)*.19+fract(carLocal.y*1.437));
          outgoingLight=mix(printColour*.39,sky,.066+glint*.369)+.031*lamp+vec3(.015,.017,.023)*sweep;
        }else if(m==3.){
          outgoingLight=printColour*1.21;
        }else if(m==4.){
          float ripple=.012*near*sin(carLocal.z*7.31+carLocal.y*1.56);
          diffuseColor.a=.136+.217*glint+ripple;
          outgoingLight=(printColour*.38+sky*.493+.04*lamp)*(.77+.23*railDay);
        }else if(m==6.){
          float dust=micro(floor(carLocal.xz*215.));
          outgoingLight*=.989+near*(dust<.087?.38:dust>.90?-.2:.0);
          float bench=1.-smoothstep(1.386,1.73,abs(mod(carLocal.z+2.839,5.678)-2.839));
          float under=smoothstep(.43,1.123,abs(carLocal.x))*bench;
          outgoingLight=outgoingLight*(1.-.537*under)+.021*pow(max(0.,sin(carLocal.x*2.2)),4.);
        }else if(m==7.){
          if(train.b==1.||train.b==4.)outgoingLight*=vec3(.83,1.182,.442);
          if(train.b==0.||train.b==5.)outgoingLight*=vec3(.78,.776,1.339);
          float shadow=1.-.371*smoothstep(1.187,1.425,abs(carLocal.x));
          outgoingLight=outgoingLight*shadow+glint*.081;
        }else if(m==8.){
          outgoingLight+=printColour*(.41+.37*sin(railClock*5.17));
        }else if(m==11.){
          vec2 ridge=vec2(carLocal.x*9.,carLocal.z*.8);
          outgoingLight*=.951+.041*cos(ridge.x)*near+.019*sin(ridge.y);
        }
        #include <opaque_fragment>`)
  }
  if(window)glazing=m;else metal=m
  return m
 }
 const unit=new T.Object3D()
 function pose(f,extraYaw=0,sx=1,sy=1,sz=1){
  unit.position.set(f.x,f.y,f.z)
  unit.rotation.set(f.pitch||0,-f.yaw-extraYaw,f.roll||0,'YXZ')
  unit.scale.set(sx,sy,sz);unit.updateMatrix()
  return unit.matrix
 }
 function pair(root,key,count,dynamic=false,cast=false){
  const all=[]
  for(const name of [key,key+'_glass']){
    if(!parts[name])continue
    const pane=name.endsWith('_glass')
    const mesh=new T.InstancedMesh(shape(name),material(pane),count)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
    mesh.name=label+' • '+name
    mesh.count=0;mesh.receiveShadow=!pane;mesh.castShadow=cast&&!pane
    mesh.layers.enable(5)
    if(dynamic){
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    }
    root.add(mesh);all.push(mesh)
  }
  return {
    all,
    clear(){for(const m of all)m.count=0},
    push(matrix,right=0,left=0,id=0){
      for(const m of all){
        if(m.count>=count)continue
        const i=m.count++
        m.setMatrixAt(i,matrix);m.instanceColor.setXYZ(i,right,left,id)
      }
    },
    commit(){
      for(const m of all){
        m.visible=m.count>0
        if(!m.count)continue
        m.instanceMatrix.needsUpdate=true
        m.instanceColor.needsUpdate=true
        if(!dynamic)m.computeBoundingSphere()
      }
    }
  }
 }

 return {pair,pose,light,dispose(){
   for(const shape of shapes.values())shape.dispose()
   metal?.dispose();glazing?.dispose()
   shapes.clear()
 }}
}
