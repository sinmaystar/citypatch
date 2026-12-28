import * as T from 'three'
import {textureSource} from './source.js'
const art=typeof __SURFACES__==='undefined'?{}:__SURFACES__
const textures={},pending=[]
export const ready=()=>Promise.all(pending)
export function plate(id){
 if(textures[id])return textures[id]
 if(!art[id])return null
 let done,fail
 pending.push(new Promise((resolve,reject)=>{done=resolve;fail=reject}))
 const t=new T.TextureLoader().load(textureSource(art[id]),done,undefined,fail)
 t.wrapS=T.RepeatWrapping
 t.wrapT=id==='sky'?T.ClampToEdgeWrapping:T.RepeatWrapping
 t.anisotropy=id==='asphalt'?8:4
 t.name='Scan • '+id
 return textures[id]=t
}
// Orthogonal projections use world units on all three axes. Mask gradients
// by projected area so vertical strata don't streak around rounded corners.
const functions=`
 uniform sampler2D weatherTile;
 varying vec3 geoPoint;
 vec3 relief(vec3 p,vec3 n,out float albedo){
   vec3 weight=abs(n);
   weight*=weight;
   weight*=weight;
   weight/=max(.001,dot(weight,vec3(1.)));
   vec3 a=texture2D(weatherTile,p.zy).rgb;
   vec3 b=texture2D(weatherTile,p.xz).rgb;
   vec3 c=texture2D(weatherTile,p.xy).rgb;
   albedo=dot(vec3(a.b,b.b,c.b)-.502,weight);
   vec3 x=vec3(0.,a.g-.502,a.r-.502);
   vec3 y=vec3(b.r-.502,0.,b.g-.502);
   vec3 z=vec3(c.r-.502,c.g-.502,0.);
   return weight.x*x+weight.y*y+weight.z*z;
 }
`
export function grain(m,key,amount=1){
 const tex=plate(key)
 if(!tex)return m
 const ground=key==='sand'||key==='asphalt'
 const nested=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>cache+' relief '+key+amount
 m.onBeforeCompile=(shader,renderer)=>{
   nested.call(m,shader,renderer)
   shader.uniforms.weatherTile={value:tex}
   shader.vertexShader='varying vec3 geoPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 localP=vec4(transformed,1.);
     #ifdef USE_INSTANCING
        localP=instanceMatrix*localP;
     #endif
     geoPoint=(modelMatrix*localP).xyz;`)
   const scale=key==='rock'?.385:key==='asphalt'?.101:key==='sand'?.298:.256
   shader.fragmentShader=functions+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 normalWS=inverseTransformDirection(normal,viewMatrix);
     vec3 gpt=geoPoint*${scale};
     float reliefLevel;
     ${ground?`
      vec3 detail=texture2D(weatherTile,gpt.xz).rgb;
      vec3 grains=vec3(detail.r-.502,0.,detail.g-.502);
      reliefLevel=detail.b-.502;
     `:`
      vec3 grains=relief(gpt,normalWS,reliefLevel);
     `}
     float str=${Number(amount).toFixed(3)};
     float breakup=clamp(1.+reliefLevel*2.55*str,.24,1.83);
     diffuseColor.rgb*=breakup;
     vec3 slope=grains-normalWS*dot(normalWS,grains);
     normal=normalize(normal+mat3(viewMatrix)*slope*str*1.71);
     ${ground?'':`
       float wet=1.-smoothstep(.12,.78,geoPoint.y+.28*reliefLevel);
       diffuseColor.rgb*=1.-.23*wet;
       float stain=(.92+.08*sin(geoPoint.y*2.6+geoPoint.z*.93+geoPoint.x*.655));
       diffuseColor.rgb*=stain;
       ${m.isMeshStandardMaterial?'roughnessFactor=mix(.81-.29*reliefLevel,.24+.15*reliefLevel,wet);':''}
     `}
   `)
 }
 return m
}
