import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RedFormat,Vector4} from 'three'
import {districtScatter} from './uplight.js'
import samples from '../geo/radiance.json' with {type:'json'}

// The satellite measured upward radiance. Use its spatial distribution to
// drive scattering, keeping individual street lights and signs independent.
export function nightAtlas(){
  const {rows,west,north,stepX,stepZ}=samples
  const width=rows[0].length,height=rows.length
  const axes=new Vector4(west,north,1/(width*stepX),1/(height*stepZ))
  const data=Uint8Array.from(rows.flat())
  const texture=new DataTexture(data,width,height,RedFormat)
  texture.magFilter=LinearFilter
  texture.minFilter=LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  // Match textureLod(..., 0) at the camera for the local fog. Coordinates
  // in the archive start at the NW corner of a cell, not its centre.
  function radiance(x,z){
    const u=Math.min(width-1,Math.max(0,(x-west)/stepX-.5))
    const v=Math.min(height-1,Math.max(0,(z-north)/stepZ-.5))
    const i=Math.min(width-2,Math.floor(u)),j=Math.min(height-2,Math.floor(v))
    const a=u-i,b=v-j,k=j*width+i
    const front=data[k]+a*(data[k+1]-data[k])
    const back=data[k+width]+a*(data[k+width+1]-data[k+width])
    return front+b*(back-front)
  }
  return {axes,texture,radiance}
}

// Strength of a low nocturnal deck in the overcast preset. Winter
// inversions around the plain are most frequent in December and January.
export function lowCloud(winter,cloud,rain,night){
  const t=Math.min(1,Math.max(0,(cloud-.37)/.54))
  return night*t*t*(3-2*t)*(.089+.911*winter)*(1.-.77*rain)
}

export const skyglow=`
  ${districtScatter}
  vec3 cityGlow(vec3 ray,float cover){
    if(sgNight<.003)return vec3(0.);
    float h=max(0.,ray.y);
    float ground=max(0.,cameraPosition.y-415.);
    float bank=1.-smoothstep(420.,1390.,ground);
    // A low cap above the plain, followed by a wider luminous band along
    // the horizon. Seen from Zhongnan the latter falls north of the ridges.
    float path=max(314.,868.-ground)/sqrt(.014+h*h);
    vec2 cap=cameraPosition.xz+ray.xz*path;
    float local=nightField(cap,.27);
    float lengthKm=1./sqrt(.01+h*h);
    vec2 slope=ray.xz*lengthKm;
    float middle=nightField(cameraPosition.xz+1560.*slope,1.02);
    float farBand=nightField(cameraPosition.xz+2870.*slope,1.66);
    float band=.56*middle+.44*farBand;
    float air=exp(-h*6.7-ground*.00064);
    float mist=sgOvercast*(1.-.46*sgRain);
    float cloud=mix(.077+.16*cover,.86+.11*cover,mist);
    float field=local*bank*cloud*(1.24-.86*h);
    field+=band*air*(.64+mist*.55);
    float fade=sgNight*(1.-smoothstep(-.164,-.022,sgSolar.y));
    vec3 reflected=vec3(.039,.032,.056)*field;
    if(xaCeiling>.001){
      float depth=max(86.,285.-ground)/sqrt(.052+h*h);
      vec2 bankPoint=cameraPosition.xz+ray.xz*depth;
      float district=nightField(bankPoint,.04);
      float vapour=mass((bankPoint+sgTime*vec2(-5.636,2.86))*.000331);
      vec2 rise=belowCloud(bankPoint);
      float flux=.148+.184*rise.y+.892*rise.x;
      float low=(.773+.486*vapour)*bank*(.527*local+.83*district+.16*air*band);
      vec3 capLight=vec3(.162,.129,.074)*low*flux*(.728+.567*h);
      reflected=mix(reflected,capLight,xaCeiling);
    }
    return reflected*fade;
  }
`
