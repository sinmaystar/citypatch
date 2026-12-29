import {profiles,arches} from './bridgeimage.js'
import {horizon,shoreAtlas} from './horizon.js'
import {DataTexture,LinearFilter,Vector2,Vector4} from 'three'
import {diagonal,galleryImage} from './lakeimage.js'
import {palaceLight} from './basin.js'
import {pond} from './pond.js'
import {lampColors} from './shades.js'

const areas=[
  [2064,4736,2832,5312],
  [2600,5744,3976,7472]
]

export function besideTang(coords){
  const end=coords.length-3
  const index=areas.findIndex(([west,north,east,south])=>
    coords[0]<east&&coords[2]<south&&coords[end]>west&&coords[end+2]>north)
  return index+1
}

// The lanterns fall below a single screen pixel across much of the lake.
// Store a small irradiance map at water level for their diffuse colour.
function glints(area,lights){
  const [x,z,a,b]=area
  const width=area===areas[0]?512:768,height=area===areas[0]?384:864
  const bytes=new Uint8ClampedArray(width*height*4)
  for(const p of lights){
    const u=width*(p.x-x)/(a-x)-.5,v=height*(p.z-z)/(b-z)-.5
    const rgb=lampColors[p.hue]
    const r=Math.min(3.6,.815+p.r*.84)
    const k=Math.min(1,p.r*.88)
    for(let j=Math.ceil(v-r);j<=v+r;j++)for(let i=Math.ceil(u-r);i<=u+r;i++){
      const f=Math.max(0,1-((i-u)**2+(j-v)**2)/(r*r))*k
      if(!f||i<0||j<0||i>=width||j>=height)continue
      const at=(j*width+i)*4
      bytes[at]+=(rgb>>16)*f
      bytes[at+1]+=((rgb>>8)&255)*f
      bytes[at+2]+=(rgb&255)*f
      if(p.tall)bytes[at+3]=Math.max(bytes[at+3],Math.min(1,f*2)*255*p.tall)
    }
  }
  const texture=new DataTexture(new Uint8Array(bytes.buffer),width,height)
  texture.magFilter=texture.minFilter=LinearFilter
  texture.needsUpdate=true
  return texture
}

// First intersection of the reflected view with a handful of nearby halls.
// The water, projected heights and lanterns come from the installed plan,
// so a building need not be streamed for its reflection to remain visible.
export function tangReflection(t,id){
  const area=areas[id-1]
  if(!area||!t)return null
  const [x,z,a,b]=area
  const footprints=[],heights=[],lanterns=[],axes=[]
  for(const sites of t.tiles.values())for(const p of sites){
    if(p.x<x||p.z<z||p.x>a||p.z>b)continue
    if(p.kind==='floating')lanterns.push(p)
    if(p.kind==='lotus'){
      if(p.central){
        axes.push(new Vector2(1,0))
        footprints.push(new Vector4(p.x,p.z,4.11,4.11))
        heights.push(new Vector4(p.y,22.89,18.79,-1))
      }else lanterns.push({x:p.x,z:p.z,r:1.67,hue:4,tall:1})
    }
    if(p.kind==='fan')lanterns.push({x:p.x,z:p.z+3.15,r:3.58,hue:p.phase%2?2:1,tall:.89})
    if(id===2&&(p.postLight||p.kind==='landing')){
      const add=(u,v,size)=>{
        const [x,z]=t.point(p,u,v)
        lanterns.push({x,z,r:size,hue:0,tall:.38})
      }
      for(const side of [-1,1]){
        if(p.kind==='landing'){
          for(const s of [-1,1])add(side*(p.w*.5-.586),s*(p.d*.5-.543),.823)
        }else{
          const u=(p.w*.5-.12)*side
          if(p.bay%3===0)add(u,-p.d*.5+u*p.start,.597)
          if(p.last)add(u,p.d*.5+u*p.end,.597)
        }
      }
    }else if(p.kind==='walkway'&&p.raised&&!p.stone){
      lanterns.push({x:p.x,z:p.z,r:1.79,hue:p.roof?0:4,tall:.43})
    }
    if(p.kind==='cascade'){
      for(let k=-4;k<=4;k++)lanterns.push({x:p.x-8,z:p.z+3.66*k,r:2.3,hue:5,tall:.81})
    }
    if(!p.reflect)continue
    axes.push(new Vector2(Math.cos(p.angle),Math.sin(p.angle)))
    footprints.push(new Vector4(p.x,p.z,p.w*.5,p.d*.5))
    heights.push(new Vector4(p.y,p.h,p.canopy,p.kind==='yuejiang'?5:p.kind==='helang'?-1:p.palace?4:p.tower?3:p.double?2:1))
  }
  if(!footprints.length)return null
  const n=footprints.length
  const uniforms={
    tgPlots:{value:footprints},tgAxes:{value:axes},tgGables:{value:heights},
    tgWater:{value:new Vector4(x,z,1/(a-x),1/(b-z))}
  }
  if(id===2)Object.assign(uniforms,shoreAtlas(t))
  const bridge=id===2&&t.bridge
  if(bridge)uniforms.tgBridge=profiles(bridge)
  if(lanterns.length)uniforms.tgLights={value:glints(area,lanterns)}
  const code=`
    uniform vec2 tgAxes[${n}];
    uniform vec4 tgPlots[${n}];
    uniform vec4 tgGables[${n}];
    uniform vec4 tgWater;
    ${lanterns.length?'uniform sampler2D tgLights;':''}

    ${id===1?pond+palaceLight:horizon}
    ${bridge?arches:''}
    vec3 lakeReflection(vec3 color,vec3 water,vec3 eye,vec2 motion){
      ${id===1?'color=gardenPond(color,water.xz,motion,eye);':''}
      float mip=clamp(log2(38.*length(fwidth(water.xz))+.1),1.5,4.8);
      vec2 point=(water.xz-tgWater.xy)*tgWater.zw;
      if(min(point.x,point.y)<0.||max(point.x,point.y)>1.||eye.y>.91)return color;
      vec2 flow=water.xz*vec2(.078,.036)+sgTime*vec2(.021,-.018);
      vec2 noise=textureLod(xaCurrent,flow,mip).rb-.5;
      vec2 ripples=noise*.87+motion.yx*(.74+.36*sgRain);
      float shimmer=clamp(.81+1.89*ripples.y,.097,1.02);
      color+=sgNight*vec3(.0012,.0038,.011)*(.53+shimmer);
      vec3 ray=reflect(-eye,normalize(vec3(.065*ripples.x,1.,.046*ripples.y)));
      ray.xz+=(.084+.059*sgRain)*ripples.yx;
      ${id===2?'color=shoreImage(color,water,ray,ripples,shimmer);':''}

      ${bridge?'color=bridgeImage(color,water,ray,shimmer);':''}
      ${lanterns.length?`
        vec2 stepUV=ray.xz*tgWater.zw;
        float t=clamp(.61/max(.023,ray.y),.26,23.);
        vec3 tint=texture2D(tgLights,point+stepUV*t).rgb;
        tint+=texture2D(tgLights,point+stepUV*t*.47).rgb*.69;
        tint+=texture2D(tgLights,point+stepUV*t*1.9).rgb*.33;
        vec3 tall=vec3(0.);
        if(sgNight>.035){
          for(int i=0;i<5;++i){
            float h=t*(3.2+2.73*float(i)+3.34*noise.x);
            vec4 ink=textureLod(tgLights,point+stepUV*h,0.);
            tall=max(tall,ink.rgb*ink.a);
          }
        }
        ${id===2?'tint*=vec3(.419,.302,.221); tall*=.49;':''}
        color+=pow(tint,vec3(1.93))*sgNight*clamp(.31+ripples.x*2.,.041,.57);
        color+=tall*tall*sgNight*shimmer*.71;
      `:''}
      if(ray.y<-.027)return color;
      float hit=648.,eave=0.,h=0.,towers=0.,panel=0.,roof=0.,halfSpan=0.;
      for(int i=0;i<${n};++i){
        vec4 plot=tgPlots[i];
        vec2 axis=tgAxes[i];
        mat2 local=mat2(axis.x,-axis.y,axis.y,axis.x);
        vec2 dir=local*ray.xz;
        vec2 inv=sign(dir)/max(abs(dir),vec2(.0001));
        vec2 offset=local*(plot.xy-water.xz);
        vec2 s=(offset-plot.zw)*inv;
        vec2 e=(offset+plot.zw)*inv;
        vec2 seek=min(s,e),exitAt=max(s,e);
        float dist=max(seek.x,seek.y);
        if(dist<=.0||dist>=hit||dist>min(exitAt.x,exitAt.y))continue;
        vec4 hall=tgGables[i];
        float y=water.y+dist*ray.y-hall.x;
        vec2 p=dist*dir-offset;
        float u=seek.x>seek.y?p.y:p.x;
        ${id===1?`
          if(hall.w<0.){
            float farSide=min(exitAt.x,exitAt.y);
            dist=(dist+farSide)*.5;
            y=water.y+dist*ray.y-hall.x;
            u=dot(offset,vec2(-dir.y,dir.x));
          }
        `:diagonal}
        float edge=abs(u)/(seek.x>seek.y?plot.w:plot.z);
        float height=hall.w<0.?hall.y:hall.y*(1.-.287*smoothstep(.41,1.,edge));
        ${id===2?`
          if(hall.w==5.){
            float span=1.-.134*step(7.21,y)-.161*step(15.49,y)-.399*smoothstep(19.84,24.53,y);
            if(edge>span)continue;
            height=hall.y;
          }
        `:''}
        if(y>height)continue;
        hit=dist;
        eave=hall.z;
        h=y;
        towers=hall.w;
        panel=u;
        halfSpan=seek.x>seek.y?plot.w:plot.z;
        roof=hall.y;
      }
      if(hit>=648.)return color;
      float weight=1.-smoothstep(175.,648.,hit);
      float distanceFalloff=1.-smoothstep(59.,538.,hit);
      float intensity=mix(.67,1.,distanceFalloff);
      float bay=smoothstep(.052,.28,abs(fract(panel*.219+.5)-.5));
      float tier=h/(roof/abs(towers));
      float lit=smoothstep(.04,.18,fract(tier))*(1.-smoothstep(.52,.723,fract(tier)));
      float crest=1.-smoothstep(.03,.136,abs(fract(tier)-.731));
      float foundation=1.-smoothstep(-.12,.2,h);
      float edgeLight=1.-smoothstep(.11,.61,min(abs(h),abs(h-eave)));
      vec3 brick=vec3(.113,.021,.013);
      vec3 beam=mix(vec3(.31,.017,.01),vec3(.93,.262,.066),bay);
      vec3 roofTile=vec3(.016,.021,.023);
      vec3 tower=mix(roofTile,mix(brick,beam,lit),1.-smoothstep(.68,.87,fract(tier)));
      tower*=.26+.73*sgNight;
      float spot=.49+.36*sin(panel*.93)+.1*cos(panel*2.4);
      tower=mix(tower,vec3(.34,.054,.017)*spot*(.47+.56*sgNight),foundation);
      tower+=sgNight*(edgeLight*vec3(.422,.631,.81)+vec3(.98,.154,.046)*crest);
      ${id===1?`
        if(towers>3.5)tower=palaceImage(h,panel,halfSpan,shimmer);
        if(towers<0.){
          vec3 lantern=lotusImage(panel,h,halfSpan,shimmer);
          tower=max(color,lantern);
        }
      `:galleryImage}
      float fresnel=.14+.72*pow(max(0.,1.-eye.y),2.31);
      return mix(color,tower,weight*fresnel*shimmer*intensity);
    }
  `
  return {uniforms,code}
}
