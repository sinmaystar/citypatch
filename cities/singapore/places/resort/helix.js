// The Helix • curved pedestrian route, viewing platforms and a short
// climbing link to the adjacent Bayfront Avenue walkway.
import * as T from 'three'
import {geometry,palette,volumes,link} from '../../art/sg-resort/helix.js'
import {placeSurvey} from './garden.js'
import {sections} from './model.js'
const installed=new WeakSet()
const clamp=t=>Math.min(1,Math.max(0,t))
function deck(x,z){
 const t=clamp(Math.min((z+1540.125)/30,(-1248.125-z)/28.3))
 const e=.097
 const w=t<e?t*t/(2*e):t>1-e?1-e-(1-t)**2/(2*e):t-e*.5
 return 2.065+6.135*w/(1-e)
}
function crossing(x){
 return 8.2+1.165*clamp((x+2391-link[0])/(link[1]-link[0]))
}
function fit(site,sg){
 if(installed.has(sg))return
 installed.add(sg)
 for(const f of sg.ways)if(f.name==='The Helix'&&f.flags&1){
   f.civic='Helix'
   const east=f.right>-2373&&f.bottom-f.top<3
   f.civicY=east?crossing:deck
   f.h=east?3.34:f.bottom-f.top<4?2.62:6.17
 }
 placeSurvey(site,sg,()=>false,179,volumes)
}
const fabrics=new Map()
import {weatherUniforms} from '../../render/weather.js'
function glass(name,sg){
 if(fabrics.has(name))return fabrics.get(name)
 const shield=name.endsWith('glass visors')
 const rail=name.endsWith('rail infill')
 const m=new T.MeshPhongMaterial({color:shield?0x679aa8:rail?0x889897:0xb5bdc1,
   shininess:shield?113:34,specular:shield?0x7a8f92:0x585754,
   side:T.DoubleSide,transparent:true,opacity:shield?.423:rail?.202:.537,depthWrite:false})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>'CityPatch / '+name
 m.onBeforeCompile=s=>{
   s.uniforms.sgNight=weatherUniforms(sg).sgNight
   s.vertexShader='varying vec3 pHelix;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     pHelix=position;
   `)
   s.fragmentShader='uniform float sgNight;varying vec3 pHelix;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 sight=normalize(vViewPosition);
     float fresnel=pow(1.-abs(dot(sight,normal)),2.6);
     vec3 ray=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
     vec3 sky=mix(vec3(.118,.195,.206),vec3(.534,.704,.795),smoothstep(-.14,.891,ray.y));
     sky=mix(sky,vec3(.044,.105,.255),sgNight);
     outgoingLight=mix(outgoingLight,sky,${shield?'.34+.31*fresnel':'.127+.218*fresnel'});
     diffuseColor.a+=.177*fresnel;
     ${shield?'':`
     vec2 v=${rail?'vec2(pHelix.z+pHelix.x,pHelix.y)*29.':'pHelix.xz*16.7'};
     vec2 uv=v+.28*v.yx*vec2(1.,-1.);
     vec2 filterSize=max(fwidth(uv),vec2(.01));
     vec2 wires=1.-smoothstep(vec2(.046)-filterSize*.47,vec2(.141)+filterSize*.47,abs(fract(uv)-.5));
     wires=mix(wires,vec2(.2),smoothstep(vec2(.20),vec2(.92),filterSize));
     diffuseColor.a+=.31*(max(wires.x,wires.y)-.2);
     `}
     #include <opaque_fragment>
   `)
 }
 fabrics.set(name,m)
 return m
}
export function helix(site,sg){
 fit(site,sg)
 const lot=sections(site,sg,geometry,palette)
 for(const {mesh} of lot)if(/glass visors|rail infill|stainless mesh/.test(mesh.name)){
   mesh.material=glass(mesh.name,sg);mesh.receiveShadow=false
   mesh.renderOrder=mesh.name.endsWith('glass visors')?2:1
 }
 return d=>{for(const {mesh,span} of lot)mesh.visible=d<span+(mesh.visible?14:0)}
}
