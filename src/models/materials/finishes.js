import {plate} from './stone.js'

// Authoring-space detail. AO has its own unique UVs in the GLB and does
// not set the scale of the wood grain, textile or limewash.
const finishes={
  timber:`
    vec2 grain=abs(axis.y)>.51?point.xz:vec2(uv.y,uv.x);
    float drift=.024*sin(grain.x*2.15+grain.y*1.02)+.011*sin(grain.x*5.97);
    vec2 timberUV=vec2((grain.y+drift)*.62,grain.x*.276);
    float board=texture2D(veneer,timberUV).r-.5;
    float streak=texture2D(veneer,timberUV*vec2(6.4,.493)).g-.5;
    float ring=sin((grain.y+drift)*246.+sin(grain.x*3.2)+streak*18.);
    ring*=1.-smoothstep(.003,.014,fwidth(grain.y));
    float patina=clamp(1.+board*1.31+streak*.91+ring*.032+fine*.22,.52,1.42);
    diffuseColor.rgb*=vec3(patina,.95*patina+.04,.8*patina+.19);
    erosion=board*.33+streak*.51;`,
  plaster:`
    float stain=texture2D(chip,uv*.068).g-.5;
    diffuseColor.rgb*=clamp(1.+grit*.25+fine*.345+stain*.235,.84,1.15);
    erosion=fine*.16;`,
  woven:`
    float weave=cos(uv.x*575.)*cos(uv.y*561.);
    diffuseColor.rgb*=.977+fine*.81+grit*.49+weave*.069*(1.-smoothstep(.001,.006,length(fwidth(uv))));
    erosion=.11+fine*.53;`,
  stone:`
    diffuseColor.rgb*=clamp(1.+1.07*grit+.835*fine,.46,1.46);
    erosion=.046+fine*.38;`,
  tile:`
    diffuseColor.rgb*=.989+fine*.3+grit*.26;
    erosion=-.035+grit*.27;`,
  'aged-metal':`
    diffuseColor.rgb*=.989+fine*.33+grit*.29;
    erosion=grit*.41;`,
  glass:`
    float stripe=texture2D(veneer,uv*vec2(.41,.073)).g-.48;
    diffuseColor.rgb*=1.+stripe*.66+fine*.22;
    erosion=stripe*.24;`,
  leaf:`
    diffuseColor.rgb*=.92+.52*fine+.85*grit;
    erosion=.036+fine*.58;`
}

export function finish(material,kind){
  if(!Object.hasOwn(finishes,kind)||!material.isMeshStandardMaterial)return
  const chip=plate('rock'),wood=plate('wood')
  if(!chip||!wood)return
  material.customProgramCacheKey=()=> 'citypatch-finish-'+kind
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{chip:{value:chip},veneer:{value:wood}})
    s.vertexShader='varying vec3 placePosition,placeNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      placePosition=position;placeNormal=normal;`)
    s.fragmentShader=`
      uniform sampler2D chip,veneer;
      varying vec3 placePosition,placeNormal;
      `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float erosion=0.;
      {
        vec3 point=placePosition,axis=abs(normalize(placeNormal));
        vec2 uv=axis.y>max(axis.x,axis.z)?point.xz:(axis.x>axis.z?point.zy:point.xy);
        float grit=texture2D(chip,uv*.54).r-.5;
        float fine=texture2D(chip,uv*2.186).g-.5;
        ${finishes[kind]}
      }`).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+erosion,.08,1.);`)
  }
}
