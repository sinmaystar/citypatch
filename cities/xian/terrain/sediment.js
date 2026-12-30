import {DataTexture,LinearFilter} from 'three'

// Gaoling records July–September as flood season and December–March as
// low water. This is a visual transition, with no change in navigable area.
export function riverSeason(month){
  return [0,0,0,.1,.24,.56,.92,1,.87,.41,.1,0][month-1]
}

export function channels({floodplain}){
  const {bytes,width,height}=floodplain??{bytes:new Uint8Array(4),width:1,height:1}
  const map=new DataTexture(bytes,width,height)
  map.magFilter=map.minFilter=LinearFilter
  map.needsUpdate=true
  return map
}

export const alluvial=/* glsl */`
  uniform sampler2D xaChannel;
  uniform float xaFlood;
  vec4 channelAt(vec2 p){
    vec2 sub=(p-xaArea.xy)/256.;
    vec2 tile=floor(sub);
    float n=xaArea.z/256.;
    if(min(tile.x,tile.y)<0.||max(tile.x,tile.y)>=n)return vec4(0.);
    vec2 address=texelFetch(xaChannel,ivec2(tile),0).rg;
    float slot=round(dot(address,vec2(255.,65280.)))-1.;
    if(slot<0.)return vec4(0.);
    vec2 size=vec2(textureSize(xaChannel,0));
    float cols=size.x/18.;
    vec2 offset=vec2(mod(slot,cols),floor(slot/cols))*18.+vec2(1.,n+1.);
    return textureLod(xaChannel,(offset+fract(sub)*16.)/size,0.);
  }

  float riverNoise(vec2 q){
    vec2 k=floor(q);
    vec2 f=fract(q);
    f=f*f*(3.-2.*f);
    return mix(mix(fieldHash(k),fieldHash(k+vec2(1.,0.)),f.x),
               mix(fieldHash(k+vec2(0.,1.)),fieldHash(k+1.),f.x),f.y)-.5;
  }
  float sandCover(vec4 bar,float grain){
    return smoothstep(.016,.138,bar.g)*smoothstep(.193,.795,bar.g+grain*.487);
  }
  vec3 bankColour(vec4 bar,vec2 p,float grain,float wet){
    float r=riverNoise(p*.018);
    float q=riverNoise(p*vec2(.023,.136)+r*1.825);
    float old=clamp(1.-bar.r*2.,0.,1.)*bar.b;
    float bed=sin(31.6*old+2.9*r+.8*q+.61*grain);
    float ridge=smoothstep(.242,.99,bed)*smoothstep(.09,.25,old);
    float damp=1.-smoothstep(.005,.223,old+.054*r);
    float dark=clamp(damp*.37+wet*.31+ridge*.149-q*.243-r*.142,0.,.67);
    vec3 sand=mix(vec3(.132,.081,.041),vec3(.639,.482,.337),bar.g);
    sand=mix(sand,vec3(.775,.653,.529),smoothstep(-.1,.36,r+q*.25));
    return sand*clamp(1.+grain*1.43,.501,1.42)*(1.-dark);
  }
  vec3 streamColour(vec4 bar,vec2 p,float grain){
    // The Jing and Wei can exchange colours. The clear side carries a
    // narrow tongue from the north through the first bend below Gaoling.
    float jing=clamp((bar.a-64./255.)*(255./191.),0.,1.);
    vec2 along=p-vec2(.69,.16)*sgTime;
    float sweep=riverNoise(along*vec2(.009,.037));
    float wake=riverNoise(along*vec2(.026,.167)+sweep*2.57);
    float front=smoothstep(.16,.84,jing+.366*sweep+.137*wake);
    jing=mix(jing,front,.923*(1.-smoothstep(350.,2560.,p.x-11418.)));
    float stream=mix(1.-jing,jing,xaFlood);
    float main=smoothstep(.076,.23,bar.a);
    float load=mix(.123,.079+.82*stream,main);
    float silt=clamp(load+.315*(bar.b-.24)+.113*grain+.074*sgRain+.241*sweep+.071*wake,0.,1.);
    vec3 colour=mix(vec3(.049,.101,.078),vec3(.246,.176,.091),silt);
    colour+=vec3(.047,.037,.015)*main;
    float shallow=sandCover(bar,grain+.29*sweep)*(.69-.41*xaFlood);
    return mix(colour,vec3(.431,.28,.159),shallow)*(1.+grain*.216+.115*wake+.163*sweep);
  }

  void riverBasin(inout vec3 land,inout float wooded,vec4 bar,vec2 p,float grain,float lit){
    float road=1.-smoothstep(.054,.156,lit);
    float river=road*smoothstep(.17,.8,bar.r+.16*grain);
    float beach=sandCover(bar,grain)*road;
    if(beach>.001)land=mix(land,bankColour(bar,p,grain,bar.r),beach);
    if(river>.001)land=mix(land,streamColour(bar,p,grain),river);
    wooded*=1.-max(river,beach);
  }
`
