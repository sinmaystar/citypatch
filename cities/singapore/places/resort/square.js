// The temporary steel and crowd barriers match the building site in
// photographs dated November 2026. The completed venue is not in service.
import * as T from 'three'
import {geometry,palette,volumes,signs,jibs} from '../../art/sg-resort/square.js'
import {sections} from './model.js'
import {placeSurvey} from './garden.js'
import {labels} from './index.js'
const registered=new WeakSet()
const netting=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
  depthWrite:false,opacity:.684,shininess:28,specular:0x121c19})
netting.forceSinglePass=true
netting.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 fNet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    fNet=position;
  `)
  s.fragmentShader='varying vec3 fNet;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uv=vec2(fNet.x*.871+fNet.z*.635,fNet.y)*vec2(26.,21.);
    vec2 span=max(fwidth(uv),vec2(.014));
    vec2 seam=1.-smoothstep(.163-.54*span,.178+.54*span,abs(fract(uv)-.5));
    seam=mix(seam,vec2(.338),smoothstep(vec2(.17),vec2(.76),span));
    float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    diffuseColor.a=.41+.344*max(seam.x,seam.y)+.295*edge;
    outgoingLight*=.941+.131*sin(fNet.z*3.016+fNet.x*2.776);
    #include <opaque_fragment>
  `)
}
export function square(site,sg){
 if(!registered.has(sg)){
   placeSurvey(site,sg,f=>f.name==='NS Square',246,volumes)
   registered.add(sg)
 }
 const meshes=sections(site,sg,geometry,palette)
 const gate=typeof document==='undefined'?null:labels(site,signs)
 const family=new Map()
 for(const obj of [...site.children]){
   if(obj.name.endsWith('debris netting'))obj.material=netting
   const id=obj.name.split(' / ')[0]
   if(!id.includes('crane'))continue
   if(!family.has(id)){
     const group=new T.Group()
     group.name=id;site.add(group)
     family.set(id,group)
   }
   family.get(id).add(obj)
 }
 const lot=jibs.map(([id,x,y,z,angle,reach,height],i)=>{
   const group=family.get(id),hook=family.get(id+' hook'),wire=family.get(id+' cable')
   group.position.set(x,y,z);group.add(hook,wire)
   wire.position.set(reach,1.686,0)
   hook.position.x=reach
   return t=>{
     const u=t*(.045+i*.0103)
     group.rotation.y=angle+.158*(Math.sin(u+i*1.402)-Math.sin(i*1.402))
     const drop=height+3.85*(Math.sin(u*1.51+i*.826)-Math.sin(i*.826))
     wire.scale.y=drop
     hook.position.y=1.686-drop
   }
 })
 function update(d,t){
   for(const lift of lot)lift(t)
   for(const {mesh,span} of meshes)mesh.visible=d<span+(mesh.visible?19:0)
   if(gate)gate.visible=d<419
 }
 update(0,0)
 return update
}
