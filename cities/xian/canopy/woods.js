// The land survey stores its summer overview in sRGB.
// Retain its hue through the change from individual crowns to wooded ground.
export function woodland(data,x,z){
  const region=data.region
  if(!region?.blocks)return 0
  const {meta:{west,north,overview,size},blocks}=region
  if(x<west||z<north||x>=west+size||z>=north+size)return 0
  const i=Math.floor((x-west)/overview.step),j=Math.floor((z-north)/overview.step)
  const k=4*(i+j*(size/overview.step)),map=blocks.overview
  return (map[k]<<16)|(map[k+1]<<8)|map[k+2]
}

export const seasonLight=`
  vec3 canopyTone(vec3 survey,vec3 root,vec3 n){
    vec3 cover=pow((survey+.055)/1.055,vec3(2.4));
    float upland=smoothstep(510.,1440.,root.y);
    float sky=smoothstep(.12,.91,sgOvercast)*smoothstep(.03,.368,sgSolar.y);
    vec3 ambient=vec3(.005,.012,.021)+vec3(.33,.39,.46)*sgDay;
    ambient+=vec3(.367,.349,.334)*sky*(1.-.88*sgRain);
    float beam=max(.0,dot(n,sgLightDir));
    vec3 sun=sgSunTint*mix(beam,sgLightDir.y,.22)*sgDirect*1.02;
    vec3 light=cover*(ambient+sun)*(1.-.31*sgWet);
    light*=mix(vec3(1.),vec3(.68,.778,.933),.39+.61*upland);
    vec3 leaves=mix(foliage(8.,root),foliage(4.,root),smoothstep(810.,2140.,root.y));
    return light*mix(vec3(.96,1.,1.086),leaves,.66);
  }
`
