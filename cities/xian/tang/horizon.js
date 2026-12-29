import {ribbons} from './ribbons.js'
import {plate} from '../../../src/models/materials/stone.js'
import {DataTexture,NearestFilter,Vector4} from 'three'
import {contains} from '../../../src/engine/survey/data.js'

const {min,max,floor,ceil,round,sqrt}=Math
const left=2240,top=5376,size=4,width=544,height=576,stride=4*width
const column=x=>(x-left)/size
const row=z=>(z-top)/size

function mass(data,bytes,level,plot){
  const l=max(0,ceil(column(plot.left))),r=min(width-1,floor(column(plot.right)))
  const t=max(0,ceil(row(plot.top))),b=min(height-1,floor(row(plot.bottom)))
  if(r<l||b<t)return
  const v=round((data.base(plot)+plot.h-level)*1.5)
  if(v<5)return
  for(let j=t;j<=b;j++){
    const z=top+j*size
    for(let i=l;i<=r;i++){
      if(!contains(plot,left+i*size,z))continue
      const k=j*stride+i*4
      const peak=plot.roofY?round((plot.roofY(left+i*size,z)-level)*1.5):v
      bytes[k]=min(255,max(bytes[k],peak))
    }
  }
}

function crown(bytes,level,p){
  if(!p.radius||p.h<2)return
  const x=column(p.x),z=row(p.z)
  const r=max(.97,p.h*(p.kind==='willow'?.527:.409)/size)
  for(let j=max(0,ceil(z-r));j<=min(height-1,z+r);j++){
    for(let i=max(0,ceil(x-r));i<=min(width-1,x+r);i++){
      const a=((x-i)**2+(z-j)**2)/(r*r)
      if(a>=1)continue
      const h=p.y-level+p.h*(.61+.37*sqrt(1-a))
      const k=j*stride+i*4+2
      bytes[k]=min(31,max(bytes[k],round(h*1.5)))
    }
  }
}

// Each sample stores a roof, a tree crown and two lower bounds on the
// distance to the next silhouette. Once the ray clears the trees it can
// ignore low objects. Four simple sweeps give grid distances. The shader
// scales these down by 1/sqrt(2) to avoid cutting a diagonal corner.
function distances(bytes){
  for(let k=0;k<bytes.length;k+=4){
    bytes[k+1]=bytes[k]||bytes[k+2]?0:255
    bytes[k+3]=bytes[k]>=31?0:255
  }
  function pair(i,j){
    bytes[i+1]=min(bytes[i+1],bytes[j+1]+1)
    bytes[i+3]=min(bytes[i+3],bytes[j+3]+1)
  }
  for(let j=0;j<height;j++){
    const end=(j+1)*stride
    for(let k=j*stride+4;k<end;k+=4)pair(k,k-4)
    for(let k=end-8;k>=end-stride;k-=4)pair(k,k+4)
  }
  for(let k=stride;k<bytes.length;k+=4)pair(k,k-stride)
  for(let k=bytes.length-stride-4;k>=0;k-=4)pair(k,k+stride)
}

// Build once with the water material. Neither the camera nor streamed
// meshes enter the plan, so reflections survive tile eviction and LOD.
export function shoreAtlas(t){
  const level=t.data.shore.level(3414.9375,6608.375)
  const data=t.data
  const bytes=new Uint8Array(stride*height)
  // Include footprints owned by the adjacent tiles at every outer edge.
  const west=floor(left/256)-1,east=floor((left+size*width)/256)+1
  const north=floor(top/256)-1,south=floor((top+size*height)/256)+1
  for(let j=north;j<=south;j++)for(let i=west;i<=east;i++){
    const tile=data.tile(i*256,j*256)
    for(const f of tile.buildings)mass(data,bytes,level,f)
    if(tile.x+256<2970||tile.x>3750||tile.z+256<5998||tile.z>7170)continue
    if(!data.blocks.has(tile.id))continue
    if(data.plants)for(const p of data.plants.stand(tile))crown(bytes,level,p)
  }
  for(const tower of t.towers)mass(data,bytes,level,tower)
  distances(bytes)
  const texture=new DataTexture(bytes,width,height)
  texture.magFilter=texture.minFilter=NearestFilter
  texture.needsUpdate=true
  return {
    tgShore:{value:texture},tgSky:{value:plate('sky')},
    tgAtlas:{value:new Vector4(left-size*.5,top-size*.5,size,level)}
  }
}

export const horizon=`
  ${ribbons}
  uniform sampler2D tgShore,tgSky;
  uniform vec4 tgAtlas;

  float tgGrain(vec2 p){
    return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
  }
  vec3 shoreImage(vec3 source,vec3 water,vec3 ray,vec2 ripples,float shimmer){
    if(ray.y<-.012||ray.y>.77)return source;
    if(sgDay>.01&&ray.y>.029){
      // Match the panorama's azimuth, latitude and drift. A lower mip
      // softens the reflection where the water breaks the cloud outline.
      vec3 d=normalize(ray);
      float h=clamp(d.y,0.,1.);
      float angle=atan(d.x,-d.z)*.159154943+1.033;
      vec2 uv=vec2(angle+sgTime*.000047*smoothstep(.015,.38,h),asin(h)*.63661977);
      vec3 cloud=textureLod(tgSky,uv,4.73).rgb*vec3(.93,.965,1.065);
      float blend=(1.-sgOvercast*.83)*sgDay*smoothstep(.03,.16,h);
      source=mix(source,source*.48+cloud*.127,blend*.619*(1.-smoothstep(.43,.77,h)));
    }
    vec2 start=(water.xz-tgAtlas.xy)/tgAtlas.z;
    vec2 stepDir=ray.xz/tgAtlas.z;
    float slope=max(.004,ray.y);
    float distanceToShore=1.32;
    vec2 extent=vec2(textureSize(tgShore,0));
    vec2 pos=vec2(0.);
    vec4 plot=vec4(0.);
    float y=0.;
    bool hit=false;
    for(int i=0;i<15;i++){
      pos=start+distanceToShore*stepDir;
      if(min(pos.x,pos.y)<0.||max(pos.x-extent.x,pos.y-extent.y)>=0.)break;
      plot=texelFetch(tgShore,ivec2(pos),0)*255.;
      y=water.y-tgAtlas.w+distanceToShore*slope;
      if(y*1.5<max(plot.r,plot.b)){
        hit=true;
        break;
      }
      float cells=y>20.67?plot.a:plot.g;
      float stepSize=1.137+min(1.56,distanceToShore*.0049)+smoothstep(13.,26.,y)*1.681;
      distanceToShore+=tgAtlas.z*max(stepSize,cells*.704-.71);
      if(distanceToShore>1080.||y>170.)break;
    }
    if(!hit)return source;
    vec2 world=pos*tgAtlas.z;
    float grain=tgGrain(floor(world*.165));
    float air=smoothstep(70.,983.,distanceToShore);
    float shadow=1.-smoothstep(644.,1080.,distanceToShore);
    float angle=1.-smoothstep(.17,.783,ray.y);
    float day=clamp(.91*sgDay+.21*sgDusk,0.,1.);
    float mist=.24+.38*sgOvercast+.27*sgRain;
    vec3 reflected;
    if(plot.b>plot.r){
      vec3 leaf=mix(vec3(.061,.082,.029),vec3(.128,.154,.071),grain);
      leaf*=.682+.436*shimmer+.241*sgDirect;
      reflected=mix(vec3(.003,.006,.007),leaf,day);
    }else{
      float levels=fract(y*.316);
      float lane=dot(world,vec2(.786,.623));
      float row=tgGrain(floor(vec2(lane*.228,y*.141)));
      float stack=tgGrain(floor(vec2(lane*.097,7.31)));
      float shade=.687+.343*grain+.226*shimmer;
      vec3 sky=mix(sgAir,sgZenith,.16);
      vec3 concrete=mix(vec3(.27,.257,.233),sky,.38)*shade;
      float pane=smoothstep(.27,.419,levels)*(1.-smoothstep(.779,.916,levels));
      vec3 wall=mix(concrete,sky*.397,.46*pane);
      float streak=pow(max(0.,sin(lane*.838+sin(y*.23))),2.);
      float bulbs=smoothstep(.412,.92,row)*(.123+.244*pane+.293*streak);
      bulbs+=smoothstep(.281,.82,stack)*(.043+.084*streak);
      float warm=step(.326,tgGrain(floor(world*.064)));
      vec3 lamps=mix(vec3(.258,.357,.426),vec3(.668,.363,.171),warm)*bulbs;
      vec3 night=vec3(.005,.007,.011)+lamps*(.38+shimmer*.41);
      vec2 location=world+tgAtlas.xy;
      if(location.x>3705.&&location.x<3860.&&location.y>6894.&&location.y<7180.){
        vec3 p=vec3(location.x,tgAtlas.w+y,location.y);
        float rise=location.y<6970.?(p.y-486.25)/3.185:(p.y-485.23)/4.2;
        float stripe=1.-smoothstep(.044,.336,abs(fract(rise+.5)-.5));
        float power=.591*stripe+.161;
        night+=facadeHue(p)*power*(.54+.456*shimmer)*smoothstep(-.36,1.,rise);
        wall=mix(sky*.426,wall,.36);
      }
      reflected=mix(night,wall,day);
    }
    reflected=mix(reflected,sgAir,air*mist);
    float wave=clamp(.799+1.53*ripples.y,.386,.974);
    float fresnel=angle*(.72-.33*sgRain)*shadow*wave;
    return mix(source,reflected*.586,fresnel);
  }
`
