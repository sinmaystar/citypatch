import * as T from 'three'
import {random} from '../../../src/engine/sampling.js'

// One metre per sample. Wrap the crowns before taking derivatives so
// normals, canopy depth and leaf tint filter across the tile boundary.
export function forestMap(){
  const size=256,r=random(273138)
  const height=new Float32Array(size*size),tint=new Float32Array(size*size)
  const at=(x,z)=>(x&(size-1))+size*(z&(size-1))
  for(let j=0;j<size;j+=8)for(let i=0;i<size;i+=8){
    const x=i+r()*8,z=j+r()*8,width=3.9+r()*2.71,top=3+r()*6,tone=r()
    for(let k=0;k<6;k++){
      const a=k*2.4+r(),d=k?width*(.46+.35*r()):0
      const u=x+d*Math.cos(a),v=z+d*Math.sin(a)
      const radius=k?width*(.32+r()*.41):width
      const y=k?top*(.55+.53*r()):top
      for(let b=Math.ceil(v-radius);b<v+radius;b++)for(let c=Math.ceil(u-radius);c<u+radius;c++){
        const q=at(c,b),h=y*(1-((c-u)**2+(b-v)**2)/(radius*radius))
        if(h>height[q]){height[q]=h;tint[q]=tone}
      }
    }
  }
  const rgba=new Uint8Array(size*size*4)
  for(let z=0,k=0;z<size;z++)for(let x=0;x<size;x++,k++){
    const dx=height[at(x-1,z)]-height[at(x+1,z)]
    const dz=height[at(x,z-1)]-height[at(x,z+1)]
    const scale=127/Math.sqrt(10+dx*dx+dz*dz)
    rgba[k*4]=128+dx*scale
    rgba[k*4+1]=128+dz*scale
    rgba[k*4+2]=Math.min(255,height[k]*28)
    rgba[k*4+3]=(.74*tint[k]+r()*.26)*255
  }
  const map=new T.DataTexture(rgba,size,size)
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=map.needsUpdate=true
  return map
}

export const forestRelief=/* glsl */`
  uniform sampler2D xaForest;
  vec3 forestLight(vec3 p,vec3 n,float wooded){
    vec4 grove=texture2D(xaForest,mat2(.84,.54,-.54,.84)*p.xz/856.);
    vec4 crown=texture2D(xaForest,(p.xz+grove.xy*2.4)/256.);
    // The blue channel averages .43. Recentre both octaves there so
    // the apparent hillside exposure survives the last mip transition.
    float direct=sgDirect*clamp(dot(n,sgLightDir)+.25,0.,1.);
    float sun=dot(crown.xy*2.-1.,sgLightDir.xz);
    float light=1.+(crown.b-.43)*.97+(grove.b-.43)*.48+.76*sun*direct;
    float hue=.68*(crown.a-.48)+.53*(grove.a-.48);
    vec3 leaf=vec3(1.)+vec3(.39,.08,-.31)*hue;
    float altitude=smoothstep(504.,755.,p.y);
    float mask=max(.44*altitude,smoothstep(.002,.29,wooded));
    mask*=smoothstep(.39,.67,n.y)*mix(.54,1.,altitude);
    return mix(vec3(1.),leaf*max(.32,light),mask);
  }
`
