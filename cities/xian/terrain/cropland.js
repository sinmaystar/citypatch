import * as T from 'three'

// Approximate winter wheat and summer maize on the 19th of each month.
// The June observation coincides with the change from wheat to maize.
const cycle=[
  [.26,.06],[.35,.06],[.73,.03],[.93,.04],[.42,.75],[0,0],
  [.8,.02],[1,0],[.5,.57],[.04,.18],[.41,.13],[.33,.07]
]

export function grainPhase(target,month){
  target.fromArray(cycle[month-1])
}

export function fields({meta,blocks}){
  const grid=meta.fields
  const side=grid?meta.size/grid.step:1
  if(grid&&(grid.bins!==32||!Number.isInteger(side)||side<1||side*side*2!==blocks.fields?.length))throw Error('Invalid field directions')
  const map=new T.DataTexture(grid?blocks.fields:new Uint8Array(2),side,side,T.RGFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

// Quantised bearings meet exactly on long runs. The local crop and the
// flight view share the same parcels, with furrows visible only on foot.
export const tillage=/* glsl */`
  uniform sampler2D xaPlots;
  uniform vec2 xaGrain;
  float fieldHash(vec2 p){
    vec3 f=fract(vec3(p.xyx)*vec3(.1137,.1581,.1641));
    f+=dot(f,f.yzx+18.134);
    return fract((f.y+f.z)*f.x);
  }
  float cropRows(vec2 p,vec2 footprint,float amount,float surface,inout vec3 pigment){
    if(amount<.02)return 0.;
    vec2 uv=(p-xaArea.xy)/xaArea.z;
    vec2 edge=min(uv,1.-uv);
    float rim=smoothstep(.0,.008,min(edge.x,edge.y));
    if(rim<.002)return 0.;
    float evidence=textureLod(xaPlots,uv,0.).g;
    amount*=smoothstep(.02,.93,evidence)*rim;
    if(amount<.02)return 0.;
    ivec2 cell=ivec2(uv*vec2(textureSize(xaPlots,0)));
    float angle=texelFetch(xaPlots,cell,0).r*(255.*3.14159265/32.);
    vec2 across=vec2(cos(angle),sin(angle)),along=vec2(-across.y,across.x);
    vec2 xy=vec2(dot(p,across),dot(p,along));
    vec2 pixel=max(vec2(.002),vec2(dot(footprint,abs(across)),dot(footprint,abs(along))));
    // The local reference outlines have a median width of 52 m and
    // length of 128 m. Adjacent strips share the same headland.
    float lot=floor(xy.x/364.);
    float y=xy.y+236.41*fieldHash(vec2(lot,angle));
    vec2 key=vec2(lot,floor(y/277.));
    float cut=fieldHash(key);
    float split=cut<.16?277.:277.*(.21+.593*cut);
    float y0=mod(y,277.);
    float lane=step(split,y0);
    float end=lane>.5?277.:split;
    float crossGap=min(y0-split*lane,end-y0);
    key.y=key.y*2.+lane;
    float strips=3.+floor(fieldHash(key+vec2(.47,.38))*9.);
    float span=364./strips;
    float band=mod(xy.x,364.)/span;
    float side=min(fract(band),1.-fract(band))*span;
    vec2 plot=vec2(13.*lot+floor(band),key.y)+angle;
    float crop=fieldHash(plot);
    float detail=1.-smoothstep(.44,1.41,max(pixel.x/span,pixel.y/max(12.,end-split*lane)));
    float repeat=.42+.22*crop;
    float furrow=sin(xy.x*6.283185/repeat+1.36*surface)
      *(1.-smoothstep(.21*repeat,.62*repeat,pixel.x));
    // Raised strips, access tracks and dark drainage edges.
    vec2 radius=.65*pixel+vec2(.34,.62);
    vec2 halfSpan=vec2(.71+crop,1.38);
    vec2 gap=vec2(side,crossGap)+surface*.34;
    vec2 line=clamp((halfSpan+radius-gap)/(2.*radius),vec2(0.),min(vec2(1.),halfSpan/radius));
    float ridge=max(line.x,line.y);
    float stubble=smoothstep(.82,1.8,pigment.r/max(.004,pigment.g));
    float exposed=smoothstep(.02,.69,crop+.084*stubble);
    vec3 shade=mix(vec3(.616,.725,.633),vec3(1.183,1.134,1.171),exposed);
    shade*=.978+.17*surface+furrow*.157+.143*(fieldHash(plot+.54)-.5);
    vec3 bank=mix(vec3(.335,.435,.228),vec3(1.391,1.238,1.176),step(.62,cut));
    shade=mix(shade,bank,ridge*.836);
    pigment*=mix(vec3(1.),shade,amount*detail);
    float green=xaGrain.x*mix(.963,1.14-crop*.412,detail);
    float gold=xaGrain.y*mix(.984,.7+.491*crop,detail);
    vec3 sprout=mix(vec3(.568,1.013,.581),vec3(.125,.654,.279),stubble);
    vec3 season=mix(vec3(1.),sprout,min(1.,green));
    season=mix(season,vec3(.994,1.139,.521),gold);
    pigment*=mix(vec3(1.),season,amount*(1.-ridge*detail*.837));
    return amount*(.14*furrow+.173*ridge);
  }
`
