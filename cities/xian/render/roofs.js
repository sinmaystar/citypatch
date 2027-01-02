import * as T from 'three'
import {key,wallsAt} from '../../../src/engine/survey/data.js'

export const cloudReflection=`
  vec3 pavingUnderCloud(vec3 base,vec3 n,float gaze,float openness,bool asphalt){
    float sky=smoothstep(.12,.91,sgOvercast)*smoothstep(.03,.368,sgSolar.y);
    float amount=sky*(1.-.94*sgRain)*(1.-.81*sgWet)*openness;
    float glint=smoothstep(.17,.919,1.-gaze);
    float facing=smoothstep(.6,.942,inverseTransformDirection(n,viewMatrix).y);
    // A damp road gets its sky reflection in the wet pass. The dry
    // aggregate scatters less light than the cut paving beside it.
    if(asphalt){
      vec3 bounce=base*vec3(.087,.147,.001)+vec3(.004+.014*glint);
      return base+bounce*(amount*facing);
    }
    vec3 spread=vec3(.988,.966,1.051);
    vec3 bounce=(base*.312+vec3(.012+.042*glint))*spread;
    return base+bounce*(amount*facing);
  }
`

const {max,min,ceil,floor,round,abs,sqrt}=Math
const tile=256,cell=2,width=tile/cell,extent=tile*4,size=extent/cell
const compare=(a,b)=>a-b

// Encode the top in sixteenths of a metre, plus occupied area and
// opacity. Dividing by area after mip filtering keeps the edge of a tall
// building at its roof height instead of interpolating it down to sea level.
function patch(data,x,z){
  const pixels=new Uint8Array(width*width*4)
  const set=(i,h,a)=>{
    const y=min(65535,round(h*16))
    if(y>pixels[i]*256+pixels[i+1]){
      pixels[i]=y>>8
      pixels[i+1]=y&255
      pixels[i+2]=255
      pixels[i+3]=a
    }
  }
  const col=v=>max(0,min(width,ceil((v-x)/cell-.5)))
  const row=v=>max(0,min(width,ceil((v-z)/cell-.5)))
  const xs=[]
  function building(f){
    if(f.h<2.18||f.right-f.left<.86||f.bottom-f.top<.86)return
    const p=f.pts,h=data.base(f)+f.h
    const end=row(f.bottom)
    for(let j=row(f.top);j<end;j++){
      const v=z+(j+.5)*cell
      xs.length=0
      for(let a=p.length-2,b=0;b<p.length;a=b,b+=2){
        if((p[a+1]>v)===(p[b+1]>v))continue
        xs.push(p[a]+(p[b]-p[a])*(v-p[a+1])/(p[b+1]-p[a+1]))
      }
      if(xs.length>2||xs[0]>xs[1])xs.sort(compare)
      for(let k=1;k<xs.length;k+=2){
        const right=col(xs[k])
        for(let i=col(xs[k-1]);i<right;i++){
          const u=x+(i+.5)*cell,y=f.roofY?f.roofY(u,v):h
          // A concourse ceiling is a collision platform. Only its
          // exposed sections belong in the outdoor shadow map.
          if(f.platform&&y<=data.grade(u,v))continue
          set(4*(j*width+i),y,255)
        }
      }
    }
  }
  const seen=new Set()
  for(let b=z/64;b<z/64+4;b++)for(let a=x/64;a<x/64+4;a++){
    for(const f of wallsAt(data,key(a,b))??[]){
      if(seen.has(f))continue
      seen.add(f)
      if(!data.destruction?.structures.hides(f))building(f)
    }
  }
  return pixels
}

function crown(pixels,x,z,p){
  if(!p.radius||p.h<3.1)return
  const radius=p.h*(p.kind==='ginkgo'?.217:.319)
  const x0=p.x-x,z0=p.z-z
  const l=max(0,floor((x0-radius)/cell)),r=min(size,ceil((x0+radius)/cell))
  const t=max(0,floor((z0-radius)/cell)),b=min(size,ceil((z0+radius)/cell))
  const y=round((p.y+p.h*.864)*16)
  for(let j=t;j<b;j++)for(let i=l;i<r;i++){
    const d=((i+.5)*cell-x0)**2+((j+.5)*cell-z0)**2
    if(d>radius*radius)continue
    const n=4*(j*size+i)
    if(y<=pixels[n]*256+pixels[n+1])continue
    pixels[n]=y>>8
    pixels[n+1]=y&255
    pixels[n+2]=255
    pixels[n+3]=75+92*sqrt(1-d/(radius*radius))
  }
}

export function roofField(data,u){
  const image=new Uint8Array(size*size*4)
  const texture=new T.DataTexture(image,size,size)
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  const anchor=new T.Vector2()
  u.xaRoof={value:texture}
  u.xaRoofCentre={value:anchor}
  let active=new Map(),buildings=0,canopy=0
  const missing=new Set()
  function update(p){
    let changed=false
    const revision=data.destruction?.structures.version??0
    const felled=data.destruction?.trees.version??0
    if(revision!==buildings)active.clear()
    if(!active.size||felled!==canopy||max(abs(p.x-anchor.x),abs(p.z-anchor.y))>148){
      const x=round(p.x/tile),z=round(p.z/tile)
      buildings=revision
      canopy=felled
      anchor.set(x*tile,z*tile)
      const before=active
      active=new Map()
      missing.clear()
      for(let j=-2;j<2;j++)for(let i=-2;i<2;i++){
        const a=x+i,b=z+j,k=key(a,b)
        const pixels=before.get(k)??patch(data,a*tile,b*tile)
        active.set(k,pixels)
        missing.add(k)
        for(let q=0;q<width;q++){
          const dest=4*(((j+2)*width+q)*size+(i+2)*width)
          image.set(pixels.subarray(q*width*4,(q+1)*width*4),dest)
        }
      }
      changed=true
    }
    // Never wake a grove ahead of the streaming pass. Stamp its crowns
    // over the joined image so branches can cross the 256 m boundaries.
    for(const id of missing){
      const trees=data.plants?.cached(id)
      if(!trees)continue
      missing.delete(id)
      for(const tree of data.plants.standing?.(trees)??trees)crown(image,anchor.x-extent/2,anchor.y-extent/2,tree)
      changed=true
    }
    if(changed)texture.needsUpdate=true
  }
  return update
}

export const obstructions=`
  uniform sampler2D xaRoof;
  uniform vec2 xaRoofCentre;
  float xaBlock(vec4 sampleRoof,float altitude,float softness){
    float height=dot(sampleRoof.rg,vec2(4080.,15.9375))/max(.001,sampleRoof.b);
    return sampleRoof.a*smoothstep(altitude-.14*softness,altitude+softness,height);
  }

  vec2 xaRoofUV(vec3 p){
    return (p.xz-xaRoofCentre)*(1./${extent}.)+.5;
  }
`

export const relief=obstructions+`
  vec2 xaProjection(vec3 p){
    float dist=length(cameraPosition-p);
    if(dist>302.)return vec2(1.);
    vec2 centre=xaRoofUV(p);
    float influence=1.-smoothstep(196.,302.,dist);
    float ao=xaBlock(textureLod(xaRoof,centre,1.64),p.y+1.,4.);
    float beam=0.;
    if(sgDirect>.01&&sgDay>.01){
      for(int i=0;i<13;i++){
        float k=float(i);
        float s=2.4+1.38*k+.869*k*k;
        vec2 uv=centre+sgLightDir.xz*s*(1./${extent}.);
        float lod=min(2.65,.037*k+.0138*k*k);
        vec4 top=textureLod(xaRoof,uv,lod);
        float altitude=p.y+sgLightDir.y*s+.5;
        float weight=1.-smoothstep(330.,361.,s+dist);
        beam=max(beam,weight*xaBlock(top,altitude,1.77+.086*s));
      }
    }
    return vec2(1.-.899*beam*influence*sgDay,1.-.407*ao*influence);
  }

  float xaSharpness(vec4 v){
    vec2 d=abs(v.xy/v.w-.5);
    return 1.-smoothstep(.311,.488,max(d.x,d.y));
  }
`

// Only the sun casts a directional shadow. Crossfade its PCF result
// into the roof estimate in light space, including the corner of the map.
export const groundLights=T.ShaderChunk.lights_fragment_begin
  .replace(/directLight\.color \*= ([^;]*getShadow\( directionalShadowMap[^;]+);/,`
    xaSunVisibility=mix(xaShade.x,$1,xaSharpness(vDirectionalShadowCoord[ i ]));
    directLight.color*=xaSunVisibility;
    #else
    directLight.color*=xaShade.x;`)
