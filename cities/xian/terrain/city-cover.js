import * as T from 'three'

// Diffuse colours for the classes in geo/canopy.py. The last byte records
// the share of built surfaces for the night pass.
const ink=[
  0x42434566,0x5353538a,0x64626294,0x76736eb9,
  0x86827ace,0x9a9489d7,0xa9a59dd4,0xc3c1bcd1,
  0x1e332500,0x2d442800,0x40503108,0x5a624320,
  0x81644433,0xb3875c38,0x64839a82,0x384e5000
]
const swatch=new Uint32Array(Uint8Array.from(ink.flatMap(c=>[c>>>24,c>>>16,c>>>8,c])).buffer)

export function cityCover({meta,blocks}){
  const bounds=new T.Vector4(0,0,1,1)
  const map=new T.DataTexture(new Uint8Array(4),1,1)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const details=meta.cityCover
  if(details&&blocks.cityCover?.length*2!==details.width*details.height)throw Error('Bad urban cover grid')
  let active=false
  function prepare(){
    if(!details||active)return
    const {west,north,width,height,step}=details
    const source=blocks.cityCover
    const surface=new Uint32Array(width*height)
    for(let i=0;i<source.length;i++){
      const code=source[i]
      surface[i*2]=swatch[code&15]
      surface[i*2+1]=swatch[code>>4]
    }
    bounds.set(west,north,step*width,step*height)
    map.dispose()
    map.image={data:new Uint8Array(surface.buffer),width,height}
    map.needsUpdate=true
    active=true
  }
  return {uniforms:{xaDistrict:{value:map},xaCityExtent:{value:bounds}},prepare}
}

export const urbanLand=/* glsl */`
  uniform sampler2D xaDistrict;
  uniform vec4 xaCityExtent;
  float urbanCover(vec2 p,inout vec4 plan){
    if(xaFrame.w<.002||xaCityExtent.z<2.)return 0.;
    vec2 uv=(p-xaCityExtent.xy)/xaCityExtent.zw;
    vec2 edge=min(uv,1.-uv);
    float k=smoothstep(.0,.024,min(edge.x,edge.y))*xaFrame.w;
    if(k<.002)return 0.;
    vec4 chip=texture2D(xaDistrict,uv,-.55);
    plan.rgb=mix(plan.rgb,chip.rgb,k*.923);
    return k;
  }
`
