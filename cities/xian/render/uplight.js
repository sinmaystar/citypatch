import {DataTexture,RGFormat,LinearFilter,LinearMipmapLinearFilter} from 'three'

const width=256,step=128
const west=-width*step/2

// Scatter over roughly 160 m, before sampling the more distant mip levels.
function spread(input,stride){
  const result=new Float32Array(input.length)
  const k=stride
  for(let z=3;z<width-3;z++){
    for(let i=z*width+3,stop=i+width-6;i<stop;i++){
      result[i]=input[i]*.308+(input[i-k]+input[i+k])*.23+
        (input[i-2*k]+input[i+2*k])*.094+(input[i-3*k]+input[i+3*k])*.022
    }
  }
  return result
}

function diffuse(input){
  return spread(spread(input,1),width)
}

// Street and high-rise contributions are estimated separately. Overlapping
// survey parts should never brighten a whole neighbourhood several times.
export function uplight({region,buildings}){
  const {blocks,meta}=region
  const sheet=meta.overview.step,cols=meta.size/sheet
  const scale=step/sheet,start=(west-meta.west)/sheet+(west-meta.north)/sheet*cols
  const towers=new Float32Array(width*width),streets=new Float32Array(width*width)
  for(const f of buildings){
    if(f.h<24||f.type===5)continue
    const i=Math.floor((f.x-west)/step),j=Math.floor((f.z-west)/step)
    if(i<0||i>=width||j<0||j>=width)continue
    const area=(f.right-f.left)*(f.bottom-f.top)
    const power=Math.min(1,area/1170)**.67*(Math.min(350,f.h)/123)**1.76
    const high=f.type===3||f.h>=119
    const k=i+width*j
    towers[k]=Math.max(towers[k],power*(high?1:.22))
  }
  for(let j=0,k=0;j<width;j++)for(let i=0;i<width;i++,k++){
    const corner=start+scale*(i+j*cols)
    let sum=0
    for(let z=0;z<scale;z++)for(let x=0;x<scale;x++){
      sum+=blocks.overview[(corner+x+cols*z)*4+3]
    }
    streets[k]=sum/(scale*scale)
  }
  const rises=diffuse(towers),roads=diffuse(streets)
  const pixels=new Uint8Array(width*width*2)
  for(let i=0;i<rises.length;i++){
    pixels[2*i]=Math.min(255,Math.round(rises[i]*220))
    pixels[2*i+1]=Math.min(255,Math.round(roads[i]*4))
  }
  const texture=new DataTexture(pixels,width,width,RGFormat)
  texture.magFilter=LinearFilter
  texture.minFilter=LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

export const districtScatter=`
  uniform float xaCeiling;
  uniform sampler2D xaRadiance;
  uniform vec4 xaLightGrid;

  float nightField(vec2 p,float lod){
    vec2 uv=(p-xaLightGrid.xy)*xaLightGrid.zw;
    return textureLod(xaRadiance,uv,lod).r*(255./68.);
  }

  uniform sampler2D xaUplight;
  vec2 belowCloud(vec2 ground){
    vec2 uv=ground/${(width*step).toFixed(1)}+.5;
    return textureLod(xaUplight,uv,.37).rg;
  }
`
