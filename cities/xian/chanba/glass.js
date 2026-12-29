import * as T from 'three'
import {tower} from './grade.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'

const cache=new WeakMap()

export function glazing(batch,root,uniforms){
  if(!batch.used)return
  let glass=cache.get(uniforms)
  if(!glass){
    glass=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
    glass.forceSinglePass=true
    glass.customProgramCacheKey=()=> 'chanba_clear_wall'
    glass.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms)
      s.vertexShader='varying vec3 point;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        point=position;
      `)
      s.fragmentShader=atmosphereFields+'varying vec3 point;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 pane=normalize(cross(dFdx(point),dFdy(point)));
        vec3 eye=normalize(cameraPosition-point);
        vec3 ray=reflect(-eye,pane);
        float fresnel=pow(1.-abs(dot(pane,eye)),3.);
        vec3 sky=mix(sgAir,sgZenith,smoothstep(.05,.93,ray.y));
        vec3 floorColor=vec3(.053,.107,.086)*(.21+.45*sgDirect);
        outgoingLight=mix(floorColor,sky*.51,smoothstep(-.041,.081,ray.y));
        float spec=pow(max(0.,dot(ray,sgLightDir)),112.);
        outgoingLight+=spec*sgDirect*sgSunTint;
        float outward=dot(eye.xz,normalize(point.xz-vec2(${tower.x},${tower.z})));
        float exterior=smoothstep(-.27,.14,outward);
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.49,.72,.62),exterior);
        diffuseColor.a=.19+.43*exterior+.26*fresnel;
        #include <opaque_fragment>
      `)
    }
    cache.set(uniforms,glass)
  }
  const mesh=batch.mesh(glass)
  mesh.name='Chang’an Tower glazing'
  mesh.castShadow=mesh.receiveShadow=false
  root.add(mesh)
}
