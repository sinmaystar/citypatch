import * as T from 'three'
import {Batch,tau,sin,cos,finish} from './model.js'
import {near,far} from '../../art/sg-build/wave-bloom.js'
import {weatherUniforms} from '../../render/weather.js'
import {quayPaving} from '../../streets/quay-paving.js'
import {merlionWater} from './merlion-water.js'

// The Blender packets carry millimetre-scale position, a unit normal,
// linear colour and material finish per vertex, followed by triangle indices.
function decode({data,count}){
 const bytes=Uint8Array.from(atob(data),char=>char.charCodeAt(0))
 const packet=new DataView(bytes.buffer)
 const positions=new Float32Array(3*count)
 const normals=new Int8Array(3*count)
 const colours=new Uint8Array(3*count)
 const finishes=new Uint8Array(count)
 const indices=new Uint16Array((bytes.length-count*13)/2)
 for(let i=0;i<count;i++){
   const k=13*i
   for(let axis=0;axis<3;axis++){
     positions[i*3+axis]=packet.getInt16(k+2*axis,true)/2500
     normals[i*3+axis]=packet.getInt8(k+6+axis)
     colours[i*3+axis]=packet.getUint8(k+9+axis)
   }
   finishes[i]=packet.getUint8(k+12)
 }
 for(let i=0;i<indices.length;i++)indices[i]=packet.getUint16(count*13+i*2,true)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(positions,3))
 geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true))
 geometry.setAttribute('color',new T.BufferAttribute(colours,3,true))
 geometry.setAttribute('bloomFinish',new T.BufferAttribute(finishes,1,true))
 geometry.setIndex(new T.BufferAttribute(indices,1))
 geometry.computeBoundingSphere()
 return geometry
}

let meshes
const paints=new WeakMap()
function bloomPaint(sg){
 if(paints.has(sg))return paints.get(sg)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:1})
 material.customProgramCacheKey=()=> 'Wave Bloom • ceramic and bronze'
 material.onBeforeCompile=shader=>{
   shader.uniforms.sgNight=weatherUniforms(sg).sgNight
   const vary='varying vec3 bloomPosition, bloomNormal;\nvarying float bloomMetal;\n'
   shader.vertexShader='attribute float bloomFinish;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bloomPosition=position;
      bloomNormal=normal;
      bloomMetal=bloomFinish;
   `)
   shader.fragmentShader='uniform float sgNight;\n'+vary+shader.fragmentShader
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.53-.48*bloomMetal,.19,.56);
     `)
     .replace('#include <metalnessmap_fragment>',`
       #include <metalnessmap_fragment>
       metalnessFactor*=smoothstep(.23,.79,bloomMetal)*.74;
     `)
     .replace('#include <opaque_fragment>',`
       vec3 surfaceNormal=normalize(bloomNormal);
       vec3 toWarm=vec3(3.72,1.09,2.9)-bloomPosition;
       vec3 toCool=vec3(-2.93,1.03,-2.11)-bloomPosition;
       vec3 toBay=vec3(3.66,1.09,-3.11)-bloomPosition;
       float warm=max(dot(normalize(toWarm),surfaceNormal),0.)/(1.+.044*dot(toWarm,toWarm));
       float cool=max(dot(normalize(toCool),surfaceNormal),0.)/(1.+.027*dot(toCool,toCool));
       float bay=max(dot(normalize(toBay),surfaceNormal),0.)/(1.+.047*dot(toBay,toBay));
       vec3 uplight=vec3(1.,.785,.552)*warm*.67+vec3(.665,.907,1.)*(cool*.64+bay*.35);
       outgoingLight+=diffuseColor.rgb*(.063+uplight)*sgNight;
       #include <opaque_fragment>
     `)
 }
 paints.set(sg,material)
 return material
}

// The wide, separately tessellated far mesh preserves the folded profile.
export function waveBloom(root,sg){
 meshes??={near:decode(near),far:decode(far)}
 const sculpture=new T.Mesh(meshes.near,bloomPaint(sg))
 sculpture.name='Wave Bloom • glazed ceramic sculpture'
 sculpture.castShadow=sculpture.receiveShadow=true
 root.add(sculpture)
 return distance=>{sculpture.geometry=distance<176?meshes.near:meshes.far}
}

// The inner stone rings are walkable. The water arc lands beyond the sea wall.
export function fountain(root,sg){
 const body=new Batch(),sculpture=waveBloom(root,sg)
 // The apron meets the waterside flight at its first nosing. Keep its
 // outer slabs landward so they cannot cover the descending walkable treads.
 const {x,z,ux,uz,lip}=quayPaving(sg).flight
 const nosing=root.worldToLocal(new T.Vector3(x+lip*uz,0,z-lip*ux))
 const seaward=new T.Vector3(uz,0,-ux).transformDirection(root.matrixWorld.clone().invert())
 const edge=nosing.dot(seaward)
 // Chamfered nosings and a recessed joint throw a shadow beneath
 // every slab. Revolve just the profile instead of stacking coplanar caps.
 function ring(c,r,y,R,Y,n=96){
   body.patch(c,n,1,(u,v)=>{
      const dx=cos(-tau*u),dz=sin(-tau*u)
      const outward=dx*seaward.x+dz*seaward.z
      const radius=r+(R-r)*v
      const w=outward>0?Math.min(radius,edge/outward):radius
      return [w*dx,y+(Y-y)*v,w*dz]
   })
 }
 ring(0x756e65,7.94,-3.42,7.94,-.19)
 ring(0x484848,7.94,-.19,7.94,-.137)
 ring(0x857d73,7.94,-.137,8,-.13)
 ring(0xbcb7ad,8,-.13,8,-.017)
 ring(0xd8d2c3,8,-.017,7.985,0)
 ring(0xb7b3a9,7.985,0,3.396,0)
 for(let i=0;i<4;i++){
   const r=3.44-i*.25,y=i*.136
   ring(0x655e54,r-.02,y,r-.02,y+.021)
   ring(0xa39e95,r-.02,y+.021,r,y+.032)
   ring(0xbdb8ae,r,y+.032,r,y+.123)
   ring(0xdfdccf,r,y+.123,r-.012,y+.136)
   ring(0xc7c3ba,r-.012,y+.136,r-.281,y+.136)
 }
 ring(0x5a6361,2.422,.544,2.3,.856)
 ring(0x4c5655,2.3,.856,.001,.856)
 const plinth=body.put(root,'Wave Bloom • stone plinth')
 const spill=plinth.material=finish.clone()
 spill.customProgramCacheKey=()=> 'Wave Bloom • plaza spill'
 spill.onBeforeCompile=s=>{
   finish.onBeforeCompile(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 offset=worldBlock.xz+vec2(3060.,1303.);
     float radius=length(offset);
     float halo=1.-smoothstep(2.,6.88,radius);
     // Deck courses keep running through the adjacent promenade.
     // Avoid seams near the polar unwrap with an integer tile count.
     vec2 paver=mat2(.99428,.1068,-.1068,.99428)*offset;
     vec2 sizes=vec2(1.18,.574);
     vec2 pattern=paver+vec2(.59*mod(floor(paver.y/.574),2.),0.);
     vec2 grid=abs(fract(pattern/sizes+.5)-.5)*sizes;
     vec2 aa=clamp(fwidth(paver)*.57,.00078,.41);
     vec2 grout=min(vec2(1.),vec2(.0043)/aa)*(1.-smoothstep(max(vec2(0.),.0043-aa),.0043+aa,grid));
     float slab=fract(sin(dot(floor(pattern/sizes),vec2(13.156,44.512)))*619.83);
     float len=max(.001,radius);
     float ramp=.43+worldBlock.y-2.08;
     float phase=atan(offset.y,offset.x)*5.092958+.5*floor((ramp-.429)/.136);
     float seam=abs(fract(phase+.5)-.5)*len*.19635;
     float w=min(max(aa.x,aa.y),.136);
     float joinLine=min(.0046/w,1.)*(1.-smoothstep(max(.0,.0046-w),.0046+w,seam));
     float stairs=step(.005,worldBlock.y-2.08)*step(radius,3.451);
     float grain=texture2D(sgGrain,paver*.972).b-.5;
     float chips=texture2D(sgGrain,paver*3.17).b-.5;
     float stain=texture2D(sgGrain,paver*.172).b-.5;
     float dark=mix(max(grout.x,grout.y),joinLine,stairs);
     float lip=1.-smoothstep(.0,.224,abs(radius-3.443));
     float edgeBand=1.-smoothstep(.109,.118+w,abs(radius-7.845));
     float damp=clamp(.531*sgWet+lip*.432+stain*.52,0.,1.);
     float highlight=pow(max(0.,1.-abs(dot(normal,eye))),4.);
     outgoingLight*=clamp(1.+grain*1.43+chips*1.72+stain*.517+.157*(slab-.5)*(1.-stairs),.54,1.33)
                    *(1.-.58*dark)*(1.-.418*damp)*(1.-.29*edgeBand);
     outgoingLight+=damp*highlight*vec3(.177,.195,.212)*sgDay;
     outgoingLight+=vec3(.873,.922,1.)*diffuseColor.rgb*halo*.34*sgNight;
     #include <opaque_fragment>
   `)
 }
 const jet=merlionWater(root,sg)
 return (distance,time)=>{sculpture(distance);jet(distance,time)}
}
